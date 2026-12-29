// One Waffo subscription product per paid tier in this site's own store (owner-accounts.md, payments).
// Usage: WAFFO_MODE=test|live node scripts/waffo-products.mjs [--dry-run] [--create]
// Read-only unless --create is given. Keys come from the environment (PAYMENT_*); nothing is written to files or printed.
import { createHash, createPrivateKey, sign } from "node:crypto";
import { waffoCredentials, storeId } from "../backend/waffo.mjs";

const TIERS = [
  { id: "pro", name: "Video Compressor Pro", period: "monthly", amount: "5.99" },
  { id: "pro-annual", name: "Video Compressor Pro (yearly)", period: "yearly", amount: "48.00" },
  { id: "studio", name: "Video Compressor Studio", period: "monthly", amount: "12.99" },
  { id: "studio-annual", name: "Video Compressor Studio (yearly)", period: "yearly", amount: "120.00" },
];
// The Pro first-month offer is a first-purchase coupon applied by checkout (backend/pay.mjs INTRO), never a product trial.

const mode = process.env.WAFFO_MODE === "live" ? "live" : "test";
const dry = process.argv.includes("--dry-run") || !process.argv.includes("--create");
const env = { SHIPSITE_ENVIRONMENT: mode === "live" ? "production" : "preview", WAFFO_STORE_ID: process.env.WAFFO_STORE_ID };
const st = storeId(env);
const project = process.env.SHIPSITE_PROJECT_ID ?? "";
if (!st || !project) { console.error("store or project id missing"); process.exit(1); }
const { merchantId, privateKey } = waffoCredentials({ ...env, ...process.env });
if (!merchantId || !privateKey) { console.error("no credentials for mode", mode); process.exit(1); }

const API = "https://api.waffo.ai";
async function call(path, body, idem) {
  const payload = body === undefined ? "" : JSON.stringify(body);
  const timestamp = String(Date.now());
  const bodyHash = createHash("sha256").update(payload).digest("base64");
  const pem = privateKey.includes("BEGIN") ? privateKey : `-----BEGIN PRIVATE KEY-----\n${privateKey.match(/.{1,64}/g).join("\n")}\n-----END PRIVATE KEY-----`;
  const signature = sign("RSA-SHA256", Buffer.from(`${"POST"}\n${path}\n${timestamp}\n${bodyHash}`), createPrivateKey(pem)).toString("base64");
  const headers = { "Content-Type": "application/json", "X-Merchant-Id": merchantId, "X-Timestamp": timestamp, "X-Signature": signature };
  if (idem) headers["Idempotency-Key"] = idem;
  const response = await fetch(API + path, { method: "POST", headers, body: payload });
  const text = await response.text();
  let parsed; try { parsed = JSON.parse(text); } catch { parsed = { error: text.slice(0, 300) }; }
  return { status: response.status, body: parsed };
}
const die = (label, r) => { console.error(label, r.status, JSON.stringify(r).slice(0, 600)); process.exit(1); };
const PRODUCT = `id storeId name status billingPeriod metadata prices { currency priceInfo { amount trialAmount } }`;
const ONCE = `id storeId name status metadata prices { currency priceInfo { amount } }`;
async function catalog() {
  const r = await call("/v1/graphql", { query: `query($id: String!) { store(id: $id) { id name status prodEnabled isLive isPublic verifiedDomain { domain } storeWebhooks { id url testMode } subscriptionProducts { ${PRODUCT} } onetimeProducts { ${ONCE} } } }`, variables: { id: st } });
  if (r.status !== 200 || r.body?.errors?.length || !r.body?.data?.store) die("catalog read incomplete", r);
  const s = r.body.data.store;
  const meta = (m) => { try { return typeof m === "string" ? JSON.parse(m) : (m ?? {}); } catch { return {}; } };
  const usd = (p, trial) => { const x = (Array.isArray(p.prices) ? p.prices : []).find((e) => e.currency === "USD")?.priceInfo ?? null; return { ...p, storeId: p.storeId ?? st, metadata: meta(p.metadata), status: String(p.status ?? "").toUpperCase(), prices: x ? { USD: trial ? x : { amount: x.amount } } : null }; };
  return { store: s, subs: (s.subscriptionProducts ?? null)?.map?.((p) => usd(p, true)) ?? null, once: (s.onetimeProducts ?? null)?.map?.((p) => usd(p, false)) ?? null };
}

