// Waffo Pancake payments for Video Compressor: checkout, return grant, webhook,
// plan entitlements, cancel, credit pack.
// The provider keys and product ids come from the environment the Worker runs in
// ([env.preview] takes test payments, [env.production] charges live) — the Worker
// never picks them by which keys happen to be bound, and never starts checkout itself.
import { currentUser, json, redirect, nowIso, randomToken, rateLimited, cleanNext, sha256 } from "./shared.mjs";
import { recordWorkerEvent } from "./events.mjs";
import { WaffoPancake, verifyWebhook } from "@waffo/pancake-ts";

// The pricing contract (pricing.md) as amended by the owner's 2026-12-25 decision:
// Pro first month $2, renewal back to the scheduled price; Free / Pro / Studio tiers
// plus the Credit Pack the owner asked for. Bytes and file counts are per task.
export const PLANS = {
  free: { label: "Free", perFileBytes: 524288000, filesPerTask: 1 },
  pro: { label: "Pro", monthly: 9, yearly: 90, intro: 2, perFileBytes: 2147483648, filesPerTask: 10 },
  studio: { label: "Studio", monthly: 19, yearly: 190, perFileBytes: 5242880000, filesPerTask: 50 },
  "credit-pack": { label: "Credit Pack", price: 6, credits: 20, perFileBytes: 2147483648, filesPerTask: 10 },
};

const PRODUCT_VARS = [
  ["pro", "monthly", "WAFFO_PRODUCT_PRO_MONTHLY"],
  ["pro", "yearly", "WAFFO_PRODUCT_PRO_YEARLY"],
  ["studio", "monthly", "WAFFO_PRODUCT_STUDIO_MONTHLY"],
  ["studio", "yearly", "WAFFO_PRODUCT_STUDIO_YEARLY"],
  ["credit-pack", "onetime", "WAFFO_PRODUCT_CREDIT_PACK"],
];

const modeOf = (env) => (env.PAYMENT_MERCHANT_ID && env.PAYMENT_PRIVATE_KEY ? "live" : env.PAYMENT_TEST_MERCHANT_ID && env.PAYMENT_TEST_PRIVATE_KEY ? "test" : null);

const clientOf = (env) =>
  new WaffoPancake({
    merchantId: env.PAYMENT_MERCHANT_ID ?? env.PAYMENT_TEST_MERCHANT_ID,
    privateKey: env.PAYMENT_PRIVATE_KEY ?? env.PAYMENT_TEST_PRIVATE_KEY,
  });

const productsOf = (env) => {
  const out = {};
  for (const [tier, period, name] of PRODUCT_VARS) if (env[name]) out[`${tier}/${period}`] = env[name];
  return out;
};

const productFor = (env, tier, period) => {
  for (const [t, p, name] of PRODUCT_VARS) if (t === tier && p === period) return env[name] ?? null;
  return null;
};

const isBrowser = (request) => {
  const accept = request.headers.get("accept") ?? "";
  return accept.includes("text/html") || request.headers.get("sec-fetch-mode") === "navigate";
};

const backWith = (next, marker) => `${next}${next.includes("?") ? "&" : "?"}checkout=${marker}`;

const orderDigest = (orderId) => sha256(orderId).then((h) => h.slice(0, 16));

// ---- status: a read-only probe QA and the frontend use -------------------------------------

export async function payStatus(_request, env) {
  const mode = modeOf(env);
  return json({ keysBound: Boolean(mode), mode, project: env.SHIPSITE_PROJECT_ID ?? null, products: productsOf(env) });
}

// ---- checkout: create the provider session and leave for its hosted page -------------------

