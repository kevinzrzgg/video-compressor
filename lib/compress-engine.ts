// The compressor's engine: everything here runs in the visitor's browser on the visitor's own file.
// One job = probe (read what the file is) -> plan (turn a target size into a bitrate and a resolution)
// -> encode (mediabunny / WebCodecs) -> verify (measure the bytes that came out). Nothing is uploaded.

import {
  ALL_FORMATS,
  BlobSource,
  BufferTarget,
  Conversion,
  Input,
  Mp4OutputFormat,
  Output,
  QUALITY_MEDIUM,
  QUALITY_VERY_LOW,
  WebMOutputFormat,
  canEncodeAudio,
  canEncodeVideo,
} from "mediabunny";

export type SourceFormat = "mp4" | "webm";
export type Probe = { duration: number; width: number; height: number; hasAudio: boolean; codec: string; fps: number };

export class CompressError extends Error {
  constructor(public code: "type" | "size" | "encode" | "no-output" | "browser" | "cancelled") {
    super(code);
  }
}

export const MB = 1_000_000;
export const FREE_MAX_BYTES = 4 * 1024 * MB;
export const FREE_MAX_FILES = 10;

const LADDER = [
  { w: 3840, min: 2500 }, { w: 1920, min: 700 }, { w: 1280, min: 420 }, { w: 854, min: 240 }, { w: 640, min: 140 }, { w: 480, min: 90 },
];
const AUDIO_KBPS = 64;
const CONTAINER_SLACK = 0.95; // share of the target the streams may fill; the rest is container overhead
export const MAX_ATTEMPTS_FREE = 1;
export const MAX_ATTEMPTS_PAID = 3;

export function roundEven(n: number) {
  return Math.max(2, Math.round(n / 2) * 2);
}

/** The plan a target becomes: the bitrate the streams may use and the resolution they are encoded at. */
export function makePlan(probe: Probe, targetBytes: number, dropAudio: boolean) {
  const seconds = Math.max(1, probe.duration);
  const audioBps = probe.hasAudio && !dropAudio ? AUDIO_KBPS * 1000 : 0;
  const videoBps = Math.floor((targetBytes * CONTAINER_SLACK * 8) / seconds) - audioBps;
  let { width, height } = probe;
  for (const rung of LADDER) {
    if (Math.max(width, height) <= rung.w) continue;
    if (videoBps >= rung.min * 1000) break;
    const k = rung.w / Math.max(width, height);
    width = roundEven(width * k);
    height = roundEven(height * k);
  }
  const quality = videoBps < 150_000 ? QUALITY_VERY_LOW : QUALITY_MEDIUM;
  return { width, height, videoBps: Math.max(20_000, videoBps), audioBps, seconds };
}

/** Whether this browser can write the requested output. */
export async function canWrite(format: SourceFormat): Promise<boolean> {
  try {
    const video = await canEncodeVideo(format === "webm" ? "vp9" : "avc");
    const audio = await canEncodeAudio(format === "webm" ? "opus" : "aac");
    return video && audio;
  } catch {
    return false;
  }
}

/** Read what the file is: its length, picture size and whether it carries sound. */
export async function probeVideo(file: Blob): Promise<Probe> {
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  try {
    const video = await input.getPrimaryVideoTrack();
    const audio = await input.getPrimaryAudioTrack();
    if (!video) throw new CompressError("type");
    const duration = await video.computeDuration().catch(() => 0);
    const stats = await video.computePacketStats(120).catch(() => null);
    const width = await video.getCodedWidth();
    const height = await video.getCodedHeight();
    if (!duration || !width || !height) throw new CompressError("type");
    return { duration, width, height, hasAudio: Boolean(audio), codec: video.codec ?? "", fps: stats?.averagePacketRate ?? 0 };
  } finally {
    input.dispose();
  }
}