const first = await catalog();
if (!Array.isArray(first.subs) || !Array.isArray(first.once)) die("catalog lists missing", first);
console.log("STORE", JSON.stringify({ id: first.store.id, name: first.store.name, status: first.store.status, prodEnabled: first.store.prodEnabled, isLive: first.store.isLive, isPublic: first.store.isPublic, domain: first.store.verifiedDomain?.domain, webhooks: first.store.storeWebhooks, mode, subs: first.subs.length, once: first.once.length }));
if (first.store.id !== st) die("wrong store", first);
const tag = (p, k) => String(p?.metadata?.[k] ?? "");
const keyFor = (t) => `shipsite-${st}-${project}-${t.id}-${t.period}-${t.amount}`;

const plan = [];
for (const tier of TIERS) {
  const hits = first.subs.filter((p) => tag(p, "shipsite_project_id") === project && tag(p, "shipsite_tier_id") === tier.id && p.storeId === st);
  if (hits.length > 1) { console.error("ambiguous", tier.id, hits.map((p) => p.id)); process.exit(1); }
  if (hits.length === 1) {
    const p = hits[0];
    const ok = p.billingPeriod === tier.period && p.prices?.USD?.amount === tier.amount && !p.prices?.USD?.trialAmount && p.status === "ACTIVE";
    console.log("reuse", tier.id, p.id, p.billingPeriod, p.prices?.USD?.amount, p.status, ok ? "OK" : "MISMATCH");
    if (!ok) process.exit(1);
    console.log("ID", tier.id, p.id);
    continue;
  }
  const body = {
    storeId: st,
    name: tier.name,
    billingPeriod: tier.period,
    prices: { USD: { amount: tier.amount, taxCategory: "saas" } },
    description: `${tier.name}: $${tier.amount} per ${tier.period === "monthly" ? "month" : "year"}.`,
    metadata: { shipsite_project_id: project, shipsite_tier_id: tier.id },
  };
  plan.push({ tier, body, key: keyFor(tier) });
}
if (!plan.length) { console.log("nothing to create"); process.exit(0); }
for (const p of plan) console.log(dry ? "DRY would create" : "CREATE", p.tier.id, p.key, JSON.stringify(p.body));
if (dry) process.exit(0);

for (const p of plan) {
  const made = await call("/v1/actions/subscription-product/create-product", p.body, p.key);
  if (made.status >= 300 || made.body?.errors?.length) die("create failed " + p.tier.id, made);
  console.log("CREATED", p.tier.id, JSON.stringify(made.body).slice(0, 900));
}
const again = await catalog();
if (!Array.isArray(again.subs)) die("re-read incomplete", again);
for (const tier of TIERS) {
  const hits = again.subs.filter((p) => tag(p, "shipsite_project_id") === project && tag(p, "shipsite_tier_id") === tier.id && p.storeId === st);
  if (hits.length !== 1) { console.error("re-read: expected one product", tier.id, hits.map((p) => p.id)); process.exitCode = 1; continue; }
  const q = hits[0];
  const ok = q.billingPeriod === tier.period && q.prices?.USD?.amount === tier.amount && !q.prices?.USD?.trialAmount && q.status === "ACTIVE";
  console.log("LIVE", tier.id, q.id, q.name, q.billingPeriod, q.prices?.USD?.amount, q.status, ok ? "OK" : "MISMATCH");
  if (!ok) process.exitCode = 1;
}
