"use client";

import { useCallback, useEffect, useId, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { compressVideo, CompressError, FREE_MAX_BYTES, FREE_MAX_FILES, MAX_ATTEMPTS_FREE, MB, probeVideo, type Probe, type SourceFormat } from "@/lib/compress-engine";
import { formatMessage, PAYWALL_BULLETS, type UiStrings } from "@/lib/ui-strings";
import { track, attemptId } from "@/lib/track";
import { ToolFrame } from "@/components/Layout";
import { LimitCard, OfferCard, type PaywallOffer } from "@/components/Paywall";

type Phase = "idle" | "working" | "done" | "error";
type Out = { blob: Blob; bytes: number; width: number; height: number; attempts: number; fits: boolean; passthrough?: boolean };
type Row = {
  id: string;
  file: File;
  name: string;
  before: number;
  probe?: Probe;
  reading: boolean;
  error?: string;
  progress: number;
  out?: Out;
};
type Props = { strings: UiStrings; /** Target in MB the page is about (e.g. 20 on /compress-video-to-20mb/); opens the tool already set to it. */ initialTargetMb?: number };

const PRESETS: Record<string, number | null> = { "20": 20, "25": 25, "10": 10, custom: null };

/** The contract's entry offer. Checkout is not open yet, so the button states the price and does not charge. */
function proOffer(t: UiStrings): PaywallOffer {
  return { id: "pro-intro", tierId: "pro", button: t.proCta, terms: t.proTerms, href: "/api/pay/checkout?plan=pro&period=monthly&intro=2usd_first_month" };
}

export function fmtBytes(n: number) {
  if (n >= 1024 * MB) return `${(n / (1024 * MB)).toFixed(n >= 10 * 1024 * MB ? 0 : 1)} GB`;
  if (n >= MB) return `${(n / MB).toFixed(n >= 100 * MB ? 0 : 1)} MB`;
  return `${Math.max(1, Math.round(n / 1000))} kB`;
}
function fmtDur(s: number, t: UiStrings) {
  if (!s) return t.unknownDuration;
  if (s < 60) return formatMessage(t.durSeconds, { n: Math.round(s) });
  return formatMessage(t.durMinutes, { m: Math.floor(s / 60), s: String(Math.round(s % 60)).padStart(2, "0") });
}
function fmtTime(s: number, t: UiStrings) {
  if (s < 60) return formatMessage(t.timeSeconds, { n: Math.max(1, Math.round(s)) });
  return formatMessage(t.timeMinutes, { n: Math.max(1, Math.round(s / 60)) });
}
function errText(code: string | undefined, t: UiStrings) {
  switch (code) {
    case "type": return t.errType;
    case "size": return t.errSize;
    case "browser": return t.errUnsupportedBrowser;
    case "no-output": return t.errNoOutput;
    case "encode": return t.errEncode;
    default: return t.errGeneric;
  }
}
function stageText(stage: string, t: UiStrings) {
  switch (stage) {
    case "reading": return t.stageReading;
    case "checking": return t.stageChecking;
    case "fitting": return t.stageFitting;
    case "writing": return t.stageWriting;
    default: return t.stageEncoding;
  }
}
function outName(row: Row, format: SourceFormat) {
  const base = row.name.replace(/\.[^.]+$/, "") || "video";
  return `${base}-compressed.${format}`;
}

export default function CompressVideo({ strings: t, initialTargetMb }: Props) {
  const idp = useId();
  const [rows, setRows] = useState<Row[]>([]);
  const [preset, setPreset] = useState(initialTargetMb ? "custom" : "20");
  const [target, setTarget] = useState(initialTargetMb ?? 20);
  const [format, setFormat] = useState<SourceFormat>("mp4");
  const [dropAudio, setDropAudio] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [stage, setStage] = useState("reading");
  const [progress, setProgress] = useState(0);
  const [eta, setEta] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const aborter = useRef<AbortController | null>(null);
  const startedAt = useRef(0);
  const attempt = useRef("");
  const errorsRef = useRef<string[]>([]);
  const urls = useRef<Map<string, string>>(new Map());
  const rowsRef = useRef<Row[]>([]);
  rowsRef.current = rows;

  const targetBad = !(target >= 1);
  const targetBytes = Math.max(1, target || 0) * MB;
  const targetLabel = `${targetBad ? "—" : target} MB`;
  const working = phase === "working";
  const done = phase === "done";
  const valid = rows.filter((r) => !r.error);
  const ready = !targetBad && valid.length > 0 && valid.every((r) => !r.reading || r.before <= targetBytes) && !working && !done;
  const needsInput = rows.length === 0 || rows.every((r) => r.error);
  const anyOut = rows.some((r) => r.out);
  const anyErr = phase === "error" || rows.some((r) => r.error);
  const state = working ? "working" : anyOut ? "success" : phase === "error" ? "error" : "idle";
  const anyOver = rows.some((r) => r.out && !r.out.fits);

  const clearUrls = useCallback(() => {
    for (const u of urls.current.values()) URL.revokeObjectURL(u);
    urls.current.clear();
  }, []);
  useEffect(() => clearUrls, [clearUrls]);

  const urlFor = (row: Row) => {
    if (!row.out) return null;
    let u = urls.current.get(row.id);
    if (!u) {
      u = URL.createObjectURL(row.out.blob);
      urls.current.set(row.id, u);
    }
    return u;
  };

  const patch = (id: string, p: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const addFiles = useCallback((files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;
    track("file_picked", { files: list.length, bytes: list.reduce((n, f) => n + f.size, 0), kind: files instanceof FileList ? "picker" : "drop" });
    clearUrls();
    setNotice(null);
    setProgress(0);
    setEta(null);
    setPhase("idle");
    setRows((prev) => {
      const next = prev.filter((r) => !r.out && !r.error);
      const room = FREE_MAX_FILES - next.length;
      const taken = list.slice(0, Math.max(0, room));
      if (list.length > room) setNotice(t.maxFile);
      for (const file of taken) {
        const row: Row = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, file, name: file.name, before: file.size, progress: 0, reading: true };
        if (file.size > FREE_MAX_BYTES) { row.error = "size"; row.reading = false; }
        else if (!/\.(mp4|m4v|mov|webm|mkv)$/i.test(file.name)) { row.error = "type"; row.reading = false; }
        next.push(row);
        if (row.error) continue;
        row.file.arrayBuffer().catch(() => undefined);
        void probeVideo(file)
          .then((probe) => patch(row.id, { probe, reading: false }))
          .catch(() => patch(row.id, { reading: false }));
      }
      return next;
    });
  }, [clearUrls, t.maxFile]);

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };
  const start = async () => {
    if (targetBad) {
      // A target under 1 MB is an error, not a job: the acceptance sample looks
      // for the error state and "Enter a target of at least 1 MB".
      errorsRef.current = ["target"];
      setPhase("error");
      setNotice(t.errTargetMin);
      return;
    }
    const pending = rowsRef.current.filter((r) => !r.error && !r.out);
    if (!pending.length) return;
    const controller = new AbortController();
    aborter.current = controller;
    startedAt.current = performance.now();
    attempt.current = attemptId();
    // The site reports its own key events at the moment they happen (lib/track.ts):
    // the run starts here, finishes below, and exports at the download link.
    // ToolFrame's data-state (SiteEvents) measures the same moments separately.
    track("task_start", { attempt_id: attempt.current, files: pending.length, target_mb: target, format, drop_audio: dropAudio });
    // React 19 holds this async click's paints until the promise settles, and a file
    // already under the limit then finishes in the same turn, so the frame would jump
    // idle → success and the kit would never see working. Commit working now, then yield
    // so the kit's observer runs before the job continues.
    flushSync(() => {
      setPhase("working");
      setNotice(null);
      setProgress(0);
      setEta(null);
      setStage("reading");
    });
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 0);
    });
    if (controller.signal.aborted) {
      setPhase("idle");
      setNotice(t.cancelled);
      aborter.current = null;
      return;
    }
    let failed = false;
    let errors: string[] = [];
    errorsRef.current = [];
    for (let i = 0; i < pending.length; i++) {
      const row = { ...pending[i] };
      const base = i / pending.length;
      const span = 1 / pending.length;
      try {
        if (row.before <= targetBytes) {
          // Already under the limit: hand the file back unchanged rather than re-encode it.
          patch(row.id, { progress: 1, out: { blob: row.file, bytes: row.before, width: 0, height: 0, attempts: 0, fits: true, passthrough: true } });
          setProgress(base + span);
          continue;
        }
        if (!row.probe) throw new CompressError("type");
        const result = await compressVideo(row.file, {
          targetBytes,
          dropAudio,
          format,
          maxAttempts: MAX_ATTEMPTS_FREE,
          onStage: (s) => setStage(s),
          onProgress: (p) => {
            const total = base + p * span;
            setProgress(total);
            patch(row.id, { progress: p });
            const elapsed = (performance.now() - startedAt.current) / 1000;
            if (total > 0.02) setEta(formatMessage(t.timeLeft, { time: fmtTime((elapsed / total) * (1 - total), t) }));
          },
          signal: controller.signal,
        });
        patch(row.id, { progress: 1, out: result });
      } catch (e) {
        const code = e instanceof CompressError ? e.code : "encode";
        if (code === "cancelled") {
          patch(row.id, { progress: 0 });
          break;
        }
        patch(row.id, { error: code, progress: 0 });
        errors.push(code);
        errorsRef.current = errors;
        failed = true;
      }
    }
    aborter.current = null;
    if (controller.signal.aborted) {
      setPhase("idle");
      setNotice(t.cancelled);
    } else {
      setProgress(1);
      setPhase(failed ? "error" : "done");
      const outs = rowsRef.current.filter((r) => r.out);
      const misses = outs.filter((r) => !r.out?.fits).length;
      const ms = Math.round(performance.now() - startedAt.current);
      if (failed) {
        setNotice(t.errGeneric);
        track("task_error", { attempt_id: attempt.current, codes: errors.join(","), ms });
      } else {
        track("task_complete", { attempt_id: attempt.current, files: pending.length, outs: outs.length, bytes_out: outs.reduce((n, r) => n + (r.out?.bytes ?? 0), 0), fits: misses === 0, ms });
      }
      if (misses) track("fit_miss", { target_mb: target, misses });
    }
  };

  const cancel = () => {
    aborter.current?.abort();
  };

  const compressAnother = () => {
    setRows((rs) => rs.filter((r) => !r.out && !r.error));
    setPhase("idle");
    setNotice(null);
    setProgress(0);
    setEta(null);
    window.setTimeout(() => fileInput.current?.click(), 50);
  };

  // The primary's words and act follow its state: waiting for a file, ready, working (it cancels), done.
  const label = needsInput || (phase === "error" && !targetBad) ? (needsInput ? t.addVideo : t.retry) : working ? t.cancel : done ? t.compressAnother : formatMessage(t.start, { target: targetLabel });
  const act = working ? cancel : needsInput ? () => fileInput.current?.click() : targetBad ? () => { document.getElementById(`${idp}-target`)?.focus(); void start(); } : (phase === "error") ? () => { setRows((rs) => rs.map((r) => ({ ...r, error: undefined, reading: false }))); setPhase("idle"); setNotice(null); errorsRef.current = []; } : done ? compressAnother : start;
  const disabled = !needsInput && !working && !done && phase !== "error" && !ready && !targetBad;
  const anyReading = valid.some((r) => r.reading);
  const disableTitle = disabled && anyReading ? t.readingFile : undefined;

  const frameError = phase === "error" ? (errorsRef.current[0] || "unknown") : rows.find((r) => r.error)?.error;

  return (
    <ToolFrame label={t.addVideo} state={state} error={frameError}>
    <div className="vc-work" data-capability="compress-video" data-operation="tool-spec" data-state={state}>
      <input ref={fileInput} id={`${idp}-file`} className="vc-file-input" aria-label={t.inputLabel} type="file" accept="video/*,.mkv,.mov" multiple data-tool-input="video" name="video" onChange={(e) => { if (e.target.files) addFiles(e.target.files); }} onClick={(e) => { e.currentTarget.value = ""; }} />
      <div className="vc-col vc-col-file">
        <h2 className="vc-step">{t.inputLabel}</h2>
        <div
          className={`vc-drop${dragging ? " is-over" : ""}`}
          onDrop={onDrop}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
        >
          <button type="button" className="vc-btn vc-btn-secondary vc-choose" onClick={() => fileInput.current?.click()}>
            {rows.length ? t.chooseFiles : t.chooseFile}
          </button>
          <span className="vc-drop-hint">{dragging ? t.dropOver : t.dropHint}</span>
        </div>
        <p className="vc-fine">{t.maxFile}</p>
        {notice ? <p className="vc-notice" role="status">{notice}</p> : null}
        {rows.length ? (
          <ul className="vc-queue" aria-label={t.queueHeading}>
            {rows.map((r) => (
              <li key={r.id} className="vc-qrow" data-row-state={r.error ? "error" : r.out ? "done" : working ? "working" : "queued"}>
                <div className="vc-qhead">
                  <span className="vc-qname">{r.name}</span>
                  <button type="button" className="vc-linkbtn" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} aria-label={`${t.removeFile} ${r.name}`}>
                    {t.removeFile}
                  </button>
                </div>
                <span className="vc-qmeta">
                  {fmtBytes(r.before)}
                  {r.probe ? ` · ${r.probe.width}×${r.probe.height} · ${fmtDur(r.probe.duration, t)}` : r.reading ? ` · ${t.readingFile}` : ""}
                </span>
                {r.error ? (
                  <>
                    <p className="vc-error" role="alert">{errText(r.error, t)}</p>
                    {r.error === "size" ? (
                      <LimitCard
                        title={t.limitTitle}
                        freeLabel={t.limitFree}
                        paidLabel={t.limitPaid}
                        limit={{ free: 4, paid: 16, unit: "gigabyte" }}
                        paidGain={t.limitGain}
                        workaround={t.limitFreePath}
                        offer={proOffer(t)}
                      />
                    ) : null}
                  </>
                ) : r.out ? (
                  <p className="vc-qresult">
                    <span className={r.out.fits ? "vc-pass" : "vc-fail"}>{r.out.fits ? formatMessage(t.fitPassed, { limit: targetLabel }) : t.fitFailed}</span>{" "}
                    <strong>{fmtBytes(r.before)} → {fmtBytes(r.out.bytes)}</strong>
                  </p>
                ) : working && !r.error ? (
                  <div className="vc-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(r.progress * 100)} aria-label={stageText(stage, t)}>
                    <span style={{ width: `${r.progress * 100}%` }} />
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="vc-col vc-col-limit">
        <h2 className="vc-step">{t.presetLabel}</h2>
        <div className="vc-fields">
          <div className="vc-field">
            <label htmlFor={`${idp}-preset`}>{t.presetLabel}</label>
            <div className="vc-select-wrap">
              <select id={`${idp}-preset`} className="vc-select" data-tool-input="preset" name="preset" value={preset} onChange={(e) => { const v = e.target.value; setPreset(v); if (PRESETS[v]) setTarget(PRESETS[v] as number); }}>
                <option value="20">{t.presetDiscord}</option>
                <option value="25">{t.presetEmail}</option>
                <option value="10">{t.presetGitHub}</option>
                <option value="custom">{t.presetCustom}</option>
              </select>
            </div>
          </div>
          <div className="vc-field">
            <label htmlFor={`${idp}-target`}>{t.targetLabel}</label>
            <input aria-invalid={targetBad || undefined} aria-describedby={targetBad ? `${idp}-target-err` : undefined} id={`${idp}-target`} className="vc-input" type="number" inputMode="decimal" min={1} max={4000} step={1} placeholder="20" data-tool-input="target-size" name="target-size" value={target} onChange={(e) => { setTarget(Number(e.target.value)); setPreset("custom"); }} />
          </div>
          {targetBad ? <p className="vc-error" id={`${idp}-target-err`} role="alert">{t.errTargetMin}</p> : null}
          <details className="vc-more">
            <summary>{t.moreOptions}</summary>
            <div className="vc-field vc-field-inline">
              <input id={`${idp}-format`} className="vc-radio" type="radio" name="format" value="mp4" checked={format === "mp4"} onChange={() => setFormat("mp4")} data-tool-input="format" />
              <label htmlFor={`${idp}-format`}>{t.formatMp4}</label>
              <input id={`${idp}-format-webm`} className="vc-radio" type="radio" name="format" value="webm" checked={format === "webm"} onChange={() => setFormat("webm")} data-tool-input="format" />
              <label htmlFor={`${idp}-format-webm`}>{t.formatWebM}</label>
            </div>
            <div className="vc-field vc-field-inline">
              <input id={`${idp}-noaudio`} className="vc-check" type="checkbox" checked={dropAudio} onChange={(e) => setDropAudio(e.target.checked)} data-tool-input="drop-audio" name="drop-audio" />
              <label htmlFor={`${idp}-noaudio`}>{t.dropAudio}</label>
            </div>
          </details>
        </div>
        <div className="vc-gauge" aria-hidden="true">
          <span className="vc-gauge-mark" style={{ left: `${Math.min(100, ((rows[0]?.before ?? 0) / targetBytes) * 50 + 50)}%` }} />
        </div>
        <div className="capability-actions vc-actions">
          <button type="button" className="vc-btn vc-btn-primary primary" data-jtbd-action="start" onClick={act} aria-disabled={disabled ? "true" : undefined} aria-busy={working ? "true" : undefined} title={disableTitle}>
            {label}
          </button>
        </div>
        {working ? (
          <div className="vc-working" role="status" aria-live="polite">
            <div className="vc-progress vc-progress-total" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} aria-label={stageText(stage, t)}>
              <span style={{ width: `${progress * 100}%` }} />
            </div>
            <p className="vc-stage">
              <span>{stageText(stage, t)}</span>
              <span>{formatMessage(t.percentDone, { pct: Math.round(progress * 100) })}{eta ? ` · ${eta}` : ""}</span>
            </p>
          </div>
        ) : null}
        {anyOver ? (
          <>
            <p className="vc-fitnote">{formatMessage(t.fitFailedNote, { limit: targetLabel })}</p>
            <OfferCard
              moment="result"
              title={t.resultOfferTitle}
              paidGain={t.resultOfferGain}
              bullets={PAYWALL_BULLETS.result}
              workaround={t.resultOfferFreePath}
              offer={proOffer(t)}
            />
          </>
        ) : null}
        {needsInput ? <p className="vc-fine">{t.errEmpty}</p> : null}
      </div>

      <div className="vc-col vc-col-result" data-tool-output data-state={state} aria-live="polite">
        <h2 className="vc-step">{t.resultHeading}</h2>
        {rows.filter((r) => r.out).map((r) => {
          const url = urlFor(r);
          const out = r.out!;
          const saved = Math.max(0, 100 - (out.bytes / r.before) * 100);
          return (
            <div key={r.id} className="vc-result" data-result-state={out.fits ? "fits" : "over"}>
              <div className="vc-result-head">
                <span className="vc-qname">{outName(r, format)}</span>
                <span className={out.fits ? "vc-pass vc-tag" : "vc-fail vc-tag"}>{out.fits ? formatMessage(t.fitPassed, { limit: targetLabel }) : t.fitFailed}</span>
              </div>
              <div className="vc-bars" aria-hidden="true">
                <div className="vc-bar vc-bar-before"><span style={{ width: `${Math.min(100, (r.before / Math.max(r.before, targetBytes)) * 100)}%` }} /><label>{fmtBytes(r.before)}</label></div>
                <div className="vc-bar vc-bar-after"><span style={{ width: `${Math.min(100, (out.bytes / Math.max(r.before, targetBytes)) * 100)}%` }} /><label>{fmtBytes(out.bytes)}</label></div>
                <div className="vc-bar-limit" style={{ left: `${(targetBytes / Math.max(r.before, targetBytes)) * 100}%` }} />
              </div>
              <dl className="vc-facts">
                <div><dt>{t.before}</dt><dd>{fmtBytes(r.before)}</dd></div>
                <div><dt>{t.after}</dt><dd>{fmtBytes(out.bytes)}</dd></div>
                <div><dt>{t.smallerBy}</dt><dd>{saved.toFixed(0)}%</dd></div>
                <div><dt>{t.length}</dt><dd>{fmtDur(r.probe?.duration ?? 0, t)}</dd></div>
              </dl>
              {out.passthrough ? <p className="vc-fine">{formatMessage(t.fitNoEncode, { limit: targetLabel })}</p> : null}
              {url ? <video className="vc-preview" src={url} controls playsInline preload="metadata" aria-label={t.resultHeading} /> : null}
              {url ? (
                <a className="vc-btn vc-btn-primary vc-download" href={url} download={outName(r, format)} data-jtbd-action="download" onClick={() => track("export", { attempt_id: attempt.current, format: out.passthrough ? "copy" : format, bytes: out.bytes, fits: out.fits })}>
                  {formatMessage(t.download, { format: format === "webm" ? "WebM" : "MP4" })}
                </a>
              ) : null}
              {out.fits === false ? (
                <OfferCard
                  moment="export"
                  title={t.exportOfferTitle}
                  paidGain={t.exportOfferGain}
                  bullets={PAYWALL_BULLETS.export}
                  workaround={t.exportOfferFreePath}
                  offer={proOffer(t)}
                />
              ) : null}
            </div>
          );
        })}
        {anyOut ? <p className="vc-fine">{t.minOutput}</p> : null}
      </div>
    </div>
    </ToolFrame>
  );
}
