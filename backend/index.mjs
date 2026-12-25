// The site's /api routes, answered by worker.mjs.
import { json, rateLimited, randomToken, clientIp, nowIso, cleanNext } from "./shared.mjs";
import { authConfig, googleStart, googleCallback, authMe, logout } from "./auth.mjs";
import { postEvent, recentResults } from "./events.mjs";
import { payCheckout, payReturn, payWebhook, payPlan, payPortal, payStatus, payCreditUse } from "./pay.mjs";

async function contact(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  if (rateLimited(`ct:${clientIp(request)}`, 5)) return json({ error: "rate_limited" }, 429);
  let form;
  if ((request.headers.get("content-type") ?? "").includes("application/json")) {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "bad_request" }, 400);
    form = new Map(["name", "email", "message", "page"].map((k) => [k, typeof body[k] === "string" ? body[k] : ""]));
  } else {
    form = await request.formData().catch(() => null);
  }
  if (!form) return json({ error: "bad_request" }, 400);
  const message = String(form.get("message") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  if (message.length < 10) return json({ error: "message_too_short" }, 400);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "invalid_email" }, 400);
  await env.DB.prepare("INSERT INTO shipsite_contact_messages (id, name, email, message, page, created_at) VALUES (?, ?, ?, ?, ?, ?)").bind("msg_" + randomToken().slice(0, 16), String(form.get("name") ?? "").trim() || null, email, message.slice(0, 10000), cleanNext(String(form.get("page") ?? ""), "") || null, nowIso()).run();
  return json({ ok: true }, 201);
}

// Answers null when the path is not one of the site's API routes.
export async function handleApi(request, env) {
  const { pathname } = new URL(request.url);
  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  if (!path.startsWith("/api/")) return null;
  const get = request.method === "GET" || request.method === "HEAD";
  const post = request.method === "POST";
  let answer = null;
  if (get && path === "/api/auth/config") answer = authConfig(request, env);
  else if (get && path === "/api/auth/google/start") answer = googleStart(request, env);
  else if (get && path === "/api/auth/google/callback") answer = googleCallback(request, env);
  else if (get && path === "/api/auth/me") answer = authMe(request, env);
  else if (post && path === "/api/auth/logout") answer = logout(request, env);
  else if (get && path === "/api/pay/checkout") answer = payCheckout(request, env);
  else if (get && path === "/api/pay/return") answer = payReturn(request, env);
  else if (post && path === "/api/pay/webhook") answer = payWebhook(request, env);
  else if (get && path === "/api/pay/plan") answer = payPlan(request, env);
  else if (get && path === "/api/pay/status") answer = payStatus(request, env);
  else if (post && path === "/api/pay/credit/use") answer = payCreditUse(request, env);
  else if (get && path === "/api/pay/portal") answer = payPortal(request, env);
  else if (get && path === "/api/_site/results") answer = recentResults(request, env);
  else if (post && path === "/api/_site/events") answer = postEvent(request, env);
  else if (post && path === "/api/_site/contact") answer = contact(request, env);
  else return json({ error: "not_found" }, 404);
  return await answer;
}
