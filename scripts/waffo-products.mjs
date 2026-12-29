// One Waffo subscription product per paid tier in this site's store (owner-accounts.md, payments).
// Usage: WAFFO_MODE=test|live node scripts/waffo-products.mjs [--dry-run]
// Keys come from the environment (PAYMENT_TEST_MERCHANT_ID/PAYMENT_TEST_PRIVATE_KEY or PAYMENT_*); nothing is written to files.
import { waffo, storeId } from "../backend/waffo.mjs";

const TIERS = [
  { id: "pro", name: "Video Compressor Pro", period: "monthly", amount: "5.99", trial: "2.00" },
  { id: "pro-annual", name: "Video Compressor Pro (yearly)", period: "yearly", amount: "48.00", trial: "2.00" },
  { id: "studio", name: "Video Compressor Studio", period: "monthly", amount: "12.99" },
  { id: "studio-annual", name: "Video Compressor Studio (yearly)", period: "yearly", amount: "120.00" },
];

const mode = process.env.WAFFO_MODE === "live" ? "live" : "test";
const dry = process.argv.includes("--dry-run");
const env = {
  SHIPSITE_ENVIRONMENT: mode === "live" ? "production" : "preview",
  WAFFO_STORE_ID: "STO_2fswr0bjXjU37J9YPSBDLO",
  SHIPSITE_PROJECT_ID: "prj_34ba2a10-bd8",
  PAYMENT_MERCHANT_ID: process.env.PAYMENT_MERCHANT_ID,
  PAYMENT_PRIVATE_KEY: process.env.PAYMENT_PRIVATE_KEY,
  PAYMENT_TEST_MERCHANT_ID: process.env.PAYMENT_TEST_MERCHANT_ID,
  PAYMENT_TEST_PRIVATE_KEY: process.env.PAYMENT_TEST_PRIVATE_KEY,
};
const st = storeId(env);
const project = env.SHIPSITE_PROJECT_ID;

const listed = await waffo(env, "GET", `/v1/subscription-products?storeId=${encodeURIComponent(st)}&limit=100`);
const products = Array.isArray(listed.body) ? listed.body : (listed.body?.items ?? listed.body?.data ?? []);
if (listed.status !== 200 || !Array.isArray(products)) {
  console.error("list failed", listed.status, JSON.stringify(listed.body).slice(0, 400));
  process.exit(1);
}
const tag = (p, k) => String(p?.metadata?.[k] ?? "");

for (const tier of TIERS) {
  const hits = products.filter((p) => tag(p, "shipsite_project_id") === project && tag(p, "shipsite_tier_id") === tier.id && p.storeId === st);
  if (hits.length > 1) { console.error("ambiguous", tier.id, hits.map((p) => p.id)); process.exit(1); }
  if (hits.length === 1) {
    const p = hits[0];
    const price = p.prices?.USD?.amount;
    const trial = p.prices?.USD?.trialAmount ?? null;
    const ok = p.billingPeriod === tier.period && price === tier.amount && (trial ?? null) === (tier.trial ?? null) && p.status === "ACTIVE";
    console.log("reuse", tier.id, p.id, p.billingPeriod, price, "trial", trial, p.status, ok ? "OK" : "MISMATCH");
    if (!ok) process.exitCode = 1;
    continue;
  }
  const body = {
    storeId: st,
    name: tier.name,
    billingPeriod: tier.period,
    prices: { USD: { amount: tier.amount, taxCategory: "DIGITAL_PRODUCTS", ...(tier.trial ? { trialAmount: tier.trial } : {}) } },
    description: `${tier.name}: $${tier.amount} per ${tier.period === "monthly" ? "month" : "year"}.`,
    metadata: { shipsite_project_id: project, shipsite_tier_id: tier.id, ...(tier.trial ? { trialDays: 30 } : {}) },
  };
  if (dry) { console.log("would create", tier.id, JSON.stringify(body)); continue; }
  const made = await waffo(env, "POST", "/v1/subscription-products", body);
  if (made.status >= 300) { console.error("create failed", tier.id, made.status, JSON.stringify(made.body).slice(0, 400)); process.exit(1); }
  console.log("created", tier.id, made.body?.id, made.body?.billingPeriod, made.body?.prices?.USD?.amount);
}
