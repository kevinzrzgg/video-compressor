// Shared helpers for the site's own API.
export const COOKIE = "shipsite_session";
const HOUR = 3600 * 1000;
const hits = new Map();

export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
export const redirect = (location, status = 302, cookie) => new Response(null, { status, headers: { Location: location, "Cache-Control": "no-store", ...(cookie ? { "Set-Cookie": cookie } : {}) } });
export const nowIso = () => new Date().toISOString();
export const randomToken = () => [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");

export async function sha256(value) {
  const data = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(data)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function cookieValue(header, name) {
  for (const part of String(header ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

// `limit` hits per key per hour.
export function rateLimited(key, limit) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < HOUR);
  if (list.length >= limit) return true;
  list.push(now);
  hits.set(key, list);
  return false;
}

export function cleanNext(value, fallback = "/") {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") ?? "local";
}

export async function currentUser(request, env) {
  const token = cookieValue(request.headers.get("Cookie"), COOKIE);
  if (!token || !env.DB) return null;
  const row = await env.DB.prepare("SELECT u.id, u.email, u.name, s.expires_at FROM shipsite_sessions s JOIN shipsite_users u ON u.id = s.user_id WHERE s.token_hash = ?").bind(await sha256(token)).first();
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) return null;
  return { id: row.id, email: row.email, name: row.name };
}

