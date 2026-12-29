// Offline stand-in for @waffo/pancake-ts's verifyWebhook (scripts/offline-waffo.mjs only): the
// same RSA-SHA256 check, against the fixture public key instead of Waffo's.
import { verify } from "node:crypto";

export function verifyWebhook(rawBody, signatureHeader, options = {}) {
  if (typeof signatureHeader !== "string" || !signatureHeader) throw new Error("Missing signature header");
  const pem = String(process.env.OFFLINE_HOOK_PUBLIC_KEY ?? "");
  if (!pem) throw new Error("No fixture key");
  if (!verify("RSA-SHA256", Buffer.from(rawBody), pem, Buffer.from(signatureHeader, "base64"))) throw new Error("Invalid signature");
  return rawBody;
}