export async function payCheckout(request, env) {
  const url = new URL(request.url);
  const origin = url.origin;
  const browser = isBrowser(request);
  const back = cleanNext(url.searchParams.get("next"), "/pricing/");
  const mode = modeOf(env);
  if (!mode) {
    // Payments are not connected yet: back to the page, which shows its not-connected state.
    return browser ? redirect(origin + backWith(back, "unavailable"), 303) : json({ error: "not_connected" }, 503);
  }
  const user = await currentUser(request, env);
  if (!user) {
    // Guests sign in first; the same checkout continues after sign-in (never straight through).
    const carry = url.search + (url.search ? "&" : "?") + `next=${encodeURIComponent(back)}`;
    return browser ? redirect(`${origin}/api/auth/google/start?next=${encodeURIComponent(`/api/pay/checkout${carry}`)}`, 303) : json({ error: "sign_in_required" }, 409);
  }
  if (!env.DB) return browser ? redirect(origin + backWith(back, "error"), 303) : json({ error: "db_unavailable" }, 503);
  if (rateLimited(`chk:${user.id}`, 10)) return browser ? redirect(origin + backWith(back, "slow_down"), 303) : json({ error: "rate_limited" }, 429);

  // The yearly call to action names the tier's annual form (pro-annual, studio-annual); it buys the same tier, yearly.
  const tierParam = String(url.searchParams.get("plan") ?? "");
  const annual = tierParam.endsWith("-annual");
  const tier = annual ? tierParam.slice(0, -"-annual".length) : tierParam;
  if (!PLANS[tier] || tier === "free") return json({ error: "unknown_plan" }, 400);
  let period = String(url.searchParams.get("period") ?? "") || (tier === "credit-pack" ? "onetime" : "monthly");
  if (tier === "credit-pack") period = "onetime";
  if (annual) period = "yearly";
  if (!["monthly", "yearly", "onetime"].includes(period)) return json({ error: "unknown_period" }, 400);
  const productId = productFor(env, tier, period);
  if (!productId) {
    return browser ? redirect(origin + backWith(back, "unavailable"), 303) : json({ error: "price_missing" }, 503);
  }

  // The intro (Pro's $2 first month) is for a first-time customer only.
  const paidBefore = await env.DB.prepare("SELECT 1 AS one FROM shipsite_orders WHERE user_id = ? AND status IN ('paid','active') LIMIT 1").bind(user.id).first();
  const withTrial = tier === "pro" && !paidBefore ? true : tier === "pro" ? false : undefined;

  const amount = tier === "credit-pack" ? PLANS["credit-pack"].price : PLANS[tier][period];
  const orderId = `vord_${randomToken().slice(0, 20)}`;
  const at = nowIso();
  await env.DB.prepare(
    "INSERT INTO shipsite_orders (id, user_id, stripe_customer_id, stripe_subscription_id, tier, period, status, amount_usd, created_at, updated_at, provider, provider_ref) VALUES (?, ?, NULL, NULL, ?, ?, 'pending', ?, ?, ?, 'waffo', ?)"
  ).bind(orderId, user.id, tier, period, amount, at, at, orderId).run();

  // Short plain funnel parameters from the query, kept into the provider's metadata.
  const sfr = String(url.searchParams.get("sfr") ?? "").slice(0, 40) || null;
  const offer = String(url.searchParams.get("offer") ?? "").slice(0, 40) || null;
  const variant = String(url.searchParams.get("variant") ?? "").slice(0, 40) || null;
  const moment = String(url.searchParams.get("moment") ?? "").slice(0, 40) || null;
  const metadata = {
    shipsite_project_id: env.SHIPSITE_PROJECT_ID ?? "",
    shipsite_tier_id: tier,
    shipsite_period: period,
    shipsite_user_id: user.id,
  };
  if (sfr) metadata.shipsite_ref = sfr;
  if (offer) metadata.shipsite_offer = offer;
  if (variant) metadata.shipsite_variant = variant;
  if (moment) metadata.shipsite_moment = moment;

  try {
    const session = await clientOf(env).checkout.createSession({
      productId,
      currency: "USD",
      buyerEmail: user.email,
      successUrl: `${origin}/api/pay/return?order=${orderId}&next=${encodeURIComponent(back)}`,
      cancelUrl: `${origin}${back}${back.includes("?") ? "&" : "?"}checkout=cancel`,
      metadata,
      orderMerchantExternalId: orderId,
      ...(withTrial !== undefined ? { withTrial } : {}),
      expiresInSeconds: 3600,
    });
    const checkoutUrl = session?.checkoutUrl ?? session?.url;
    if (!checkoutUrl) throw new Error("no_checkout_url");
    await recordWorkerEvent(env, "checkout_started", { plan: tier, period, amount_usd: amount, order_id: await orderDigest(orderId), provider: "waffo", test: mode === "test" }, back);
    return browser ? redirect(checkoutUrl, 303) : json({ url: checkoutUrl, sessionId: session?.sessionId ?? null, order: orderId });
  } catch (error) {
    return browser ? redirect(origin + backWith(back, "error"), 303) : json({ error: "provider_error", detail: String(error?.message ?? error).slice(0, 200) }, 502);
  }
}

// ---- return: verify the payment server-side against the provider, then grant ---------------

const SETTLED = new Set(["succeeded"]);

