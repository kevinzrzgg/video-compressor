// Waffo subscriptions: checkout, return, webhook, plan, billing portal (owner-accounts.md).
import { currentUser, json, nowIso, randomToken, rateLimited, redirect } from "./shared.mjs";
import { recordWorkerEvent } from "./events.mjs";
import { waffo, waffoCredentials, verifyWaffoWebhook, storeId, getCheckoutSession, getOrder } from "./waffo.mjs";

const LIMITS = { free: { max_bytes: 4294967296, max_files: 10, attempts: 1 }, pro: { max_bytes: 4294967296, max_files: 10, attempts: 3 }, studio: { max_bytes: 4294967296, max_files: 50, attempts: 3 } };
// The paid tiers the pages sell: id -> tier, period, approved USD price (pricing.md; never changed here).
export const TIERS = {
  pro: { tier: "pro", period: "monthly", amount: 5.99, var: "WAFFO_PRODUCT_PRO_MONTHLY" },
  "pro-annual": { tier: "pro", period: "yearly", amount: 48, var: "WAFFO_PRODUCT_PRO_YEARLY" },
  studio: { tier: "studio", period: "monthly", amount: 12.99, var: "WAFFO_PRODUCT_STUDIO_MONTHLY" },
  "studio-annual": { tier: "studio", period: "yearly", amount: 120, var: "WAFFO_PRODUCT_STUDIO_YEARLY" },
};
const INTRO = { plan: "pro", firstAmount: 2, off: 3.99, code: "PROFIRST2" };
const notConnected = () => json({ error: "payment_not_connected" }, 503);
const productsOf = (env) => Object.fromEntries(Object.entries(TIERS).map(([id, t]) => [id, String(env[t.var] ?? "").trim()]));
const projectOf = (env) => String(env.SHIPSITE_PROJECT_ID ?? "").trim();

// Called as payStatus(request, env) from index.mjs: the Worker's whole env, passed on unchanged.
export function payStatus(request, env) {
  const { mode, merchantId, privateKey } = waffoCredentials(env);
  const products = productsOf(env);
  return json({ ready: true, keysBound: Boolean(merchantId && privateKey), mode, provider: "waffo", project: projectOf(env), store: storeId(env), products });
}

// The origin checkout returns to: the address the buyer is on (the site's own origin, never a placeholder host).
function returnOrigin(request, env) {
  const here = new URL(request.url);
  const site = env.NEXT_PUBLIC_SITE_URL ? new URL(env.NEXT_PUBLIC_SITE_URL) : null;
  if (env.SHIPSITE_ENVIRONMENT === "production" && site && !site.hostname.endsWith("shipsite-preview.dev") && site.hostname !== "shipsite.ai") return site.origin;
  return here.origin;
}

const paidBefore = (env, userId) => env.DB.prepare("SELECT id FROM shipsite_orders WHERE user_id = ? AND status IN ('paid','canceled') LIMIT 1").bind(userId).first();

// The entry offer (Pro monthly, first month $2): a first-period coupon Waffo applies at checkout, for a buyer's first purchase only.
async function introPromotion(env) {
  const store = storeId(env);
  if (!store) return null;
  const saved = await env.DB.prepare("SELECT value FROM shipsite_waffo_config WHERE key = ?").bind(`intro_promo:${waffoCredentials(env).mode}`).first();
  if (saved?.value) return saved.value;
  const coupon = await waffo(env, "POST", "/v1/actions/coupon/create-coupon", { storeId: store, name: "First month $2", code: INTRO.code, discount: { type: "fixed", value: INTRO.off, currency: "USD" }, duration: "once", durationInPeriods: 1, productIds: [String(env.WAFFO_PRODUCT_PRO_MONTHLY ?? "")] });
  if (!coupon.body?.id && !coupon.body?.success) return null;
  const couponId = coupon.body.id ?? coupon.body.data?.id;
  if (!couponId) return null;
  // The checkout takes the coupon's code, never its id.
  await env.DB.prepare("INSERT OR REPLACE INTO shipsite_waffo_config (key, value) VALUES (?, ?)").bind(`intro_promo:${waffoCredentials(env).mode}`, INTRO.code).run();
  return INTRO.code;
}

