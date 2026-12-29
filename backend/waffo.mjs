// Waffo Pancake: signed API calls and webhook verification (docs.waffo.ai, api-reference/authentication and webhooks).
// Requests are signed RSA-SHA256 over "METHOD\nPATH\nTIMESTAMP\nBASE64(SHA256(body))".
import { createHash, createPrivateKey, sign } from "node:crypto";
import { verifyWebhook } from "@waffo/pancake-ts";

const API = "https://api.waffo.ai";
const HOUR = 3600 * 1000;
const hits = new Map();

function limited(key, max) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < HOUR);
  if (list.length >= max) return true;
  list.push(now);
  hits.set(key, list);
  return false;
}

// The merchant id and private key of the environment the Worker runs in (preview: test, production: live).
export function waffoCredentials(env) {
  const mode = env.SHIPSITE_ENVIRONMENT === "production" ? "live" : "test";
  const merchantId = mode === "live" ? env.PAYMENT_MERCHANT_ID : env.PAYMENT_TEST_MERCHANT_ID;
  const privateKey = mode === "live" ? env.PAYMENT_PRIVATE_KEY : env.PAYMENT_TEST_PRIVATE_KEY;
  return { mode, merchantId: String(merchantId ?? "").trim(), privateKey: String(privateKey ?? "").trim() };
}

function toPem(privateKey) {
  if (privateKey.includes("-----BEGIN")) return privateKey;
  return `-----BEGIN PRIVATE KEY-----\n${privateKey.match(/.{1,64}/g)?.join("\n") ?? privateKey}\n-----END PRIVATE KEY-----`;
}

/** A signed call to the Waffo API. Returns { status, body }. */
export async function waffo(env, method, path, body) {
  const { merchantId, privateKey } = waffoCredentials(env);
  if (!merchantId || !privateKey) return { status: 0, body: { error: "payment_not_connected" } };
  if (limited(`waffo:${merchantId}`, 600)) return { status: 429, body: { error: "rate_limited" } };
  const payload = body === undefined ? "" : JSON.stringify(body);
  const timestamp = String(Date.now());
  const bodyHash = createHash("sha256").update(payload).digest("base64");
  const canonical = `${method}\n${path}\n${timestamp}\n${bodyHash}`;
  let signature;
  try {
    signature = sign("RSA-SHA256", Buffer.from(canonical), createPrivateKey(toPem(privateKey))).toString("base64");
  } catch {
    return { status: 0, body: { error: "payment_not_connected" } };
  }
  const response = await fetch(`${API}${path}`, {
    method,
    headers: { "Content-Type": "application/json", "X-Merchant-Id": merchantId, "X-Timestamp": timestamp, "X-Signature": signature },
    body: body === undefined ? undefined : payload,
  });
  const text = await response.text();
  let parsed;
  try { parsed = JSON.parse(text); } catch { parsed = { error: text.slice(0, 200) }; }
  return { status: response.status, body: parsed };
}

/** Verifies a Waffo webhook with the key of its environment (test on the preview, production on live). Throws when the signature is wrong. */
export function verifyWaffoWebhook(rawBody, signatureHeader, mode) {
  const environment = mode === "live" ? "prod" : "test";
  return verifyWebhook(rawBody, signatureHeader, { environment });
}

// The site's one store (owner-accounts.md): every product, order and webhook is bound to it.
export const storeId = (env) => String(env.WAFFO_STORE_ID ?? "").trim();

/** A checkout session of the site's store (api-reference/checkout/get-session). */
export function getCheckoutSession(env, sessionId) {
  return waffo(env, "GET", `/v1/checkout/sessions/${encodeURIComponent(String(sessionId))}?storeId=${encodeURIComponent(storeId(env))}`);
}

/** An order of the site's store (api-reference/orders/get-order). */
export function getOrder(env, orderId) {
  return waffo(env, "GET", `/v1/orders/${encodeURIComponent(String(orderId))}?storeId=${encodeURIComponent(storeId(env))}`);
}
