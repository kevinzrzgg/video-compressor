// The site's event record: POST /api/_site/events (owner-accounts.md, Events).
import { json, rateLimited, clientIp, nowIso } from "./shared.mjs";
import { settleFromPageEvent } from "./trial-task.mjs";

// Events the page may report. purchase, refund, checkout_started and
// checkout_completed are written by the Worker only (id "evs_"), never by a browser.
const PAGE_EVENTS = new Set([
  "page_view", "file_picked", "task_start", "task_complete", "task_error", "fit_miss", "tool_job",
  "export", "price_view", "upgrade_click", "checkout", "checkout_expired", "first_paid_use",
  "paywall_shown", "cta_click",
]);
// trial_task too: a production measurement row the Worker writes at settlement (backend/trial-task.mjs).
const REFUSED = new Set(["purchase", "refund", "checkout_started", "checkout_completed", "trial_task"]);
const NAME_RE = /^[a-z][a-z0-9_]{1,39}$/;

const hex16 = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");

export async function postEvent(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const qaVisit = request.headers.get("x-shipsite-qa-visit");
  const visitor = qaVisit ? `qa:${qaVisit}` : clientIp(request);
  if (rateLimited(`evt:${visitor}`, 600)) return json({ error: "rate_limited" }, 429);
  const raw = await request.text();
  if (raw.length > 8000) return json({ error: "too_large" }, 400);
  let body;
  try { body = JSON.parse(raw); } catch { return json({ error: "bad_request" }, 400); }
  if (!body || typeof body !== "object") return json({ error: "bad_request" }, 400);
  const name = String(body.name ?? "");
  if (REFUSED.has(name)) return json({ error: "worker_only_event" }, 400);
  if (!NAME_RE.test(name) || !PAGE_EVENTS.has(name)) return json({ error: "unknown_event" }, 400);
  const path = typeof body.path === "string" && body.path.startsWith("/") && !body.path.startsWith("//") ? body.path.slice(0, 512) : null;
  // The visit's id only in the "session" mode after consent (the page sends it only then).
  const sid = typeof body.sid === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(body.sid) ? body.sid : "";
  const props = body.props && typeof body.props === "object" && !Array.isArray(body.props) ? JSON.stringify(body.props).slice(0, 8000) : null;
  const at = nowIso();
  try {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)").bind(`evt_${hex16()}`, name, path, props, at, sid),
      env.DB.prepare("DELETE FROM shipsite_events WHERE occurred_at < ?").bind(new Date(Date.now() - 90 * 86400e3).toISOString()),
    ]);
  } catch (error) {
    // A database the migrations have not reached yet (a fresh local one): make the table, then store the event.
    if (!/no such table/i.test(String(error?.message ?? error))) throw error;
    await ensureEventsTable(env);
    await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)").bind(`evt_${hex16()}`, name, path, props, at, sid).run();
  }
  // Production measurement for a job the page reports finished: reused only with server evidence.
  await settleFromPageEvent(env, {
    production: env.SHIPSITE_ENVIRONMENT === "production",
    excluded: Boolean(qaVisit || sid === "" || !env.DB),
    consented: sid !== "",
    name,
    props: body.props,
  }).catch(() => undefined);
  return json({ ok: true }, 201);
}

// Idempotent: the same shape as migrations/0002_events.sql and 0003_events_sid.sql.
const ENSURE_SQL = [
  "CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT, props TEXT, occurred_at TEXT NOT NULL)",
  "ALTER TABLE shipsite_events ADD COLUMN sid TEXT",
];
async function ensureEventsTable(env) {
  for (const sql of ENSURE_SQL) await env.DB.prepare(sql).run().catch(() => undefined);
}

// Read-only proof count: paid-feature or free tasks finished in the last `days` (7 at most).
// One completed run = one task_complete event, so the count is the number of those events.
export async function recentResults(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const url = new URL(request.url);
  const days = Math.min(7, Math.max(1, Number(url.searchParams.get("days")) || 7));
  const since = new Date(Date.now() - days * 86400e3).toISOString();
  const row = await env.DB.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE name = ? AND occurred_at >= ?")
    .bind("task_complete", since)
    .first()
    .catch(() => null);
  return json({ days, count: row ? Number(row.n) || 0 : null }, 200, { "Cache-Control": "no-store" });
}

// Called by the Worker's own code (checkout, webhook) for the names a page may not send.
export async function recordWorkerEvent(env, name, props, path = "/") {
  if (!env.DB) return;
  await env.DB.prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at, sid) VALUES (?, ?, ?, ?, ?, ?)").bind(`evs_${hex16()}`, name, path, props ? JSON.stringify(props) : null, nowIso(), "").run().catch(() => undefined);
}