async function findPayment(env, ref) {
  try {
    const res = await clientOf(env).graphql.query({
      query: `query Grant($ref: String!) { payments(filter: { orderMerchantExternalId: { eq: $ref } }) { id orderId status orderMerchantExternalId createdAt } }`,
      variables: { ref },
    });
    const rows = res?.data?.payments ?? res?.payments ?? [];
    return Array.isArray(rows) ? rows[0] ?? null : null;
  } catch (error) {
    console.log("pay_grant_lookup_failed", String(error?.message ?? error).slice(0, 200));
    return null;
  }
}

async function grant(env, row, pay, mode) {
  const at = nowIso();
  const digest = await orderDigest(row.id);
  const props = JSON.stringify({ plan: row.tier, period: row.period, amount_usd: row.amount_usd, order_id: digest, provider: "waffo", test: mode === "test" });
  // Idempotent grant, keyed on the provider payment: a second call changes nothing.
  const ins = await env.DB.prepare("INSERT OR IGNORE INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, 'internal_grant', NULL, ?, ?)").bind(`waf_${pay.id ?? row.provider_ref}`, props, at).run();
  if (!ins.meta?.changes) return false;
  if (row.tier === "credit-pack") {
    await env.DB.prepare(
      "INSERT INTO shipsite_credits (user_id, remaining, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET remaining = remaining + excluded.remaining, updated_at = excluded.updated_at"
    ).bind(row.user_id, PLANS["credit-pack"].credits, at).run();
  } else {
    const days = row.period === "yearly" ? 365 : 30;
    const end = new Date(Date.now() + days * 86400e3).toISOString();
    await env.DB.prepare(
      `INSERT INTO shipsite_subscriptions (user_id, provider, merchant_ref, waffo_order_id, tier, period, status, current_period_end, cancel_at_period_end, updated_at)
       VALUES (?, 'waffo', ?, ?, ?, ?, 'active', ?, 0, ?)
       ON CONFLICT(user_id) DO UPDATE SET merchant_ref = excluded.merchant_ref, waffo_order_id = excluded.waffo_order_id, tier = excluded.tier, period = excluded.period,
         status = 'active', current_period_end = excluded.current_period_end, cancel_at_period_end = 0, updated_at = excluded.updated_at`
    ).bind(row.user_id, row.id, pay.orderId ?? null, row.tier, row.period, end, at).run();
  }
  await env.DB.prepare("UPDATE shipsite_orders SET status = 'paid', stripe_subscription_id = ?, updated_at = ? WHERE id = ? AND status = 'pending'").bind(pay.orderId ?? null, at, row.id).run();
  await recordWorkerEvent(env, "checkout_completed", { plan: row.tier, period: row.period, amount_usd: row.amount_usd, test: mode === "test" }, null);
  await recordWorkerEvent(env, "purchase", JSON.parse(props), null);
  return true;
}

export async function payReturn(request, env) {
  const url = new URL(request.url);
  const origin = url.origin;
  const next = cleanNext(url.searchParams.get("next"), "/pricing/");
  const order = String(url.searchParams.get("order") ?? "");
  if (!env.DB) return redirect(origin + backWith(next, "error"), 303);
  if (rateLimited(`ret:${clientIp(request)}`, 30)) return redirect(origin + backWith(next, "slow_down"), 303);
  const row = order
    ? await env.DB.prepare("SELECT id, user_id, tier, period, amount_usd, status, provider_ref FROM shipsite_orders WHERE id = ? AND provider_ref = ? AND provider = 'waffo' LIMIT 1").bind(order, order).first()
    : null;
  if (!row) return redirect(origin + backWith(next, "unknown"), 303);
  if (row.status !== "pending") return redirect(origin + backWith(next, "already"), 303);
  const mode = modeOf(env);
  if (!mode) return redirect(origin + backWith(next, "unavailable"), 303);
  // A session id or a success URL alone proves nothing: retrieve the checkout's payment
  // server-side with the merchant credentials, then grant.
  const pay = await findPayment(env, row.provider_ref);
  if (!pay || !SETTLED.has(String(pay.status))) return redirect(origin + backWith(next, "unpaid"), 303);
  await grant(env, row, pay, mode);
  return redirect(origin + backWith(next, "success"), 303);
}

// ---- webhook: signed events, deduplicated, acknowledged without side effects ---------------

