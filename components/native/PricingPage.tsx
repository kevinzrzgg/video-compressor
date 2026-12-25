"use client";
import { useEffect, useState } from "react";
import type { NativeRouteProps } from "./registry";
import { PageShell, Container } from "../site/SiteChrome";
import { Section } from "../Layout";
import { RichText, renderCopy } from "../site/RichText";
import { uiStringsFor } from "@/lib/ui-strings";
import { track } from "@/lib/track";

type Cta = { label?: string; href?: string; primary?: boolean; action?: string; product?: string };
type Item = { title?: string; body?: string };
type Sec = {
  id: string;
  title: string;
  body?: string;
  items?: Item[];
  image?: { src: string; alt?: string; credit?: string; sourceUrl?: string; caption?: string };
  table?: { caption?: string; columns?: string[]; rows?: { cells?: string[] }[]; lastCheckedAt?: string };
};

/** The checkout each paid tier's control leads to. The click is this link, so the browser leaves at once. */
function checkoutHref(product?: string): string {
  switch (product) {
    case "pro": return "/api/pay/checkout?plan=pro&period=monthly&offer=pro-intro&moment=page";
    case "pro-yearly": return "/api/pay/checkout?plan=pro&period=yearly&offer=pro-intro&moment=page";
    case "studio": return "/api/pay/checkout?plan=studio&period=monthly&moment=page";
    case "studio-yearly": return "/api/pay/checkout?plan=studio&period=yearly&moment=page";
    case "credit-pack": return "/api/pay/checkout?plan=credit-pack&period=onetime&moment=page";
    default: return "/pricing/";
  }
}

/** Funnel attributes every paid call to action carries. */
function checkoutAttrs(cta: Cta) {
  if (cta.action !== "checkout") return {};
  const product = cta.product ?? "";
  const offer = product === "pro" || product === "pro-yearly" ? "pro-intro" : product;
  return {
    "data-shipsite-checkout": "",
    "data-product": product,
    "data-shipsite-cta": "",
    "data-shipsite-moment": "page",
    "data-shipsite-offer": offer,
  };
}

