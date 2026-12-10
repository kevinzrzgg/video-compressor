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
  { id: "free", monthly: null, yearly: null, checkoutMonthly: null, checkoutYearly: null },
  { id: "pro", monthly: 5.99, yearly: 48, checkoutMonthly: "pro", checkoutYearly: "pro-annual", introMonthly: 1 },
  { id: "studio", monthly: 12.99, yearly: 120, checkoutMonthly: "studio", checkoutYearly: "studio-annual" },
];
const money = (n: number) => "$" + (Number.isInteger(n) ? n : n.toFixed(2));

export default function PricingPage({ content, config, route }: NativeRouteProps) {
  /* Free-first launch: paid plans are listed as coming soon; checkout is off until the owner connects Stripe. */
  const t = uiStringsFor("en");
  const [yearly, setYearly] = useState(false);
  useEffect(() => { track("price_view", { path: "/pricing/" }); }, []);
  const plansSection = content.sections?.find((s: any) => s.id === "plans");
  const comparisonSection = content.sections?.find((s: any) => s.id === "comparison");
  const other = content.sections?.filter((s: any) => s.id !== "plans" && s.id !== "comparison") ?? [];
  const plans: any[] = (plansSection?.items as any[]) ?? [];

  return (
    <PageShell config={config} route={route}>
      <Container className="vc-page-head vc-pricing-head">
        <h1>{content.h1}</h1>
        <p className="vc-lede">{renderCopy(content.heroText)}</p>
      </Container>

      <Container>
        <Section id="plans" title={plansSection?.title} className="vc-pricing-plans">
          <div className="vc-billing-toggle" role="group" aria-label={t.billMonthly + " / " + t.billYearly}>
            <button type="button" aria-pressed={!yearly} onClick={() => setYearly(false)}>{t.billMonthly}</button>
            <button type="button" aria-pressed={yearly} onClick={() => setYearly(true)}>{t.billYearly}</button>
          </div>
          <p className="vc-lede">{plansSection?.body}</p>
          <div className="vc-plan-grid">
            {plans.map((plan, i) => {
              const tier = TIERS[i] ?? TIERS[TIERS.length - 1];
              const paid = tier.monthly !== null;
              const big = paid ? (yearly ? tier.yearly! / 12 : tier.introMonthly ?? tier.monthly!) : 0;
              const yearlyMonthly = paid ? Math.round((tier.yearly! / 12 + Number.EPSILON) * 100) / 100 : 0;
              return (
                <article key={plan.id} className={"vc-plan" + (i === 1 ? " is-featured" : "")} data-shipsite-plan-option={paid ? tier.id : undefined}>
                  {i === 1 ? <p className="vc-plan-flag">{t.mostPopular}</p> : null}
                  <h2>{plan.title}</h2>
                  <p className="vc-plan-price">
                    <strong>{paid ? money(big) : t.free}</strong>
                    {paid ? <span>{t.perMonth}</span> : null}
                  </p>
                  {paid && !yearly && tier.introMonthly ? (
                    <p className="vc-plan-terms"><s>{money(tier.monthly!)}</s> · {t.thenPrice.replace("{price}", money(tier.monthly!))}</p>
                  ) : null}
                  {paid && yearly ? (
                    <p className="vc-plan-terms">{t.billedYearly.replace("{price}", money(tier.yearly!))}</p>
                  ) : null}
                  <p className="vc-plan-body">{plan.body}</p>
                  <ul className="vc-plan-items">
                    {(plan.items as string[])?.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                  {paid ? (
                    <span className="vc-btn vc-btn-primary vc-btn-soon" aria-disabled="true" onClick={() => track("upgrade_click", { plan: tier.id, period: yearly ? "yearly" : "monthly" })}>{t.comingSoon}</span>
                  ) : (
                    <a className="vc-btn vc-btn-secondary" href="/">{t.freeCta}</a>
                  )}
                  {paid ? (
                    <p className="vc-plan-cancel">
                      {t.cancelNote} <a href="/refund/">{t.refundLink}</a>
                    </p>
                  ) : null}
                </article>
              );
            })}
          </div>
          <RecentResults />
          <div className="vc-plan-grid vc-plan-grid-yearly" hidden>
            {plans.map((plan, i) => {
              const tier = TIERS[i] ?? TIERS[TIERS.length - 1];
              if (tier.monthly === null) return null;
              return (
                <div key={plan.id + "-y"} className="vc-plan">
                  <h3>{plan.title}</h3>
                  <p className="vc-plan-price"><strong>{money(tier.yearly! / 12)}</strong><span>{t.perMonth}</span></p>
                  <p className="vc-plan-terms">{t.billedYearly.replace("{price}", money(tier.yearly!))}</p>
                  <span className="vc-btn vc-btn-primary vc-btn-soon" aria-disabled="true">{t.comingSoon}</span>
                </div>
              );
            })}
          </div>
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
    </PageShell>
  );
}
