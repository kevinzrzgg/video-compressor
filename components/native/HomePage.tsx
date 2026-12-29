import { renderCopy } from "@/components/site/RichText";
import type { NativeRouteProps } from "./registry";
import { PageShell, Container } from "../site/SiteChrome";
import { Section, Points } from "../Layout";
import { RichText } from "../site/RichText";
import CompressVideo from "./CompressVideo";
import { uiStringsFor } from "@/lib/ui-strings";

type Sec = {
  id: string;
  title: string;
  body?: string;
  items?: { title?: string; body?: string; text?: string }[];
  steps?: { title?: string; body?: string }[];
  table?: { caption?: string; columns?: string[]; rows?: (string | { text?: string; ok?: boolean })[][] };
  image?: { src: string; alt?: string; caption?: string };
};

/* The flow figure is drawn as inline SVG so scanning visitors get a picture of the
   job; stage titles come from the content and wrap to two lines at most. */
const wrapTitle = (t: string): string[] => {
  const words = t.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if (cur && (cur + " " + w).length > 22) { lines.push(cur); cur = w; } else { cur = cur ? cur + " " + w : w; }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
};

export default function HomePage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = (content.sections ?? []) as Sec[];
  const faq = (content.faq ?? []) as { question: string; answer: string }[];
  const hero = content.hero as { src: string; alt?: string; caption?: string } | undefined;

  return (
    <PageShell config={config} route={route}>
      <div className="ss-band" id="compress">
        <Container className="vc-hero">
          <h1>{content.h1}</h1>
          {content.heroHint ? <p className="ss-lead">{renderCopy(content.heroHint)}</p> : null}
          <ul className="vc-trust" aria-label="What to expect">
            <li>Free, no sign-in</li>
            <li>Nothing uploaded</li>
            <li>No watermark</li>
          </ul>
        </Container>
        <Container>
          <CompressVideo strings={t} />
        </Container>
        <Container className="vc-hero-tail">
          <p className="lead">{content.description}</p>
          {route.lastModified ? <p className="vc-updated">Last updated {route.lastModified}</p> : null}
        </Container>
      </div>

      {sections.map((s) => {
        const id = s.id;
        if (id === "how-it-works" || id === "steps") {
          return (
            <Section key={id} id={id} title={s.title} lead={renderCopy(s.body)}>
              <ol className="steps">
                {(s.steps ?? s.items ?? []).map((st, i) => (
                  <li key={i}>
                    <b>{i + 1}</b>
                    <h3>{st.title}</h3>
                    <p>{renderCopy(st.body)}</p>
                  </li>
                ))}
              </ol>
              <figure className="vc-flow" aria-label="The path from your original file to the finished MP4">
                <svg viewBox="0 0 772 96" aria-hidden="true" focusable="false">
                  {(s.steps ?? s.items ?? []).map((st, i) => {
                    const x = 4 + i * 196;
                    const lines = wrapTitle(st.title ?? "");
                    const lineY = (j: number) => 58 - (lines.length - 1) * 8 + j * 16;
                    return (
                      <g key={i}>
                        {i > 0 ? (
                          <g className="vc-flow-arrow" aria-hidden="true">
                            <line x1={x - 17} y1={48} x2={x - 8} y2={48} />
                            <polygon points={`${x - 3},48 ${x - 9},44 ${x - 9},52`} />
                          </g>
                        ) : null}
                        <rect className="vc-flow-box" x={x} y={18} width={176} height={60} rx={14} />
                        <g className="vc-flow-num">
                          <circle cx={x + 22} cy={34} r={11} />
                          <text x={x + 22} y={34} dy="0.35em">{i + 1}</text>
                        </g>
                        {lines.map((ln, j) => (
                          <text key={j} className="vc-flow-label" x={x + 88} y={lineY(j)}>{ln}</text>
                        ))}
                      </g>
                    );
                  })}
                </svg>
                <figcaption>Every stage runs on your machine; the file never leaves the browser tab.</figcaption>
              </figure>
            </Section>
          );
        }
        if (id === "measured-results" || id === "results" || s.table) {
          return (
            <Section key={id} id={id} title={s.title} lead={renderCopy(s.body)}>
              <div className="tbl-wrap">
                <table className="tbl">
                  {s.table?.caption && <caption>{s.table.caption}</caption>}
                  {s.table?.columns && (
                    <thead>
                      <tr>
                        {s.table.columns.map((c) => (
                          <th key={c} scope="col">{c}</th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {(s.table?.rows ?? []).map((r, i) => {
                      const cells: unknown[] = (Array.isArray(r) ? r : ((r as { cells?: unknown[] })?.cells ?? [])) as unknown[];
                      return (
                      <tr key={i}>
                        {cells.map((cell, j) => {
                          const v = typeof cell === "string" ? cell : String((cell as { text?: string })?.text ?? "");
                          const ok = (cell as { ok?: boolean } | null)?.ok; const cls = typeof cell === "string" || ok === undefined ? "" : ok ? "yes" : "no";
                          return j === 0 ? <th key={j} scope="row">{v}</th> : <td key={j} className={cls}>{v}</td>;
                        })}
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {s.items && <Points items={s.items.map((i) => ({ title: i.title ?? "", body: i.body ?? i.text ?? "" }))} />}
            </Section>
          );
        }
        if (id === "faq" || s.items && s.items.every((i) => i.body && i.title && i.title.endsWith("?"))) {
          return (
            <Section key={id} id={id} title={s.title}>
              <div className="qa">
                {(s.items ?? []).map((q) => (
                  <details key={q.title}>
                    <summary>{q.title}</summary>
                    <p><RichText text={q.body ?? ""} /></p>
                  </details>
                ))}
              </div>
            </Section>
          );
        }
        if (s.items && s.items.some((i) => /^[0-9]/.test(i.title ?? "") || i.text)) {
          return (
            <Section key={id} id={id} className="ss-band" title={s.title} lead={renderCopy(s.body)}>
              <div className="band-facts">
                {s.items.map((f, i) => (
                  <div key={i}>
                    <strong>{f.title}</strong>
                    <span>{f.body ?? f.text}</span>
                  </div>
                ))}
              </div>
            </Section>
          );
        }
        return (
          <Section key={id} id={id} title={s.title} lead={renderCopy(s.body)}>
            {s.items && <Points items={s.items.map((i) => ({ title: i.title ?? "", body: i.body ?? i.text ?? "" }))} />}
            {s.image && (
              <figure className="photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.image.src} alt={s.image.alt ?? ""} loading="lazy" />
                {s.image.caption && <figcaption>{s.image.caption}</figcaption>}
              </figure>
            )}
            {hero && !s.items && (
              <figure className="photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={hero.src} alt={hero.alt ?? ""} loading="lazy" />
                {hero.caption && <figcaption>{hero.caption}</figcaption>}
              </figure>
            )}
          </Section>
        );
      })}

      {faq.length > 0 && (
        <Section id="faq" title={t.faqTitle}>
          <div className="qa">
            {faq.map((q) => (
              <details key={q.question}>
                <summary>{q.question}</summary>
                <p><RichText text={q.answer} /></p>
              </details>
            ))}
          </div>
        </Section>
      )}

      <Section className="ss-band" id="start">
        <h2>{t.startTitle}</h2>
        <p className="ss-lead">{t.startBody}</p>
        <a className="btn btn-primary" href="#compress">{t.startAction}</a>
      </Section>
    </PageShell>
  );
}