export async function payWebhook(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const raw = await request.text();
  const sig = request.headers.get("x-waffo-signature") ?? "";
  if (!sig) return json({ error: "missing_signature" }, 400);
  let ev = null;
  try {
    ev = verifyWebhook(raw, sig);
  } catch {
    return json({ error: "bad_signature" }, 400);
  }
  if (!ev || typeof ev !== "object" || !ev.eventType || !ev.eventId) return json({ error: "bad_event" }, 400);
  if (ev.storeId && env.WAFFO_STORE_ID && ev.storeId !== env.WAFFO_STORE_ID) return json({ ok: true, ignored: "other_store" }, 200);

  const dedupId = `whk_${ev.eventType}:${ev.eventId}`;
  const seen = await env.DB.prepare("SELECT 1 AS one FROM shipsite_events WHERE id = ? LIMIT 1").bind(dedupId).first();
  if (seen) return json({ ok: true, dedup: true }, 200);
  await env.DB.prepare("INSERT OR IGNORE INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, 'webhook_receipt', NULL, NULL, ?)").bind(dedupId, nowIso()).run();

  const data = ev.data ?? {};
  const at = nowIso();
  const resolveRef = async () => {
    if (data.orderMerchantExternalId) return String(data.orderMerchantExternalId);
    if (!data.orderId) return null;
    try {
      const res = await clientOf(env).graphql.query({ query: `query Ref($id: String!) { order(id: $id) { orderMerchantExternalId } }`, variables: { id: data.orderId } });
      const o = res?.data?.order ?? res?.order ?? null;
      return o?.orderMerchantExternalId ? String(o.orderMerchantExternalId) : null;
    } catch {
      return null;
    }
  };

  const ref = await resolveRef();
  const row = ref
    ? await env.DB.prepare("SELECT id, user_id, tier, period, amount_usd, status, provider_ref FROM shipsite_orders WHERE provider_ref = ? AND provider = 'waffo' ORDER BY created_at DESC LIMIT 1").bind(ref).first()
    : null;
  if (!row) return json({ ok: true, ignored: "unknown_order" }, 200); // an order not this project's checkout
  const mode = modeOf(env);
  if (!mode) return json({ ok: true, ignored: "not_connected" }, 200);

  switch (ev.eventType) {
    case "checkout.completed":
    case "order.completed":
    case "subscription.activated": {
      if (row.status === "pending") {
        const pay = await findPayment(env, row.provider_ref);
        if (pay && SETTLED.has(String(pay.status))) await grant(env, row, pay, mode);
      }
      break;
    }
    case "subscription.renewed":
    case "subscription.recovered": {
      const sub = await env.DB.prepare("SELECT current_period_end, period FROM shipsite_subscriptions WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1").bind(row.user_id).first();
      const base = sub?.current_period_end && new Date(sub.current_period_end).getTime() > Date.now() ? new Date(sub.current_period_end).getTime() : Date.now();
      const end = new Date(base + (sub?.period === "yearly" ? 365 : 30) * 86400e3).toISOString();
      await env.DB.prepare("UPDATE shipsite_subscriptions SET status = 'active', current_period_end = ?, updated_at = ? WHERE user_id = ?").bind(end, at, row.user_id).run();
      break;
    }
    case "subscription.canceling": {
      await env.DB.prepare("UPDATE shipsite_subscriptions SET cancel_at_period_end = 1, updated_at = ? WHERE user_id = ?").bind(at, row.user_id).run();
      break;
    }
    case "subscription.uncanceled": {
      await env.DB.prepare("UPDATE shipsite_subscriptions SET cancel_at_period_end = 0, status = 'active', updated_at = ? WHERE user_id = ?").bind(at, row.user_id).run();
      break;
    }
    case "subscription.canceled": {
      await env.DB.prepare("UPDATE shipsite_subscriptions SET status = 'canceled', updated_at = ? WHERE user_id = ?").bind(at, row.user_id).run();
      break;
    }
    case "refund.succeeded": {
      const amountUsd = Number(data.amount ?? row.amount_usd ?? 0);
      await env.DB.prepare("UPDATE shipsite_orders SET status = 'refunded', updated_at = ? WHERE id = ?").bind(at, row.id).run();
      if (row.tier === "credit-pack") {
        await env.DB.prepare("UPDATE shipsite_credits SET remaining = MAX(0, remaining - ?), updated_at = ? WHERE user_id = ?").bind(PLANS["credit-pack"].credits, at, row.user_id).run();
      }
      await recordWorkerEvent(env, "refund", { plan: row.tier, amount_usd: amountUsd, provider: "waffo", order_id: await orderDigest(row.id), test: mode === "test" }, null);
      break;
    }
    default:
      break; // plan changes and past-due notices need no action until the plan uses them
  }
  return json({ ok: true }, 200);
}

// ---- plan: what the signed-in visitor's account allows right now ---------------------------