export default function PricingPage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const c = (content ?? {}) as {
    h1?: string;
    heroText?: string;
    ctas?: Cta[];
    sections?: Sec[];
    faq?: { question: string; answer: string }[];
  };
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  useEffect(() => {
    track("price_view", { page: route.path });
  }, [route.path]);

  const sections = c.sections ?? [];
  const byId = (id: string) => sections.find((s) => s.id === id);
  const opening = byId("opening");
  const plans = byId("plans");
  const comparison = byId("comparison");
  const trust = byId("trust");
  const item = (title: string) => (plans?.items ?? []).find((i) => i.title === title);
  const free = item("Free");
  const pro = item("Pro");
  const proYearly = item("Pro yearly");
  const studio = item("Studio");
  const studioYearly = item("Studio yearly");
  const pack = item("Credit Pack");

  const ctas = c.ctas ?? [];
  const heroCta = (cta: Cta, i: number) => {
    const className = cta.primary || i === 0 ? "vc-btn vc-btn-primary" : "vc-btn";
    if (cta.action === "checkout") {
      return (
        <a key={cta.label} className={className} href={checkoutHref(cta.product)} {...checkoutAttrs(cta)}>
          {cta.label}
        </a>
      );
    }
    return (
      <a key={cta.label} className={className} href={cta.href ?? "/"}>
        {cta.label}
      </a>
    );
  };

  const billed = (which: "monthly" | "yearly") => which === billing;

  return (
    <PageShell config={config} route={route}>
      <Container>
        <section className="ss-lines vc-page-head">
          <Container>
            <h1>{c.h1 ?? route.title}</h1>
            {c.heroText ? <p className="vc-lede">{renderCopy(c.heroText)}</p> : null}
            <div className="vc-guide-ctas">{ctas.map((cta, i) => heroCta(cta, i))}</div>
          </Container>
        </section>
      </Container>

      {opening ? (
        <Section id={opening.id} title={opening.title} lead={renderCopy(opening.body)}>
          {null}
        </Section>
      ) : null}

      {plans ? (
        <Section id={plans.id} title={plans.title} lead={renderCopy(plans.body)}>
          <div className="vc-billing-toggle" role="group" aria-label="Billing period">
            <button type="button" aria-pressed={billed("monthly")} onClick={() => setBilling("monthly")}>
              {t.billMonthly}
            </button>
            <button type="button" aria-pressed={billed("yearly")} onClick={() => setBilling("yearly")}>
              {t.billYearly}
            </button>
          </div>

          <div className="vc-plan-grid vc-plan-grid-4">
            <article className="vc-plan">
              <h2>Free</h2>
              <p className="vc-plan-price">
                <strong>$0</strong>
                <span>{t.free}</span>
              </p>
              <p className="vc-plan-body">{free ? <RichText text={free.body ?? ""} /> : null}</p>
              <a className="vc-btn" href="/">
                {t.freeCta}
              </a>
            </article>

            <article className="vc-plan is-featured">
              <p className="vc-plan-flag">{t.mostPopular}</p>
              <h2>Pro</h2>
              <div className="vc-plan-set" hidden={!billed("monthly")}>
                <p className="vc-plan-price">
                  <strong>$2</strong>
                  <span>/mo for your first month</span>
                </p>
                <p className="vc-plan-terms">
                  <s>$9</s> then $9/mo
                </p>
                <p className="vc-plan-body">{pro ? <RichText text={pro.body ?? ""} /> : null}</p>
                <a
                  className="vc-btn vc-btn-primary"
                  href={checkoutHref("pro")}
                  {...checkoutAttrs({ action: "checkout", product: "pro" })}
                >
                  {t.proCta}
                </a>
              </div>
              <div className="vc-plan-set" hidden={!billed("yearly")}>
                <p className="vc-plan-price">
                  <strong>$7.50</strong>
                  <span>/mo, billed yearly</span>
                </p>
                <p className="vc-plan-terms">$2 first month, then $90 a year · {t.save.replace("{pct}", "17")}</p>
                <p className="vc-plan-body">{proYearly ? <RichText text={proYearly.body ?? ""} /> : null}</p>
                <a
                  className="vc-btn vc-btn-primary"
                  href={checkoutHref("pro-yearly")}
                  {...checkoutAttrs({ action: "checkout", product: "pro-yearly" })}
                >
                  {t.proYearlyCta}
                </a>
              </div>
            </article>

            <article className="vc-plan">
              <h2>Studio</h2>
              <div className="vc-plan-set" hidden={!billed("monthly")}>
                <p className="vc-plan-price">
                  <strong>$19</strong>
                  <span>{t.perMonth}</span>
                </p>
                <p className="vc-plan-body">{studio ? <RichText text={studio.body ?? ""} /> : null}</p>
                <a
                  className="vc-btn"
                  href={checkoutHref("studio")}
                  {...checkoutAttrs({ action: "checkout", product: "studio" })}
                >
                  {t.studioCta}
                </a>
              </div>
              <div className="vc-plan-set" hidden={!billed("yearly")}>
                <p className="vc-plan-price">
                  <strong>$15.83</strong>
                  <span>/mo, billed yearly</span>
                </p>
                <p className="vc-plan-terms">
                  {t.billedYearly.replace("{price}", "$190")} · {t.save.replace("{pct}", "17")}
                </p>
                <p className="vc-plan-body">{studioYearly ? <RichText text={studioYearly.body ?? ""} /> : null}</p>
                <a
                  className="vc-btn"
                  href={checkoutHref("studio-yearly")}
                  {...checkoutAttrs({ action: "checkout", product: "studio-yearly" })}
                >
                  {t.studioYearlyCta}
                </a>
              </div>
            </article>

            <article className="vc-plan">
              <h2>Credit Pack</h2>
              <p className="vc-plan-price">
                <strong>$6</strong>
                <span>once</span>
              </p>
              <p className="vc-plan-terms">{t.packTerms}</p>
              <p className="vc-plan-body">{pack ? <RichText text={pack.body ?? ""} /> : null}</p>
              <a
                className="vc-btn"
                href={checkoutHref("credit-pack")}
                {...checkoutAttrs({ action: "checkout", product: "credit-pack" })}
              >
                {t.packCta}
              </a>
            </article>
          </div>

          <p className="vc-fine">
            {t.plansNote} {t.cancelNote} <a href="/refund/">{t.refundLink}</a>
          </p>
        </Section>
      ) : null}

      {comparison?.table ? (
        <Section id={comparison.id} title={comparison.title} lead={renderCopy(comparison.body)}>
          <div className="tbl-wrap">
            <table className="tbl">
              {comparison.table.caption ? <caption>{comparison.table.caption}</caption> : null}
              <thead>
                <tr>
                  <th scope="col">
                    <span className="vc-visually-hidden">Plan</span>
                  </th>
                  {(comparison.table.columns ?? []).map((col) => (
                    <th key={col} scope="col">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(comparison.table.rows ?? []).map((r, i) => {
                  const cells = r.cells ?? [];
                  return (
                    <tr key={i}>
                      {cells.map((cell, j) =>
                        j === 0 ? (
                          <th key={j} scope="row">
                            {cell}
                          </th>
                        ) : (
                          <td key={j}>{cell}</td>
                        ),
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {comparison.table.lastCheckedAt ? (
            <p className="vc-fine">
              <time dateTime={comparison.table.lastCheckedAt}>{t.lastUpdated.replace("{date}", comparison.table.lastCheckedAt)}</time>
            </p>
          ) : null}
        </Section>
      ) : null}

      {trust ? (
        <Section id={trust.id} title={trust.title} lead={renderCopy(trust.body)}>
          {null}
        </Section>
      ) : null}

      {(c.faq ?? []).length > 0 ? (
        <Section id="faq" title={t.faqTitle}>
          <div className="qa">
            {(c.faq ?? []).map((q) => (
              <details key={q.question}>
                <summary>{q.question}</summary>
                <p>
                  <RichText text={q.answer} />
                </p>
              </details>
            ))}
          </div>
        </Section>
      ) : null}
    </PageShell>
  );
}
