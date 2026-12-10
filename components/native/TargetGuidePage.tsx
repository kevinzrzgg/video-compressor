"use client";
import Link from "next/link";

import type { NativeRouteProps } from "./registry";
import { PageShell, Container } from "../site/SiteChrome";
import { Section } from "../Layout";
import { RichText, renderCopy } from "../site/RichText";
import { uiStringsFor } from "@/lib/ui-strings";
import CompressVideo from "./CompressVideo";

type Item = { title: string; body: string };
type Sec = { id: string; title: string; body?: string; items?: Item[]; table?: any };

/** A fixed-target page (e.g. /compress-video-to-20mb/): the home page's tool, opened already set to that target, then the guide below. */
export default function TargetGuidePage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const c = (content ?? {}) as { h1?: string; heroText?: string; ctas?: { label: string; href: string; primary?: boolean }[]; sections?: Sec[]; faq?: { question: string; answer: string }[] };
  const sections = c.sections ?? [];
  const targetMb = Number((/^\/compress-video-to-(\d+)mb\/$/.exec(route.path) ?? [])[1]) || 20;
  const rail = [...sections.map((s) => ({ id: s.id, title: s.title })), ...(c.faq?.length ? [{ id: "faq", title: t.faqTitle }] : [])];

  return (
    <PageShell config={config} route={route}>
      <div className="ss-band" id="compress">
        <Container className="vc-hero">
          <h1>{c.h1 ?? route.title}</h1>
          {c.heroText ? <p className="lead">{renderCopy(c.heroText)}</p> : null}
          {c.ctas?.length ? (
            <p className="vc-guide-ctas">
              {c.ctas.map((cta) => (
                cta.href === route.path || cta.href === "/" ? (
                  <a key={cta.href} href="#compress" className={"vc-btn " + (cta.primary ? "vc-btn-primary" : "vc-btn-secondary")}>{cta.label}</a>
                ) : (
                  <Link key={cta.href} href={cta.href} className={"vc-btn " + (cta.primary ? "vc-btn-primary" : "vc-btn-secondary")}>{cta.label}</Link>
                )
              ))}
            </p>
          ) : null}
        </Container>
        <Container>
          <CompressVideo strings={t} initialTargetMb={targetMb} />
        </Container>
      </div>

      <Container>
        <article className="vc-legal vc-guide">
          {rail.length > 2 ? (
            <nav className="vc-legal-rail" aria-label={t.onThisPage}>
              <ul>
                {rail.map((s) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>{s.title}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          <div className="vc-legal-body">
            {sections.map((s) => (
              <Section key={s.id} id={s.id} title={s.title} className="vc-legal-section">
                {s.body ? <RichText text={s.body} /> : null}
                {s.table ? (
                  <div className="vc-table-wrap">
                    <table className="vc-table">
                      {s.table.caption ? <caption>{s.table.caption}</caption> : null}
                      <thead>
                        <tr>
                          {(s.table.columns ?? []).map((col: string) => (
                            <th scope="col" key={col}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(s.table.rows ?? []).map((r: any) => (
                          <tr key={r.cells?.[0] ?? r}>
                            {(r.cells ?? []).map((cell: string, i: number) =>
                              i === 0 ? <th scope="row" key={i}>{cell}</th> : <td key={i}>{cell}</td>,
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                {s.items?.length ? (
                  <ol className="vc-guide-cards">
                    {s.items.map((it) => (
                      <li key={it.title}>
                        <h3>{it.title}</h3>
                        <RichText text={it.body} />
                      </li>
                    ))}
                  </ol>
                ) : null}
              </Section>
            ))}
            {c.faq?.length ? (
              <Section id="faq" title={t.faqTitle} className="vc-legal-section">
                <ul className="vc-guide-faq">
                  {c.faq.map((f) => (
                    <li key={f.question}>
                      <h3>{f.question}</h3>
                      <RichText text={f.answer} />
                    </li>
                  ))}
                </ul>
              </Section>
            ) : null}
            {route.lastModified ? <p className="vc-page-updated">Last updated {route.lastModified}.</p> : null}
          </div>
        </article>
      </Container>
    </PageShell>
  );
}