export async function payCheckout(request, env) {
  const url = new URL(request.url);
  const plan = url.searchParams.get("plan") ?? "";
  const spec = TIERS[plan];
  // A browser following a checkout link meets the sign-in step first (the account the purchase belongs to), before any price or product lookup.
  const user = await currentUser(request, env);
  const wantsHtml = String(request.headers.get("Accept") ?? "").includes("text/html");
  const back = `/api/pay/checkout?plan=${encodeURIComponent(plan)}`;
  if (!user) {
    if (wantsHtml) return redirect(`/api/auth/google/start?next=${encodeURIComponent(back)}`, 302);
    return json({ error: "sign_in_required", sign_in_url: `/api/auth/google/start?next=${encodeURIComponent(back)}` }, 409);
  }
  if (!spec) return json({ error: "unknown_plan" }, 400);
  const { mode, merchantId, privateKey } = waffoCredentials(env);
  if (!merchantId || !privateKey) return notConnected();
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const productId = productsOf(env)[plan];
  const store = storeId(env);
  if (!productId || !store) return json({ error: "price_missing" }, 503);
  if (rateLimited(`co:${user.id}`, 10)) return json({ error: "rate_limited" }, 429);
  const intro = plan === INTRO.plan && !(await paidBefore(env, user.id));
  let promotionCode = null;
  if (intro) promotionCode = await introPromotion(env);
  const approved = intro && promotionCode ? INTRO.firstAmount : spec.amount;
  // The opaque order the return and the webhook are checked against: buyer, project, store, mode, tier, period, approved amount, currency.
  const orderId = `ord_${randomToken(16)}`;
  const merchantRef = `mref_${randomToken(24)}`;
  const origin = returnOrigin(request, env);
  await env.DB.prepare("INSERT INTO shipsite_orders (id, user_id, tier, period, status, amount_usd, provider, store_id, mode, merchant_ref, currency, session_key, created_at, updated_at) VALUES (?, ?, ?, ?, 'pending', ?, 'waffo', ?, ?, ?, 'USD', ?, ?, ?)").bind(orderId, user.id, spec.tier, spec.period, approved, store, mode, merchantRef, user.id, nowIso(), nowIso()).run();
  const session = await waffo(env, "POST", "/v1/actions/checkout/create-session", {
    buyerIdentity: user.email,
    storeId: store,
    productId,
    currency: "USD",
    successUrl: `${origin}/api/pay/return?o=${orderId}`,
    orderMerchantExternalId: merchantRef,
    ...(promotionCode ? { promotionCode } : {}),
    metadata: { shipsite_project_id: projectOf(env), shipsite_tier_id: plan, shipsite_order_id: orderId },
  });
  const sessionId = session.body?.sessionId ?? session.body?.data?.sessionId;
  const checkoutUrl = session.body?.checkoutUrl ?? session.body?.data?.checkoutUrl ?? session.body?.url;
  if (!sessionId || !checkoutUrl) {
    await env.DB.prepare("UPDATE shipsite_orders SET status = 'failed', updated_at = ? WHERE id = ?").bind(nowIso(), orderId).run();
    if (wantsHtml) return redirect(`/pricing/?checkout=failed`, 303);
    return json({ error: "payment_error", detail: session.body?.error ?? session.body?.message ?? "checkout_unavailable" }, 502);
  }
  // The returned session is bound to the saved order before the buyer leaves.
  await env.DB.prepare("UPDATE shipsite_orders SET waffo_session_id = ?, updated_at = ? WHERE id = ?").bind(sessionId, nowIso(), orderId).run();
  // A browser following a checkout link leaves for Waffo at once; a script gets the URL.
  if (wantsHtml) return redirect(checkoutUrl, 303);
  return json({ url: checkoutUrl });
}

// The remote facts of an order, read server-side with this environment's key: settled status, store, product, amount, currency, session and reference.
async function remoteOrder(env, order, eventOrderId = null) {
  // waffo() answers { status, body }: a failed or missing read is no fact at all.
  const record = (res) => (res && res.status >= 200 && res.status < 300 ? (res.body?.data ?? res.body) : null);
  if (!order.waffo_order_id) {
    const session = order.waffo_session_id ? record(await getCheckoutSession(env, order.waffo_session_id)) : null;
    const sessionId = session?.orderId ?? session?.order?.id ?? (eventOrderId ? String(eventOrderId) : null);
    if (!sessionId) return null;
    await env.DB.prepare("UPDATE shipsite_orders SET waffo_order_id = ?, updated_at = ? WHERE id = ?").bind(String(sessionId), nowIso(), order.id).run();
  }
  return record(await getOrder(env, String(order.waffo_order_id)));
}