export async function payPlan(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const user = await currentUser(request, env);
  if (!user) return json({ signed_in: false, tier: "free", limits: PLANS.free });
  const sub = await env.DB.prepare("SELECT tier, period, status, current_period_end, cancel_at_period_end, updated_at FROM shipsite_subscriptions WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1").bind(user.id).first();
  const credits = await env.DB.prepare("SELECT remaining FROM shipsite_credits WHERE user_id = ?").bind(user.id).first();
  const paidBefore = await env.DB.prepare("SELECT 1 AS one FROM shipsite_orders WHERE user_id = ? AND status IN ('paid','active') LIMIT 1").bind(user.id).first();
  let tier = "free";
  let status = null;
  let currentPeriodEnd = null;
  let cancelAtPeriodEnd = false;
  if (sub && (sub.status === "active" || sub.status === "canceling" || sub.status === "past_due")) {
    const lapsed = sub.current_period_end ? new Date(sub.current_period_end).getTime() < Date.now() : false;
    if (!(sub.status === "canceling" && lapsed)) {
      tier = sub.tier;
      status = sub.status;
      currentPeriodEnd = sub.current_period_end;
      cancelAtPeriodEnd = Boolean(sub.cancel_at_period_end);
    }
  } else if (credits && credits.remaining > 0) {
    tier = "credit-pack";
    status = "active";
  }
  return json({
    signed_in: true,
    email: user.email,
    name: user.name ?? null,
    tier,
    status,
    current_period_end: currentPeriodEnd,
    cancel_at_period_end: cancelAtPeriodEnd,
    credits_left: credits?.remaining ?? 0,
    intro_eligible: tier !== "pro" ? undefined : !paidBefore,
    limits: PLANS[tier],
    plans: PLANS,
  });
}

// ---- cancel: the visitor's own cancel path -------------------------------------------------

export async function payPortal(request, env) {
  const url = new URL(request.url);
  const user = await currentUser(request, env);
  if (!user) return redirect(`${url.origin}/api/auth/google/start?next=${encodeURIComponent("/pricing/")}`, 303);
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const sub = await env.DB.prepare("SELECT tier, status, current_period_end, cancel_at_period_end, waffo_order_id FROM shipsite_subscriptions WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1").bind(user.id).first();
  if (!sub || (sub.status !== "active" && sub.status !== "canceling")) return json({ error: "no_active_subscription" }, 404);
  if (sub.status === "canceling" || sub.cancel_at_period_end) return json({ status: "canceling", tier: sub.tier, current_period_end: sub.current_period_end });
  const confirm = String(url.searchParams.get("confirm") ?? "");
  if (confirm !== "cancel") return json({ tier: sub.tier, status: sub.status, current_period_end: sub.current_period_end, cancel_at_period_end: false, confirm: "confirm=cancel cancels renewal" });
  const mode = modeOf(env);
  if (!mode) return json({ error: "not_connected" }, 503);
  if (!sub.waffo_order_id) return json({ error: "missing_order" }, 409);
  try {
    const token = await clientOf(env).auth.issueSessionToken({ storeId: env.WAFFO_STORE_ID, buyerIdentity: { email: user.email } });
    const customer = clientOf(env).customer(token.token);
    const res = await customer.cancelSubscription({ orderId: sub.waffo_order_id });
    await env.DB.prepare("UPDATE shipsite_subscriptions SET cancel_at_period_end = 1, status = 'canceling', updated_at = ? WHERE user_id = ?").bind(nowIso(), user.id).run();
    return json({ status: res?.status ?? "canceling", tier: sub.tier, current_period_end: sub.current_period_end });
  } catch (error) {
    return json({ error: "provider_error", detail: String(error?.message ?? error).slice(0, 200) }, 502);
  }
}

// ---- credits: one credit runs one paid-feature compression task ----------------------------

export async function payCreditUse(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const user = await currentUser(request, env);
  if (!user) return json({ error: "sign_in_required" }, 401);
  if (rateLimited(`crd:${user.id}`, 60)) return json({ error: "rate_limited" }, 429);
  const row = await env.DB.prepare("SELECT remaining FROM shipsite_credits WHERE user_id = ?").bind(user.id).first();
  if (!row || row.remaining <= 0) return json({ error: "no_credits", remaining: 0 }, 402);
  const res = await env.DB.prepare("UPDATE shipsite_credits SET remaining = remaining - 1, updated_at = ? WHERE user_id = ? AND remaining > 0").bind(nowIso(), user.id).run();
  if (!res.meta?.changes) return json({ error: "no_credits", remaining: 0 }, 402);
  return json({ ok: true, remaining: row.remaining - 1 });
}
