"use client";
import { useEffect, useState } from "react";
import { track } from "@/lib/track";
import type { NativeRouteProps } from "./registry";
import { PageShell, Container } from "../site/SiteChrome";
import { Section } from "../Layout";
import { RichText, renderCopy } from "../site/RichText";
import { uiStringsFor } from "@/lib/ui-strings";
import { RecentResults } from "../site/RecentResults";

const TIERS = [
  { id: "free", monthly: null as number | null, yearly: null as number | null, once: null as number | null, introMonthly: null as number | null, offer: null as string | null, planId: null as string | null },
  { id: "pro", monthly: 5.99, yearly: 48, once: null as number | null, introMonthly: 2, offer: "pro-intro", planId: "pro" },
  { id: "studio", monthly: 12.99, yearly: 120, once: null as number | null, introMonthly: null, offer: "studio", planId: "studio" },
  // Owner decision (2026-12-25): a one-time credit pack alongside the subscriptions —
  // no monthly/yearly terms of its own, so both toggle states show the same card.
  { id: "credit-pack", monthly: null as number | null, yearly: null as number | null, once: 9.99, introMonthly: null, offer: "credit-pack", planId: "credit-pack" },
];
const money = (n: number) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));

export default function PricingPage({ content, config, route }: NativeRouteProps) {
  /* Free-first launch: paid plans are listed as coming soon; checkout is off until the owner connects Stripe. */
  const t = uiStringsFor("en");
  const [yearly, setYearly] = useState(false);
  useEffect(() => { track("price_view", { path: "/pricing/" }); }, []);
  const plansSection = content.sections?.find((s: any) => s.id === "plans");
  const comparisonSection = content.sections?.find((s: any) => s.id === "comparison");
  const other = content.sections?.filter((s: any) => s.id !== "plans" && s.id !== "comparison" && s.id !== "faq") ?? [];
  const faqSection = content.sections?.find((s: any) => s.id === "faq");
  const plans: any[] = (plansSection?.items as any[]) ?? [];

  return (
    <PageShell config={config} route={route}>
      <Container>
        <section className="ss-lines vc-page-head vc-pricing-head">
          <Container>
            <h1>{content.h1}</h1>
            <p className="vc-lede">{renderCopy(content.heroText)}</p>
          </Container>
        </section>
      </Container>

      <Container>
        <Section id="plans" title={plansSection?.title} className="vc-pricing-plans">
          <div className="vc-billing-toggle" role="group" aria-label={t.billMonthly + " / " + t.billYearly}>
            <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>{t.billMonthly}</button>
            <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>{t.billYearly}</button>
          </div>
          <p className="vc-lede">{plansSection?.body}</p>
          <div className="vc-plan-grid">
            {TIERS.map((tier) => {
              const name = tier.id === "pro" ? (yearly ? "Pro, billed yearly" : "Pro") : tier.id === "studio" ? (yearly ? "Studio, billed yearly" : "Studio") : tier.id === "credit-pack" ? "Credit Pack" : "Free";
              const plan = plans.find((p: any) => p.title === name);
              if (!plan) return null;
              const paid = tier.monthly !== null || tier.once !== null;
              const subscription = tier.monthly !== null;
              const big = subscription ? (yearly ? tier.yearly! / 12 : tier.introMonthly ?? tier.monthly!) : tier.once!;
              const cta = !paid ? null : subscription
                ? (tier.id === "studio" ? (yearly ? t.studioYearlyCta : t.studioCta) : (yearly ? t.proYearlyCta : t.proCta))
                : t.creditPackCta;
              return (
                <article key={plan.id} className={"vc-plan" + (tier.id === "pro" ? " is-featured" : "")} data-shipsite-plan-option={paid ? tier.id : undefined}>
                  {tier.id === "pro" ? <p className="vc-plan-flag">{t.mostPopular}</p> : null}
                  <h2>{plan.title}</h2>
                  <p className="vc-plan-price">
                    <strong>{paid ? money(big) : t.free}</strong>
                    {subscription ? <span>{t.perMonth}</span> : null}
                    {tier.once !== null ? <span>{t.creditPackOnce}</span> : null}
                  </p>
                  {paid && subscription && !yearly && tier.introMonthly ? (
                    <p className="vc-plan-terms"><s>{money(tier.monthly!)}</s> · {t.thenPrice.replace("{price}", money(tier.monthly!))}</p>
                  ) : null}
                  {paid && subscription && yearly ? (
                    <p className="vc-plan-terms">{t.billedYearly.replace("{price}", money(tier.yearly!))}</p>
                  ) : null}
                  <p className="vc-plan-body">{renderCopy(plan.body)}</p>
                  <ul className="vc-plan-items">
                    {(plan.items as string[])?.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                  {paid && cta ? (
                    subscription ? (
                      <>
                        {/* Both billing periods are in the HTML; the toggle only switches which one shows. */}
                        <a className="vc-btn vc-btn-primary" href={`/api/pay/checkout?plan=${tier.id}`} data-shipsite-checkout="" data-shipsite-cta="" data-shipsite-offer={tier.offer ?? undefined} data-product={tier.id} hidden={yearly} onClick={() => track("upgrade_click", { plan: tier.id, period: "monthly" })}>{yearly ? null : cta ?? t.proCta}</a>
                        <a className="vc-btn vc-btn-primary" href={`/api/pay/checkout?plan=${tier.id}-annual`} data-shipsite-checkout="" data-shipsite-cta="" data-shipsite-offer={tier.offer ?? undefined} data-product={`${tier.id}-annual`} hidden={!yearly} onClick={() => track("upgrade_click", { plan: tier.id, period: "yearly" })}>{yearly ? cta : t.proYearlyCta}</a>
                      </>
                    ) : (
                      <a className="vc-btn vc-btn-primary" href="/api/pay/checkout?plan=credit-pack" data-shipsite-checkout="" data-shipsite-cta="" data-shipsite-offer={tier.offer ?? undefined} data-product="credit-pack" onClick={() => track("upgrade_click", { plan: "credit-pack", period: "once" })}>{cta}</a>
                    )
                  ) : (
                    <a className="vc-btn vc-btn-secondary" href="/">{t.freeCta}</a>
                  )}
                </article>
              );
            })}
          </div>
          <p className="vc-plan-cancel">{t.cancelNote} <a href="/refund/">{t.refundLink}</a></p>
          <RecentResults />
        </Section>
      </Container>

      <Container>
        <Section id="comparison" title={comparisonSection?.title} className="vc-pricing-compare">
          {comparisonSection?.body ? <p className="vc-lede">{comparisonSection.body}</p> : null}
          {comparisonSection?.table ? (
            <div className="vc-table-wrap">
              <table className="vc-table">
                {comparisonSection.table.caption ? <caption>{comparisonSection.table.caption}</caption> : null}
                <thead>
                  <tr>
                    <th scope="col">{comparisonSection.table.columns?.[0] ?? ""}</th>
                    {(comparisonSection.table.columns ?? []).slice(1).map((c: string) => (
                      <th scope="col" key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(comparisonSection.table.rows ?? []).map((r: any) => (
                    <tr key={r.cells?.[0] ?? r}>
                      <th scope="row">{r.cells?.[0]}</th>
                      {(r.cells ?? []).slice(1).map((c: string, j: number) => (
                        <td key={j}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
                {comparisonSection.table.columns?.[0] === "Pro" ? null : null}
              </table>
            </div>
          ) : null}
        </Section>
      </Container>

      <Container>
        {other.map((s: any) => (
          <Section key={s.id} id={s.id} title={s.title} className="vc-legal-section">
            {s.body ? <p className="vc-lede">{s.body}</p> : null}
            {s.items ? (
              <ul className="vc-legal-list">
                {s.items.map((it: any, i: number) => (
                  <li key={i}>{typeof it === "string" ? it : <RichText text={it.text ?? it.body ?? ""} />}</li>
                ))}
              </ul>
            ) : null}
            {s.steps ? (
              <ol className="vc-legal-list">
                {s.steps.map((it: any, i: number) => (
                  <li key={i}>{typeof it === "string" ? it : <RichText text={it.text ?? it.body ?? ""} />}</li>
                ))}
              </ol>
            ) : null}
          </Section>
        ))}
      </Container>

      <Container>
        <Section id="faq" title={faqSection?.title} className="vc-legal-section">
          {faqSection?.body ? <p className="vc-lede">{faqSection.body}</p> : null}
          {faqSection?.table ? (
            <div className="vc-table-wrap">
              <table className="vc-table">
                {faqSection.table.caption ? <caption>{faqSection.table.caption}</caption> : null}
                <thead>
                  <tr>
                    <th scope="col">{faqSection.table.columns?.[0] ?? ""}</th>
                    {(faqSection.table.columns ?? []).slice(1).map((c: string) => (
                      <th scope="col" key={c}>{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(faqSection.table.rows ?? []).map((r: any) => (
                    <tr key={r.cells?.[0] ?? String(r)}>
                      <th scope="row">{r.cells?.[0]}</th>
                      {(r.cells ?? []).slice(1).map((c: string, j: number) => (
                        <td key={j}>{c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <div className="qa">
            {(content.faq as { question: string; answer: string }[])?.map((f) => (
              <details key={f.question}>
                <summary>{f.question}</summary>
                <p><RichText text={f.answer} /></p>
              </details>
            ))}
          </div>
        </Section>
      </Container>
    </PageShell>
  );
}