// One grant for the signed webhook and the return: keyed by store, mode and Waffo order, only when every binding matches.
export async function grantOrder(env, order, remote) {
  const { mode } = waffoCredentials(env);
  const spec = TIERS[`${order.tier}${order.period === "yearly" ? "-annual" : ""}`];
  const mismatches = [];
  const remoteStore = remote?.storeId ?? remote?.store?.id ?? null;
  const remoteMode = remote?.mode ?? null;
  const remoteRef = remote?.orderMerchantExternalId ?? remote?.merchantExternalId ?? null;
  const remoteSession = remote?.checkoutSessionId ?? remote?.sessionId ?? null;
  const productId = remote?.productId ?? remote?.product?.id ?? null;
  const amount = Number(remote?.totalAmount ?? remote?.amount ?? remote?.price ?? NaN);
  const currency = String(remote?.currency ?? "").toUpperCase();
  const status = String(remote?.status ?? "").toLowerCase();
  // A signed event that describes the order differently from what Waffo returns server-side is a conflict, never a grant.
  const claim = remote?.__claim ?? null;
  if (claim) {
    if (claim.totalAmount != null && Math.abs(Number(claim.totalAmount) - amount) >= 0.005) mismatches.push("event_amount");
    if (claim.currency && String(claim.currency).toUpperCase() !== currency) mismatches.push("event_currency");
    if (claim.orderMerchantExternalId && claim.orderMerchantExternalId !== remoteRef) mismatches.push("event_merchant_ref");
  }
  if (remoteStore !== order.store_id) mismatches.push("store");
  if (remoteMode && remoteMode !== order.mode) mismatches.push("mode");
  if (remoteRef !== order.merchant_ref) mismatches.push("merchant_ref");
  if (order.waffo_session_id && remoteSession && remoteSession !== order.waffo_session_id) mismatches.push("session");
  if (!spec || productId !== productsOf(env)[`${order.tier}${order.period === "yearly" ? "-annual" : ""}`]) mismatches.push("product");
  if (currency !== "USD" && currency !== "") mismatches.push("currency");
  if (!(Math.abs(amount - Number(order.amount_usd)) < 0.005)) mismatches.push("amount");
  const settled = ["paid", "completed", "active", "succeeded"].includes(status);
  if (!settled) mismatches.push(`status:${status || "unknown"}`);
  if (mismatches.length) {
    await env.DB.prepare("UPDATE shipsite_orders SET status = 'unverified', updated_at = ? WHERE id = ? AND status = 'pending'").bind(nowIso(), order.id).run();
    return { granted: false, mismatches };
  }
  const waffoOrderId = String(remote.id ?? order.waffo_order_id);
  const customer = String(remote.buyerIdentity ?? remote.customerId ?? remote.buyerEmail ?? order.user_id);
  const periodEnd = remote.currentPeriodEnd ?? remote.currentPeriodEndAt ?? null;
  const dedupeKey = `${order.store_id}:${order.mode}:${waffoOrderId}`;
  const already = await env.DB.prepare("SELECT id FROM shipsite_pay_events WHERE id = ?").bind(`waffo:${dedupeKey}`).first();
  await env.DB.prepare("INSERT OR IGNORE INTO shipsite_pay_events (id, created_at) VALUES (?, ?)").bind(`waffo:${dedupeKey}`, nowIso()).run();
  // The buyer identity is saved on the order: the plan lookup, cancel and the customer portal all read it there.
  await env.DB.prepare("UPDATE shipsite_orders SET status = 'paid', waffo_order_id = ?, stripe_customer_id = COALESCE(stripe_customer_id, ?), updated_at = ? WHERE id = ?").bind(waffoOrderId, customer, nowIso(), order.id).run();
  await env.DB.prepare("INSERT INTO shipsite_plan (stripe_customer_id, tier, status, current_period_end, cancel_at_period_end, updated_at) VALUES (?, ?, 'active', ?, 0, ?) ON CONFLICT(stripe_customer_id) DO UPDATE SET tier = excluded.tier, status = 'active', current_period_end = excluded.current_period_end, updated_at = excluded.updated_at").bind(customer, order.tier, periodEnd ? new Date(periodEnd).toISOString() : null, nowIso()).run();
  if (!already) {
    await recordWorkerEvent(env, "purchase", { tier: order.tier, period: order.period, amount_usd: amount });
    await recordWorkerEvent(env, "first_paid_use", { tier: order.tier, plan_id: order.tier });
  }
  return { granted: true };
}

