// Stripe subscriptions: checkout, return, webhook, plan, billing portal.
import { currentUser, json, nowIso, randomToken, rateLimited, redirect } from "./shared.mjs";
import { recordWorkerEvent } from "./events.mjs";

const LIMITS = { free: { max_bytes: 4294967296, max_files: 10, attempts: 1 }, pro: { max_bytes: 4294967296, max_files: 10, attempts: 3 }, studio: { max_bytes: 4294967296, max_files: 50, attempts: 3 } };
const notConnected = () => json({ error: "payment_not_connected" }, 503);
const key = (env) => env.PAYMENT_SECRET_KEY || env.PAYMENT_TEST_SECRET_KEY || "";
const mode = (env) => (env.PAYMENT_SECRET_KEY ? "live" : env.PAYMENT_TEST_SECRET_KEY ? "test" : null);
const price = (env, tier, period) => String(env[`STRIPE_PRICE_${tier}_${period}`] ?? "").trim();

async function stripe(env, path, params) {
  const response = await fetch(`https://api.stripe.com/v1/${path}`, { method: "POST", headers: { Authorization: `Bearer ${key(env)}`, "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params) });
  return { status: response.status, body: await response.json().catch(() => ({})) };
}

// The entry offer: Pro monthly first month at $2, $5.99 - $2 = $3.99 off, one billing period, first purchase only.
async function introCoupon(env) {
  if (!env.STRIPE_INTRO_COUPON) {
    const coupon = await stripe(env, "coupons", { duration: "repeating", duration_in_months: "1", amount_off: "399", currency: "usd", name: "First month $2", "metadata[shipsite_project_id]": env.SHIPSITE_PROJECT_ID ?? "" });
    if (!coupon.body.id) return null;
    const promo = await stripe(env, "promotion_codes", { coupon: coupon.body.id, max_redemptions: "1", "restrictions[first_time_transaction]": "true" });
    return promo.body.code ?? null;
  }
  return env.STRIPE_INTRO_COUPON;
}

export async function payCheckout(request, env) {
  const url = new URL(request.url);
  // Tolerate the legacy "-annual" plan suffix: /api/pay/checkout?plan=pro-annual
  // means the yearly period of the "pro" tier, not a plan of its own.
  const rawPlan = url.searchParams.get("plan");
  const annual = !!rawPlan && rawPlan.endsWith("-annual");
  const tier = annual ? rawPlan.slice(0, -7) : rawPlan;
  const period = annual || url.searchParams.get("period") === "yearly" ? "yearly" : "monthly";
  if (!mode(env)) return notConnected();
  if (!(tier in LIMITS) || tier === "free") return json({ error: "unknown_plan" }, 400);
  if (!price(env, tier, period)) return json({ error: "price_missing" }, 503);
  const user = await currentUser(request, env);
  const wantsHtml = String(request.headers.get("Accept") ?? "").includes("text/html");
  const retry = `/api/pay/checkout?plan=${tier}&period=${period}${url.searchParams.get("intro") ? `&intro=${encodeURIComponent(url.searchParams.get("intro"))}` : ""}`;
  if (!user) {
    // A browser following a checkout link meets the sign-in step first (the account the purchase belongs to).
    if (wantsHtml) return redirect(`/api/auth/google/start?next=${encodeURIComponent(retry)}`, 302);
    return json({ error: "sign_in_required", sign_in_url: `/api/auth/google/start?next=${encodeURIComponent(retry)}` }, 409);
  }
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  if (rateLimited(`co:${user.id}`, 10)) return json({ error: "rate_limited" }, 429);
  const customer = await stripe(env, "customers", { email: user.email, name: user.name ?? "", "metadata[shipsite_project_id]": env.SHIPSITE_PROJECT_ID ?? "" });
  if (!customer.body.id) return json({ error: "stripe_error" }, 502);
  const params = {
    mode: "subscription",
    customer: customer.body.id,
    "line_items[0][price]": price(env, tier, period),
    "line_items[0][quantity]": "1",
    "subscription_data[metadata][shipsite_project_id]": env.SHIPSITE_PROJECT_ID ?? "",
    "subscription_data[metadata][shipsite_tier_id]": tier,
    "subscription_data[metadata][shipsite_period]": period,
    "subscription_data[metadata][shipsite_user_id]": user.id,
    success_url: `${url.origin}/api/pay/return?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${url.origin}/pricing/`,
  };
  params["metadata][shipsite_user_id]"] = user.id;
  params["metadata][shipsite_tier_id]"] = tier;
  params["metadata][shipsite_period]"] = period;
  params["client_reference_id"] = user.id;
  const paidBefore = await env.DB.prepare("SELECT id FROM shipsite_orders WHERE user_id = ? AND status IN ('paid','canceled') LIMIT 1").bind(user.id).first();
  if (tier === "pro" && period === "monthly" && url.searchParams.get("intro") === "2usd_first_month" && !paidBefore) {
    const code = await introCoupon(env);
    if (code) params["discounts[0][promotion_code]"] = code;
  }
  const session = await stripe(env, "checkout/sessions", params);
  if (!session.body.url) return json({ error: "stripe_error" }, 502);
  // A browser following a checkout link leaves for Stripe at once; a script gets the URL.
  if (wantsHtml) return redirect(session.body.url, 303);
  return json({ url: session.body.url });
}

export async function payReturn(request, env) {
  return (await import("./shared.mjs")).redirect("/pricing/?checkout=return", 303);
}

export async function payWebhook(request, env) {
  const secret = env.PAYMENT_WEBHOOK_SECRET;
  if (!mode(env) || !secret) return notConnected();
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const payload = await request.text();
  const [scheme, signature] = String(request.headers.get("Stripe-Signature") ?? "").split("=");
  if (scheme !== "v1" || !signature) return json({ error: "invalid_signature" }, 400);
  const expected = [...new Uint8Array(await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]).then((k) => crypto.subtle.sign("HMAC", k, new TextEncoder().encode(payload))))].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (expected !== signature.trim()) return json({ error: "invalid_signature" }, 400);
  const event = JSON.parse(payload);
  if (!sub?.id) return json({ ok: true });
  // The same event is delivered more than once by Stripe: keep it from being counted twice.
  const seen = await env.DB.prepare("SELECT id FROM shipsite_events WHERE id = ?").bind(event.id).first();
  if (seen) return json({ received: true });
  await env.DB.prepare("INSERT OR IGNORE INTO shipsite_events (id, created_at) VALUES (?, ?)").bind(String(event.id), nowIso()).run();
  const type = event.type;
  const idOf = (v) => (typeof v === "string" ? v : v?.id ?? null);
  // Every handled event is normalised to its subscription, with the metadata checkout wrote on it.
  let sub, meta = {}, amountUsd = null;
  if (type === "checkout.session.completed") {
    const session = event.data.object;
    if (!session.subscription) return json({ received: true });
    const found = await stripe(env, `subscriptions/${session.subscription}`);
    if (!found.body?.id) return json({ error: "stripe_error" }, 502);
    sub = { ...found.body, metadata: { ...(session.metadata ?? {}), ...(found.body.metadata ?? {}) } };
    amountUsd = session.amount_total != null ? session.amount_total / 100 : null;
  } else if (type === "charge.refunded") {
    const charge = event.data.object;
    const invoice = charge.invoice ? await stripe(env, `invoices/${charge.invoice}`) : null;
    const sid = invoice?.body?.subscription ?? charge.metadata?.shipsite_subscription_id ?? null;
    if (!sid) return json({ received: true });
    const found = await stripe(env, `subscriptions/${sid}`);
    sub = found.body?.id ? found.body : { id: sid, customer: charge.customer, status: "active", metadata: charge.metadata ?? {} };
    amountUsd = charge.amount_refunded / 100;
  } else if (type === "customer.subscription.updated" || type === "customer.subscription.paid" || type === "customer.subscription.deleted") {
    sub = event.data.object;
  } else return json({ received: true });
  const customerId = idOf(sub.customer);
  const subscriptionId = sub.id;
  meta = sub.metadata ?? {};
  const savedOrder = customerId ? await env.DB.prepare("SELECT user_id, id FROM shipsite_orders WHERE stripe_subscription_id = ? OR (stripe_customer_id = ? AND ? = '') ORDER BY created_at DESC LIMIT 1").bind(subscriptionId, customerId, subscriptionId).run().then((r) => r.results?.[0]) : null;
  const userId = meta.shipsite_user_id ?? savedOrder?.user_id ?? null;
  if (!customerId || !subscriptionId) return json({ received: true });
  const periodEnd = sub.current_period_end ? new Date(sub.current_period_end * 1000).toISOString() : null;
  const tier = meta.shipsite_tier_id ?? (await env.DB.prepare("SELECT tier FROM shipsite_orders WHERE stripe_subscription_id = ? LIMIT 1").bind(subscriptionId).first())?.tier ?? "";
  const savePlan = async (status) => {
    if (!tier) return;
    await env.DB.prepare("INSERT INTO shipsite_plan (stripe_customer_id, tier, status, current_period_end, cancel_at_period_end, updated_at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(stripe_customer_id) DO UPDATE SET tier = excluded.tier, status = excluded.status, current_period_end = excluded.current_period_end, cancel_at_period_end = excluded.cancel_at_period_end, updated_at = excluded.updated_at").bind(customerId, tier, status, periodEnd, sub.cancel_at_period_end ? 1 : 0, nowIso()).run();
  };
  const active = sub.status === "active" || sub.status === "trialing" || sub.status === "past_due";
  if (type === "checkout.session.completed") {
    await savePlan("active");
    // The site's event record (owner-accounts.md, Events): the purchase, and the buyer's first paid use.
    await recordWorkerEvent(env, "purchase", { tier, period: meta.shipsite_period ?? "", amount_usd: amountUsd });
    await recordWorkerEvent(env, "first_paid_use", { tier, plan_id: tier });
    await env.DB.prepare("INSERT INTO shipsite_orders (id, user_id, stripe_customer_id, stripe_subscription_id, tier, period, status, amount_usd, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'paid', ?, ?, ?)").bind(randomToken(), userId, customerId, subscriptionId, tier, meta.shipsite_period ?? "", amountUsd, nowIso(), nowIso()).run();
  } else if (type === "customer.subscription.updated" || type === "customer.subscription.paid") {
    await savePlan(active ? "active" : sub.status ?? "inactive");
    if (type === "customer.subscription.paid" && sub.latest_invoice) {
      const invoice = await stripe(env, `invoices/${sub.latest_invoice}`);
      if (invoice.body?.amount_paid) await env.DB.prepare("INSERT INTO shipsite_orders (id, user_id, stripe_customer_id, stripe_subscription_id, tier, period, status, amount_usd, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, 'paid', ?, ?, ?)").bind(randomToken(), userId, customerId, subscriptionId, tier, meta.shipsite_period ?? "", invoice.body.amount_paid / 100, nowIso(), nowIso()).run();
    }
  } else if (type === "customer.subscription.deleted") {
    await savePlan("canceled");
    await env.DB.prepare("UPDATE shipsite_orders SET status = 'canceled', updated_at = ? WHERE stripe_subscription_id = ?").bind(nowIso(), subscriptionId).run();
  } else if (type === "charge.refunded") {
    await env.DB.prepare("UPDATE shipsite_orders SET status = 'refunded', updated_at = ? WHERE stripe_subscription_id = ?").bind(nowIso(), subscriptionId).run();
  }
  return json({ received: true });
}

export async function payPlan(request, env) {
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const user = await currentUser(request, env);
  const row = user ? await env.DB.prepare("SELECT tier, status, current_period_end, cancel_at_period_end FROM shipsite_plan WHERE stripe_customer_id IN (SELECT stripe_customer_id FROM shipsite_orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 1)").bind(user.id).first() : null;
  const tier = row && row.status === "active" && row.tier in LIMITS ? row.tier : "free";
  return json({ signed_in: Boolean(user), tier, status: row?.status ?? "none", current_period_end: row?.current_period_end ?? null, cancel_at_period_end: Boolean(row?.cancel_at_period_end), limits: LIMITS[tier] });
}

export async function payPortal(request, env) {
  if (!mode(env)) return notConnected();
  const user = await currentUser(request, env);
  if (!user) return json({ error: "sign_in_required" }, 401);
  if (!env.DB) return json({ error: "db_unavailable" }, 503);
  const order = await env.DB.prepare("SELECT stripe_customer_id FROM shipsite_orders WHERE user_id = ? AND stripe_customer_id IS NOT NULL ORDER BY created_at DESC LIMIT 1").bind(user.id).first();
  if (!order?.stripe_customer_id) return json({ error: "no_subscription" }, 404);
  const session = await stripe(env, "billing_portal/sessions", { customer: order.stripe_customer_id, return_url: `${new URL(request.url).origin}/pricing/` });
  if (!session.body.url) return json({ error: "stripe_error" }, 502);
  return json({ url: session.body.url });
}
