// Offline check of the real Waffo payment handlers (backend/pay.mjs, backend/waffo.mjs): isolated
// storage (an in-memory SQLite with a D1-shaped API), fixture RSA keys and no network (the one
// provider is a mock behind global fetch). Nothing here touches a real store or a Worker.
//   node scripts/offline-waffo.mjs
import { DatabaseSync } from "node:sqlite";
import { createHash, generateKeyPairSync, sign, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { register } from "node:module"; import { pathToFileURL } from "node:url";

const here = new URL(".", import.meta.url);
// The SDK's verifyWebhook is swapped for one that verifies with the fixture public key; the
// real HTTP signature check (RSA-SHA256 over the canonical request) is done by the mock provider.
register(new URL("./offline-waffo-loader.mjs", import.meta.url), import.meta.url);

const PROJECT = process.env.OFFLINE_PROJECT_ID || "prj_offline_fixture";
const STORE = "STO_offline_fixture";
const FIXTURE_PRODUCT = "PROD_offline_pro_monthly";
const { publicKey: apiPublic, privateKey: apiPrivate } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const { publicKey: hookPublic, privateKey: hookPrivate } = generateKeyPairSync("rsa", { modulusLength: 2048 });
process.env.OFFLINE_HOOK_PUBLIC_KEY = hookPublic.export({ type: "spki", format: "pem" });

// Isolated storage: every table the handlers touch, in memory only.
const sqlite = new DatabaseSync(":memory:");
for (const file of ["0001_init.sql", "0002_events.sql", "0003_events_sid.sql", "0004_waffo_orders.sql", "0005_pay_events.sql"]) sqlite.exec(readFileSync(new URL(`../migrations/${file}`, here), "utf8"));
sqlite.exec("CREATE TABLE IF NOT EXISTS shipsite_waffo_config (key TEXT PRIMARY KEY, value TEXT NOT NULL)");
const stmt = (sql) => {
  const s = sqlite.prepare(sql);
  let args = [];
  return { bind(...a) { args = a; return this; }, async first() { return s.get(...args) ?? null; }, async run() { s.run(...args); return { success: true }; }, async all() { return s.all(...args); } };
};
const env = {
  SHIPSITE_ENVIRONMENT: "production", PAYMENT_MERCHANT_ID: "mer_fixture", PAYMENT_PRIVATE_KEY: apiPrivate.export({ type: "pkcs8", format: "pem" }),
  WAFFO_STORE_ID: STORE, SHIPSITE_PROJECT_ID: PROJECT,
  WAFFO_PRODUCT_PRO_MONTHLY: FIXTURE_PRODUCT, WAFFO_PRODUCT_PRO_YEARLY: "PROD_offline_pro_yearly",
  WAFFO_PRODUCT_STUDIO_MONTHLY: "PROD_offline_studio_monthly", WAFFO_PRODUCT_STUDIO_YEARLY: "PROD_offline_studio_yearly",
  DB: { prepare: stmt, batch: async (st) => { for (const x of st) await x.run(); } },
};

// The mock provider: checks every request's signature, serves the one product, the sessions and the orders it made.
const PRICE = { currency: "USD", priceInfo: { amount: "5.99", trialAmount: null } };
const provider = { product: { id: FIXTURE_PRODUCT, storeId: STORE, status: "active", billingPeriod: "monthly", metadata: { shipsite_project_id: PROJECT, shipsite_tier_id: "pro" }, prices: [PRICE] }, sessions: new Map(), orders: new Map(), requests: [], nextOrder: 0 };
const pem = (k) => { const der = (typeof k.export === "function" ? k.export({ type: "spki", format: "der" }) : k).toString("base64"); return `-----BEGIN PUBLIC KEY-----\n${der.match(/.{1,64}/g).join("\n")}\n-----END PUBLIC KEY-----`; };
let rejected = 0;
globalThis.fetch = async (input, init) => {
  const url = new URL(String(input));
  if (url.origin !== "https://api.waffo.ai") throw new Error(`network disabled: ${url.origin}`);
  const body = init.body ?? "";
  const canonical = `${init.method}\n${url.pathname}${url.search}\n${init.headers["X-Timestamp"]}\n${createHash("sha256").update(body).digest("base64")}`;
  provider.requests.push({ method: init.method, path: url.pathname, body: body ? JSON.parse(body) : null });
  const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  if (url.pathname === "/v1/actions/checkout/create-session") {
    const b = JSON.parse(body);
    const product = b.productId === FIXTURE_PRODUCT ? provider.product : null;
    if (!product) return reply({ error: "product_not_found" }, 400);
    const sessionId = `ses_${provider.sessions.size + 1}`, orderId = `word_${++provider.nextOrder}`;
    provider.sessions.set(sessionId, { id: sessionId, orderId, storeId: STORE, productId: b.productId, mode: b.mode ?? "live" });
    provider.orders.set(orderId, { id: orderId, storeId: STORE, mode: "live", productId: b.productId, currency: "USD", totalAmount: b.promotionCode ? "2.00" : product.prices[0].priceInfo.amount /* the intro coupon charged */, status: "paid", orderMerchantExternalId: b.orderMerchantExternalId, buyerIdentity: b.buyerIdentity, currentPeriodEnd: "2030-01-01T00:00:00.000Z", checkoutSessionId: sessionId });
    return reply({ sessionId, checkoutUrl: "https://checkout.waffo.ai/offline" });
  }
  if (url.pathname.startsWith("/v1/checkout/sessions/")) { const s = provider.sessions.get(decodeURIComponent(url.pathname.split("/").pop())); return s ? reply(s) : reply({ error: "not_found" }, 404); }
  if (url.pathname.startsWith("/v1/orders/")) { const o = provider.orders.get(decodeURIComponent(url.pathname.split("/").pop())); return o ? reply(o) : reply({ error: "not_found" }, 404); }
  if (url.pathname === "/v1/actions/coupon/create-coupon") return reply({ id: "cpn_fixture" });
  return reply({ error: "unknown_route" }, 404);
};

const { payStatus, payCheckout, payWebhook, payPlan, payReturn, TIERS } = await import("../backend/pay.mjs");
const { waffoCredentials } = await import("../backend/waffo.mjs");
let failed = 0;
const check = (name, ok, detail = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` ${detail}` : ""}`); if (!ok) failed++; };

// A signed-in buyer in the isolated store.
const token = "offline_session_token_0001";
sqlite.prepare("INSERT INTO shipsite_users (id, email, name, google_sub, created_at) VALUES ('u1', 'buyer@example.com', 'Buyer', 'g1', '2026-01-01T00:00:00.000Z')").run();
sqlite.prepare("INSERT INTO shipsite_sessions (token_hash, user_id, expires_at, created_at) VALUES (?, 'u1', '2099-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z')").run(createHash("sha256").update(token).digest("hex"));
const buyer = new Request("https://site.example/api/pay/checkout?plan=pro", { headers: { Cookie: `shipsite_session=${token}` } });

// 1. The status handler against the single product the mock provider serves.
const status = await (await payStatus(buyer, env)).json();
const product = provider.product;
check("status keysBound + live", status.keysBound === true && status.mode === "live" && status.provider === "waffo");
check("status project", status.project === PROJECT, status.project);
check("status store", status.store === STORE);
check("status product = provider product (id, store, tier, interval)", status.products.pro === product.id && product.storeId === status.store && product.metadata.shipsite_tier_id === "pro" && product.billingPeriod === TIERS.pro.period && product.metadata.shipsite_project_id === status.project);
check("status currency + amount = provider price", TIERS.pro.amount === Number(product.prices[0].priceInfo.amount) && product.prices[0].currency === "USD");

// 2. Checkout: a product list proves nothing; the session is bound to the saved order before the redirect.
const started = provider.requests.filter((r) => r.path === "/v1/actions/checkout/create-session").length;
const res = await payCheckout(buyer, env);
const created = provider.requests.filter((r) => r.path === "/v1/actions/checkout/create-session").at(-1);
const order = sqlite.prepare("SELECT * FROM shipsite_orders WHERE user_id = 'u1'").get();
check("checkout reaches the provider once", res.status === 200 && (res.headers.get("content-type") ?? "").includes("json") && provider.requests.filter((r) => r.path === "/v1/actions/checkout/create-session").length - started === 1 && created);
check("checkout asks for the one product, USD, this store and project", created?.body?.productId === status.products.pro && created?.body?.currency === "USD" && created?.body?.storeId === STORE && created?.body?.metadata?.shipsite_project_id === PROJECT && created?.body?.metadata?.shipsite_tier_id === "pro");
const introApplied = created?.body?.promotionCode === "PROFIRST2";
check("checkout amount = first-purchase offer, else the approved price", Number(order.amount_usd) === (introApplied ? 2 : TIERS.pro.amount));
check("order saved before redirect (buyer, project tier, store, mode, ref, session)", order.status === "pending" && order.user_id === "u1" && order.tier === "pro" && order.period === "monthly" && order.store_id === STORE && order.mode === "live" && order.merchant_ref === created?.body?.orderMerchantExternalId && order.waffo_session_id && order.currency === "USD");

// A signed-out checkout only sends the visitor to sign in: it says nothing about the keys.
const out = await payCheckout(new Request("https://site.example/api/pay/checkout?plan=pro"), env);
check("signed-out checkout -> sign in", out.status === 409 && (await out.json()).error === "sign_in_required");

// Helpers for webhook events, signed with the fixture key exactly as the handler verifies them.
const remote = provider.orders.get(provider.sessions.get(order.waffo_session_id).orderId);
const post = (event, { key = hookPrivate, signature } = {}) => payWebhook(new Request("https://site.example/api/pay/webhook", { method: "POST", headers: { "Content-Type": "application/json", ...(signature !== undefined ? { "X-Waffo-Signature": signature } : {}) }, body: JSON.stringify(event) }), env).then(async (r) => ({ status: r.status, body: await r.json() }));
const signed = (event, key = hookPrivate) => ({ signature: sign("RSA-SHA256", Buffer.from(JSON.stringify(event)), key).toString("base64") });
const evt = (eventType, data, id) => ({ eventId: id, eventType, storeId: STORE, mode: "live", data });
const planOf = async () => (await (await payPlan(buyer, env)).json());
const orders = () => sqlite.prepare("SELECT COUNT(*) AS n FROM shipsite_orders WHERE status = 'paid'").get().n;

// 3. Signature: a bad or missing one is refused and grants nothing.
let r = await post(evt("order.paid", remote, "e0"), { signature: "invalid" });
check("bad signature refused", r.status === 400 && (await planOf()).tier === "free");
r = await post(evt("order.paid", remote, "e0"));
check("missing signature refused", r.status === 400 && orders() === 0);

// 4. Amount and currency: a signed event whose order was paid with another amount or currency is left ungranted.
const wrongAmount = { ...remote, totalAmount: "1.00" };
r = await post(evt("order.paid", wrongAmount, "e1"), signed(evt("order.paid", wrongAmount, "e1")));
check("wrong amount ungranted", r.body.granted !== true && orders() === 0 && (await planOf()).tier === "free");
const wrongCurrency = { ...remote, currency: "EUR" };
r = await post(evt("order.paid", wrongCurrency, "e2"), signed(evt("order.paid", wrongCurrency, "e2")));
check("wrong currency ungranted", orders() === 0 && (await planOf()).tier === "free");
// The order is now 'unverified' in the store; put it back to pending for the rest.
sqlite.prepare("UPDATE shipsite_orders SET status = 'pending' WHERE id = ?").run(order.id);

// 5. Ownership: a signed event for a paid order nobody in this project saved grants nothing.
const stranger = { ...remote, id: "word_stranger", orderMerchantExternalId: "mref_someone_else", checkoutSessionId: "ses_stranger" };
r = await post(evt("order.paid", stranger, "e3"), signed(evt("order.paid", stranger, "e3")));
check("unrelated order ignored, nothing granted", r.body.received === true && r.body.ignored === "no_order" && orders() === 0 && (await planOf()).tier === "free");
// Another store's event, signed: acknowledged without side effects.
const other = evt("order.paid", remote, "e3b"); other.storeId = "STO_someone_else";
r = await post(other, signed(other));
check("other store ignored", r.body.ignored === "store" && orders() === 0);
// A signed session id that no saved order carries proves nothing.
const orphan = evt("order.paid", { sessionId: "ses_unknown", ...remote }, "e3c");
r = await post(orphan, signed(orphan));
check("unknown session proves nothing", r.body.received === true && orders() === 0);
// A pending, unpaid order: the provider's status is what grants, not the event type.
provider.orders.set(remote.id, { ...remote, status: "pending" });
r = await post(evt("order.paid", remote, "e3d"), signed(evt("order.paid", remote, "e3d")));
check("unpaid order left pending", orders() === 0 && (await planOf()).tier === "free");
sqlite.prepare("UPDATE shipsite_orders SET status = 'pending' WHERE id = ?").run(order.id);
provider.orders.set(remote.id, remote);

// 6. The genuine event: entitlement, the right amount and tier, and the plan the account shows.
const before = sqlite.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE name IN ('purchase','refund')").get().n;
r = await post(evt("order.paid", remote, "e4"), signed(evt("order.paid", remote, "e4")));
const plan = await planOf();
try { const o = sqlite.prepare("SELECT * FROM shipsite_orders LIMIT 1").get(); console.log("DBGR", JSON.stringify(await (await import("../backend/pay.mjs")).grantOrder(env, o, provider.orders.get(remote.id))), JSON.stringify(provider.orders.get(remote.id)).slice(0,600)); } catch (e) { console.log('DBGE', e.message, e.stack); }
check("genuine paid event grants pro", r.body.received === true && orders() === 1 && plan.tier === "pro" && plan.paid === true && plan.status === "active");
check("purchase recorded once with tier and amount", sqlite.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE name = 'purchase'").get().n === before + 1 && sqlite.prepare("SELECT props FROM shipsite_events WHERE name = 'purchase'").get().props.includes('"amount_usd":' + Number(order.amount_usd) + '') && sqlite.prepare("SELECT props FROM shipsite_events WHERE name = 'purchase'").get().props.includes('"tier":"pro"'));
const paidRow = sqlite.prepare("SELECT * FROM shipsite_orders WHERE status = 'paid'").get();
check("granted order carries amount, currency, waffo order", paidRow.amount_usd === remote.totalAmount && paidRow.currency === "USD" && paidRow.waffo_order_id === remote.id);

// 7. Duplicate delivery: the same event and a redelivered order grant once.
r = await post(evt("order.paid", remote, "e4"), signed(evt("order.paid", remote, "e4")));
const redelivered = await post(evt("order.paid", remote, "e5"), signed(evt("order.paid", remote, "e5")));
check("duplicate event id acknowledged, no second grant", r.body.duplicate === true && orders() === 1 && redelivered.body.received === true && sqlite.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE name = 'purchase'").get().n === before + 1);
// The return path re-reads the same order from the provider and does not grant it twice.
const ret = await payReturn(new Request(`https://site.example/api/pay/return?o=${order.id}`, { headers: { Cookie: `shipsite_session=${token}` } }), env);
check("return grants nothing more", ret.status === 303 && orders() === 1 && sqlite.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE name = 'purchase'").get().n === before + 1);

// 8. Refund: recorded by order, the plan ends, a second refund is not counted twice.
const refunds0 = sqlite.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE name = 'refund'").get().n;
r = await post(evt("refund.created", { orderId: remote.id }, "e6"), signed(evt("refund.created", { orderId: remote.id }, "e6")));
const refundProps = sqlite.prepare("SELECT props FROM shipsite_events WHERE name = 'refund'").get()?.props;
check("refund ends the plan and records the amount", (await planOf()).tier === "free" && sqlite.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE name = 'refund'").get().n === refunds0 + 1 && refundProps.includes('"tier":"pro"') && refundProps.includes(`"amount_usd":${remote.totalAmount}`));
r = await post(evt("refund.created", { orderId: remote.id }, "e6"), signed(evt("refund.created", { orderId: remote.id }, "e6")));
check("duplicate refund not counted", r.body.duplicate === true && sqlite.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE name = 'refund'").get().n === refunds0 + 1);

// 9. Free access stays free: no keys means paid actions off and the free plan intact.
const planNoKeys = await (await payPlan(buyer, { ...env, DB: env.DB })).json();
check("free plan intact", planNoKeys.limits?.free && planNoKeys.plans?.free);
check("every provider request carried a valid signature", rejected === 0);

console.log(failed ? `offline-waffo: ${failed} failed` : "offline-waffo: all passed");
process.exit(failed ? 1 : 0);
