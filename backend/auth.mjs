// Google sign-in: session kept in D1, one cookie. The short-lived OAuth state
// lives in D1 too (this site has no KV binding), so `next` survives the round
// trip — e.g. /api/pay/checkout?plan=pro offered while the visitor is signed out.
import { COOKIE, cleanNext, currentUser, json, nowIso, randomToken, rateLimited, clientIp, redirect, sha256 } from "./shared.mjs";

const ready = (env) => Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

export function authConfig(request, env) {
  if (rateLimited(`cfg:${clientIp(request)}`, 60)) return json({ error: "rate_limited" }, 429);
  return json({ sign_in_ready: ready(env) });
}

export async function googleStart(request, env) {
  if (!ready(env)) return redirect("/?sign-in=unavailable");
  const url = new URL(request.url);
  const state = randomToken();
  const next = cleanNext(url.searchParams.get("next"));
  if (env.DB) {
    await env.DB.prepare("INSERT INTO shipsite_oauth_states (state, next, expires_at) VALUES (?, ?, ?)")
      .bind(state, next, new Date(Date.now() + 600_000).toISOString())
      .run();
  }
  const params = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: `${url.origin}/api/auth/google/callback`, response_type: "code", scope: "openid email profile", state, prompt: "select_account" });
  return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
}

export async function googleCallback(request, env) {
  const url = new URL(request.url);
  const state = url.searchParams.get("state");
  let next = "/";
  if (state && env.DB) {
    const row = await env.DB.prepare("SELECT next, expires_at FROM shipsite_oauth_states WHERE state = ?").bind(state).first();
    if (row && new Date(row.expires_at).getTime() > Date.now()) {
      next = cleanNext(row.next);
      await env.DB.prepare("DELETE FROM shipsite_oauth_states WHERE state = ?").bind(state).run();
    }
  }
  const fail = (sentence) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Sign-in | Video Compressor</title></head><body style="margin:0;padding:48px 24px;font-family:system-ui,sans-serif;background:#12151C;color:#fff"><main style="max-width:520px;margin:0 auto"><h1 style="font-size:24px">Sign-in did not complete</h1><p style="line-height:1.5">${sentence}</p><p><a href="/" style="color:#FFB23F">Go back to the compressor</a></p></main></body></html>`, { status: 400, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  if (!ready(env) || !state || !url.searchParams.get("code") || !env.DB) return fail("Sign-in is not connected on this site yet. The compressor needs no account.");
  const exchange = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: url.searchParams.get("code"), client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: `${url.origin}/api/auth/google/callback`, grant_type: "authorization_code" }) });
  const tokens = await exchange.json().catch(() => ({}));
  let claims = {};
  try { claims = JSON.parse(atob(String(tokens.id_token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); } catch { claims = {}; }
  if (!claims.email) return fail("Google did not confirm an email for this account. Try again.");
  const sub = String(claims.sub ?? claims.email);
  const token = randomToken();
  await env.DB.batch([
    env.DB.prepare("INSERT INTO shipsite_users (id, email, name, google_sub, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(google_sub) DO UPDATE SET email = excluded.email, name = excluded.name").bind(randomToken(), String(claims.email), claims.name ? String(claims.name) : null, sub, nowIso()),
    env.DB.prepare("INSERT INTO shipsite_sessions (token_hash, user_id, expires_at, created_at) SELECT ?, id, ?, ? FROM shipsite_users WHERE google_sub = ?").bind(await sha256(token), new Date(Date.now() + 30 * 86400 * 1000).toISOString(), nowIso(), sub),
  ]);
  return redirect(next, 302, `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 86400}`);
}

export async function authMe(request, env) {
  const user = await currentUser(request, env);
  if (rateLimited(`me:${clientIp(request)}`, 60)) return json({ error: "rate_limited" }, 429);
  return json({ signed_in: Boolean(user), user: user ? { id: user.id, email: user.email, name: user.name } : null, sign_in_ready: ready(env) });
}

export async function logout(request, env) {
  const token = (await import("./shared.mjs")).cookieValue(request.headers.get("Cookie"), COOKIE);
  if (token && env.DB) await env.DB.prepare("DELETE FROM shipsite_sessions WHERE token_hash = ?").bind(await sha256(token)).run();
  return redirect("/", 303, `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}