export async function payReturn(request, env) {
  const url = new URL(request.url);
  const id = url.searchParams.get("o") ?? "";
  if (!env.DB || !/^ord_[A-Za-z0-9_-]+$/.test(id)) return redirect("/pricing/?checkout=return", 303);
  const user = await currentUser(request, env);
  if (!user) return redirect(`/api/auth/google/start?next=${encodeURIComponent(`/api/pay/return?o=${id}`)}`, 302);
  const order = await env.DB.prepare("SELECT * FROM shipsite_orders WHERE id = ? AND user_id = ?").bind(id, user.id).first();
  if (order && order.status === "pending") {
    const remote = await remoteOrder(env, order);
    if (remote) await grantOrder(env, order, remote);
  }
  const fresh = await env.DB.prepare("SELECT status FROM shipsite_orders WHERE id = ?").bind(id).first();
  return redirect(`/pricing/?checkout=${fresh?.status === "paid" ? "success" : "pending"}`, 303);
}

// One bounded refresh of the buyer's plan from Waffo itself, for a pending order that was paid while no webhook reached us.
export async function payRefresh(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const user = await currentUser(request, env);
  if (!user) return json({ error: "sign_in_required" }, 401);
  if (!waffoCredentials(env).privateKey) return notConnected();
  const pending = await env.DB.prepare("SELECT * FROM shipsite_orders WHERE user_id = ? AND status = 'pending' AND provider = 'waffo' ORDER BY created_at DESC LIMIT 1").bind(user.id).first();
  if (pending) {
    const remote = await remoteOrder(env, pending);
    if (remote) await grantOrder(env, pending, remote);
  }
  return payPlan(request, env);
}

export async function payWebhook(request, env) {
  const { mode, privateKey } = waffoCredentials(env);
  if (!privateKey) return notConnected();
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const raw = await request.text();
  let event;
  try {
    event = verifyWaffoWebhook(raw, request.headers.get("X-Waffo-Signature"), mode);
  } catch {
    return json({ error: "invalid_signature" }, 400);
  }
  if (typeof event === "string") { try { event = JSON.parse(event); } catch { return json({ error: "invalid_signature" }, 400); } }
  const type = String(event?.eventType ?? "");
  if (!type) return json({ error: "invalid_event" }, 400);
  const data = event.data ?? {};
  const dedupeId = `waffoevt:${event.eventId ?? event.id}:${type}`;
  const seen = await env.DB.prepare("SELECT id FROM shipsite_pay_events WHERE id = ?").bind(dedupeId).first();
  if (seen) return json({ received: true, duplicate: true });
  await env.DB.prepare("INSERT OR IGNORE INTO shipsite_pay_events (id, created_at) VALUES (?, ?)").bind(dedupeId, nowIso()).run();
  if (event.storeId && event.storeId !== storeId(env)) return json({ received: true, ignored: "store" });
  if (event.mode && event.mode !== mode) return json({ received: true, ignored: "mode" });
  const waffoOrderId = data.orderId ?? data.order?.id ?? data.subscription?.orderId ?? (data.id && String(data.id).startsWith("ord_") ? data.id : null);
  const ref = data.orderMerchantExternalId ?? data.order?.orderMerchantExternalId ?? null;
  // The order is found by its id or the merchant reference saved before checkout, never by the last pending row.
  const byId = waffoOrderId
    ? await env.DB.prepare("SELECT * FROM shipsite_orders WHERE provider = 'waffo' AND waffo_order_id = ?").bind(String(waffoOrderId)).first()
    : null;
  // An event for an order not yet joined to its row: the merchant reference saved before checkout still identifies it.
  const order = byId ?? (ref ? await env.DB.prepare("SELECT * FROM shipsite_orders WHERE provider = 'waffo' AND merchant_ref = ?").bind(String(ref)).first() : null);
  const sessionId = data.sessionId ?? data.checkoutSessionId ?? null;
  if (!order && sessionId) {
    // The signed session alone proves nothing: the order it belongs to must already carry this exact session.
    const bySession = await env.DB.prepare("SELECT * FROM shipsite_orders WHERE provider = 'waffo' AND waffo_session_id = ?").bind(String(sessionId)).first();
    if (!bySession) return json({ received: true, ignored: "no_order" });
    const remote = await remoteOrder(env, bySession, waffoOrderId);
    if (remote && type !== "checkout.session.expired") await grantOrder(env, bySession, remote, waffoOrderId);
    return json({ received: true });
  }
  if (!order) return json({ received: true, ignored: "no_order" });
  if (/refund|chargeback|cancel/.test(type)) {
    await env.DB.prepare("UPDATE shipsite_orders SET status = 'refunded', updated_at = ? WHERE id = ?").bind(nowIso(), order.id).run();
    const paid = await env.DB.prepare("SELECT stripe_customer_id FROM shipsite_orders WHERE user_id = ? AND id = ?").bind(order.user_id, order.id).first();
    if (paid?.stripe_customer_id) await env.DB.prepare("UPDATE shipsite_plan SET status = 'canceled', updated_at = ? WHERE stripe_customer_id = ?").bind(nowIso(), paid.stripe_customer_id).run();
    await recordWorkerEvent(env, "refund", { tier: order.tier, amount_usd: order.amount_usd });
    return json({ received: true });
  }
  // A purchase, renewal or status event: the order is re-read from Waffo and granted only when it settles with every binding intact.
  let remote = await remoteOrder(env, order, waffoOrderId);
  // The provider's own order decides; the event's own figures are only compared against it.
  if (remote && (data.totalAmount != null || data.currency || data.orderMerchantExternalId)) {
    remote = { ...remote, __claim: { totalAmount: data.totalAmount, currency: data.currency, orderMerchantExternalId: data.orderMerchantExternalId } };
  }
  if (remote) await grantOrder(env, order, remote, waffoOrderId);
  return json({ received: true });
}