/** Encode once at the plan's bitrate. Progress is 0..1. Throws CompressError("cancelled") when the signal fires. */
export async function encodeOnce(file: Blob, plan: ReturnType<typeof makePlan>, format: SourceFormat, onProgress: (p: number) => void, signal: AbortSignal): Promise<ArrayBuffer> {
  const input = new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });
  let output: Output | null = null;
  try {
    const target = new BufferTarget();
    output = new Output({ format: format === "webm" ? new WebMOutputFormat() : new Mp4OutputFormat({ fastStart: "in-memory" }), target });
    const sourceAudio = await input.getPrimaryAudioTrack();
    const wantAudio = plan.audioBps > 0 && Boolean(sourceAudio);
    const conversion = await Conversion.init({
      input,
      output,
      video: {
        width: plan.width,
        height: plan.height,
        fit: "fill",
        codec: format === "webm" ? "vp9" : "avc",
        bitrate: plan.videoBps,
        frameRate: plan.videoBps < 200_000 ? 24 : undefined,
      },
      audio: wantAudio ? { codec: format === "webm" ? "opus" : "aac", bitrate: plan.audioBps, forceTranscode: true } : { discard: true },
    });
    const onAbort = () => { void conversion.cancel(); };
    signal.addEventListener("abort", onAbort, { once: true });
    conversion.onProgress = (p: number) => { if (!signal.aborted) onProgress(Math.max(0, Math.min(1, p))); };
    if (signal.aborted) onAbort();
    try {
      await conversion.execute();
    } catch {
      if (signal.aborted || conversion.state === "canceled") throw new CompressError("cancelled");
      throw new CompressError("encode");
    } finally {
      signal.removeEventListener("abort", onAbort);
    }
    const buffer = target.buffer;
    if (!buffer || buffer.byteLength === 0) throw new CompressError("no-output");
    return buffer;
  } finally {
    input.dispose();
  }
}

export type JobResult = { blob: Blob; bytes: number; width: number; height: number; attempts: number; fits: boolean };

/** Run the whole job for one file: encode, measure, and when still over the target and attempts remain, encode again lower. */
export async function compressVideo(file: File, opts: { targetBytes: number; dropAudio: boolean; format: SourceFormat; maxAttempts: number; onStage: (stage: "reading" | "encoding" | "checking" | "fitting") => void; onProgress: (p: number) => void; signal: AbortSignal }): Promise<JobResult> {
  if (file.size > FREE_MAX_BYTES * 4) throw new CompressError("size");
  if (!(await canWrite(opts.format))) throw new CompressError("browser");
  opts.onStage("reading");
  const probe = await probeVideo(file);
  if (!isVideoName(file.name, probe)) throw new CompressError("type");
  let plan = makePlan(probe, opts.targetBytes, opts.dropAudio);
  const mime = opts.format === "webm" ? "video/webm" : "video/mp4";
  let last: ArrayBuffer | null = null;
  let attempts = 0;
  for (let i = 0; i < opts.maxAttempts; i++) {
    attempts = i + 1;
    if (i > 0) opts.onStage("fitting");
    else opts.onStage("encoding");
    const buffer = await encodeOnce(file, plan, opts.format, (p) => opts.onProgress((i + p) / opts.maxAttempts), opts.signal);
    last = buffer;
    opts.onStage("checking");
    if (buffer.byteLength <= opts.targetBytes * 1.02) break;
    if (i + 1 < opts.maxAttempts) {
      const over = buffer.byteLength / opts.targetBytes;
      plan = makePlan(probe, Math.floor(opts.targetBytes / Math.max(1, over) * 0.95), opts.dropAudio || over > 1.5);
    }
  }
  const bytes = last?.byteLength ?? 0;
  if (!last || !bytes) throw new CompressError("no-output");
  return { blob: new Blob([last], { type: mime }), bytes, width: plan.width, height: plan.height, attempts, fits: bytes <= opts.targetBytes };
}

function isVideoName(name: string, probe: Probe) {
  return Boolean(probe.codec) || /\.(mp4|m4v|mov|webm|mkv)$/i.test(name);
}
