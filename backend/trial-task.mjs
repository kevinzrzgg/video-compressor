// Production measurement: one server-only trial_task row per logical job, written at final
// settlement into shipsite_events. A row is written only from evidence the Worker itself
// holds; every field the Worker cannot prove stays null, and a job whose access or outcome
// has no server evidence gets no row at all (a gap to report, never a record to invent).
import { sha256, nowIso } from "./shared.mjs";

// The only project this site measures under (source isolation): never another site's rows.
export const TRIAL_PROJECT_ID = "prj_34ba2a10-bd8";

const isInt = (v) => Number.isInteger(v) && v >= 0;

// "evs_" + first 16 lowercase hex of SHA-256 of the UTF-8 JSON array ["trial_task", projectId, jobId].
export async function trialTaskId(projectId, jobId) {
  return `evs_${(await sha256(JSON.stringify(["trial_task", projectId, jobId]))).slice(0, 16)}`;
}

// Which of the settlement's facts the Worker can prove for this job. Each is a value or null.
//   access       "free" | "paid" — from the entitlement actually reserved for the job (plan or pack).
//   outcome      "ok" (usable delivery) | "error".
//   cost_micros  integer, total USD millionths the job cost including retries; null when unknown.
//   allowance    integer, the free limit per 30 days; null when none is defined.
//   hit          1 once the account reached that limit, else 0; null when unknown.
//   covered_from ISO date since which measurement under this policy is continuous and complete.
const required = ["job_id", "access", "outcome"];

export function gapsIn(evidence) {
  const gaps = [];
  for (const key of required) if (evidence?.[key] == null || evidence[key] === "") gaps.push(key);
  if (evidence?.access != null && !["free", "paid"].includes(evidence.access)) gaps.push("access");
  if (evidence?.outcome != null && !["ok", "error"].includes(evidence.outcome)) gaps.push("outcome");
  if (evidence?.cost_micros != null && !isInt(evidence.cost_micros)) gaps.push("cost_micros");
  if (evidence?.allowance != null && !isInt(evidence.allowance)) gaps.push("allowance");
  if (evidence?.hit != null && ![0, 1].includes(evidence.hit)) gaps.push("hit");
  if (evidence?.covered_from != null && !(typeof evidence.covered_from === "string" && /^\d{4}-\d{2}-\d{2}/.test(evidence.covered_from))) gaps.push("covered_from");
  return gaps;
}

// Writes the row once per logical job (INSERT OR IGNORE: a replay changes nothing).
// Returns { written: boolean, id, gaps } — nothing is written while a required fact is missing.
export async function settleTrialTask(env, evidence) {
  if (!env?.DB) return { written: false, id: null, gaps: ["db_unavailable"] };
  const projectId = TRIAL_PROJECT_ID;
  // A Worker tagged for another project never writes here.
  if (env.SHIPSITE_PROJECT_ID && env.SHIPSITE_PROJECT_ID !== projectId) return { written: false, id: null, gaps: ["project_mismatch"] };
  const gaps = gapsIn(evidence);
  if (gaps.length) return { written: false, id: null, gaps };
  const id = await trialTaskId(projectId, evidence.job_id);
  const unknown = ["cost_micros", "allowance", "hit", "covered_from"].filter((k) => evidence[k] == null);
  const props = {
    project_id: projectId,
    job_id: evidence.job_id,
    access: evidence.access,
    outcome: evidence.outcome,
    cost_micros: evidence.cost_micros ?? null,
    allowance: evidence.allowance ?? null,
    hit: evidence.hit ?? null,
    covered_from: evidence.covered_from ?? null,
    ...(unknown.length ? { unknown } : {}),
  };
  await env.DB.prepare("INSERT OR IGNORE INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(id, "trial_task", "/", JSON.stringify(props), nowIso(), "")
    .run();
  const changes = await env.DB.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE id = ?").bind(id).first().catch(() => null);
  return { written: true, id, gaps: unknown };
}

// The page's own completion report (task_complete / task_error) for work done on the device.
// It is reused only when the Worker holds reliable server evidence; otherwise the job is
// reported as a gap and no row is written.
//   - access: no entitlement is reserved for on-device jobs (the free lane has no cap and no
//     reservation record), so it is never inferred from the current plan or the page's claim.
//   - outcome: the Worker never sees the output file, so a browser's "fits" claim is not proof
//     of usable delivery.
//   - cost_micros: the job never reaches the Worker or a paid provider, so the spend is 0.
export async function settleFromPageEvent(env, { production, excluded, consented, name, props }) {
  if (!production) return { written: false, gaps: ["not_production"] };
  if (excluded) return { written: false, gaps: ["excluded"] };
  if (!consented) return { written: false, gaps: ["no_consent"] };
  if (!["task_complete", "task_error"].includes(name)) return { written: false, gaps: [] };
  const jobId = typeof props?.job_id === "string" && props.job_id ? props.job_id.slice(0, 128) : null;
  // Device work: the server-side spend of this job is exactly zero (no upload, no provider call).
  return settleTrialTask(env, {
    job_id: jobId,
    access: null, // no reservation record exists for on-device jobs
    outcome: null, // no server evidence of usable delivery
    cost_micros: 0,
    allowance: null, // no free limit per 30 days is defined or enforced
    hit: null,
    covered_from: null, // measurement is not continuous and complete under this policy yet
  });
}