export async function payPlan(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const user = await currentUser(request, env);
  const row = user ? await env.DB.prepare("SELECT tier, status, current_period_end, cancel_at_period_end FROM shipsite_plan WHERE stripe_customer_id IN (SELECT stripe_customer_id FROM shipsite_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 1)").bind(user.id).first() : null;
  const tier = row && row.status === "active" && row.tier in LIMITS ? row.tier : "free";
  const used = user ? Number((await env.DB.prepare("SELECT COUNT(*) AS n FROM shipsite_events WHERE id LIKE ?").bind(`use:${user.id}:%`).first())?.n ?? 0) : 0;
  return json({ paid: tier !== "free", signed_in: Boolean(user), tier, plan: tier, status: row?.status ?? "none", current_period_end: row?.current_period_end ?? null, cancel_at_period_end: Boolean(row?.cancel_at_period_end), limits: LIMITS[tier], used, plans: { free: LIMITS.free, pro: LIMITS.pro, "pro-annual": LIMITS.pro, studio: LIMITS.studio, "studio-annual": LIMITS.studio } });
}

export async function payPortal(request, env) {
  if (!waffoCredentials(env).privateKey) {
    // A person following the page's link is sent back to the plans; only a script gets the raw error.
    if (String(request.headers.get("Accept") ?? "").includes("text/html")) return redirect("/pricing/", 302);
    return notConnected();
  }
  const user = await currentUser(request, env);
  // A browser that follows the page's billing-portal link signs in first and comes back here; a script gets JSON.
  const browser = String(request.headers.get("Accept") ?? "").includes("text/html");
  if (!user) {
    if (browser) return Response.redirect(`${returnOrigin(request, env)}/api/auth/google/start?returnTo=${encodeURIComponent("/api/pay/portal")}`, 302);
    return json({ error: "sign_in_required", sign_in_url: `/api/auth/google/start?returnTo=${encodeURIComponent("/api/pay/portal")}` }, 401);
  }
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const order = await env.DB.prepare("SELECT * FROM shipsite_orders WHERE user_id = ? AND provider = 'waffo' AND status = 'paid' ORDER BY created_at DESC LIMIT 1").bind(user.id).first();
  if (!order) {
    // Signed in with no paid plan: the browser is sent back to the plans instead of a raw error.
    if (browser) return Response.redirect(`${returnOrigin(request, env)}/pricing/`, 302);
    return json({ error: "no_subscription", pricing_url: "/pricing/" }, 404);
  }
  const link = await waffo(env, "POST", "/v1/actions/customer-portal/create-link", { storeId: order.store_id, buyerIdentity: order.stripe_customer_id ?? user.email, redirectUrl: `${returnOrigin(request, env)}/account/` });
  const portalUrl = link.body?.url ?? link.body?.data?.url ?? null;
  if (!portalUrl) return json({ error: "payment_error", detail: link.body?.error ?? link.body?.message ?? "portal_unavailable" }, 502);
  return json({ url: portalUrl });
}
