"use client";
import Link from "next/link";

import type { NativeRouteProps } from "./registry";
import { PageShell, Container } from "../site/SiteChrome";
import { Section } from "../Layout";
import { RichText, renderCopy } from "../site/RichText";
import { uiStringsFor } from "@/lib/ui-strings";

type LegalItem = string | { title: string; body: string };
type Sec = { id: string; title: string; body?: string; items?: LegalItem[] };

export default function LegalPage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const c = (content ?? {}) as { h1?: string; heroText?: string; sections?: Sec[] };
  const sections = (c.sections ?? []).filter((s) => s.id !== "faq");

  return (
    <PageShell config={config} route={route}>
      <Container>
        <section className="ss-lines vc-page-head">
          <Container>
            <h1>{c.h1 ?? route.title}</h1>
            {c.heroText ? <p className="lead">{renderCopy(c.heroText)}</p> : null}
          </Container>
        </section>
      </Container>
      <Container>
        <article className="vc-legal">
          {sections.length > 2 ? (
            <nav className="vc-legal-rail" aria-label={t.onThisPage}>
              <ul>
                {sections.map((s) => (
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
                {s.items ? (
                  <ul className="vc-legal-list">
                    {s.items.map((it, index) => (
                      <li key={index}>
                        {typeof it === "string" ? <RichText text={it} /> : <><strong>{it.title}</strong>{" "}<RichText text={it.body} /></>}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Section>
            ))}
          </div>
        </article>
      </Container>
    </PageShell>
  );
}
