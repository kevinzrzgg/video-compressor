"use client";
import { useState } from "react";
import type { NativeRouteProps } from "./registry";
import { PageShell, Container } from "../site/SiteChrome";
import { Section } from "../Layout";
import { renderCopy } from "../site/RichText";
import { uiStringsFor } from "@/lib/ui-strings";

type Sec = { id: string; title: string; body?: string; items?: { title?: string; body?: string }[] };

export default function ContactPage({ content, config, route }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const c = (content ?? {}) as { h1?: string; heroText?: string; sections?: Sec[] };
  const sections = c.sections ?? [];
  const byId = (id: string) => sections.find((s) => s.id === id);
  const [status, setStatus] = useState<null | { ok: boolean; text: string }>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const email = String(fd.get("email") ?? "").trim();
    const message = String(fd.get("message") ?? "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setStatus({ ok: false, text: t.contactInvalidEmail });
      return;
    }
    if (message.length < 5) {
      setStatus({ ok: false, text: t.contactInvalidMessage });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fd.get("name"), email, message }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus({ ok: true, text: t.contactSent });
        form.reset();
      } else if (res.status === 429) setStatus({ ok: false, text: t.contactRate });
      else setStatus({ ok: false, text: t.contactError });
    } catch {
      setStatus({ ok: false, text: t.contactError });
    } finally {
      setBusy(false);
    }
  }

  const cannot = byId("what-we-cannot-help-with");
  const write = byId("what-to-write");
  const expect = byId("what-to-expect");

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
      <Section className="vc-contact-section">
        <div className="vc-contact">
          <form data-shipsite-contact onSubmit={onSubmit} aria-busy={busy} className="vc-contact-form" noValidate>
            <label>
              {t.contactNameLabel}
              <input type="text" name="name" autoComplete="name" />
            </label>
            <label>
              {t.contactEmailLabel}
              <input type="email" name="email" autoComplete="email" required />
            </label>
            <label>
              {t.contactMessageLabel}
              <textarea name="message" rows={7} required />
            </label>
            <button type="submit" className="vc-btn vc-btn-primary" aria-disabled={busy}>
              {busy ? t.contactSending : t.contactSend}
            </button>
            <p data-shipsite-status role="status" aria-live="polite" className="vc-contact-status" data-ok={status ? String(status.ok) : undefined}>
              {status?.text ?? ""}
            </p>
          </form>
          {cannot ? (
            <aside className="vc-contact-side">
              <h2 id={cannot.id}>{cannot.title}</h2>
              {cannot.body ? <div className="vc-prose">{renderCopy(cannot.body)}</div> : null}
              {cannot.items ? (
                <ul className="vc-legal-list">
                  {cannot.items.map((it, i) => (
                    <li key={it.title ?? i}>
                      <strong>{it.title}</strong>
                      {renderCopy(it.body)}
                    </li>
                  ))}
                </ul>
              ) : null}
            </aside>
          ) : null}
        </div>
      </Section>
      {write ? (
        <Section id={write.id} title={write.title}>
          {write.body ? <div className="vc-prose">{renderCopy(write.body)}</div> : null}
          {write.items ? (
            <ul className="vc-legal-list">
              {write.items.map((it, i) => (
                <li key={it.title ?? i}>
                  <strong>{it.title}</strong>
                  {renderCopy(it.body)}
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      ) : null}
      {expect ? (
        <Section id={expect.id} title={expect.title}>
          {expect.body ? <div className="vc-prose">{renderCopy(expect.body)}</div> : null}
          {expect.items ? (
            <ul className="vc-legal-list">
              {expect.items.map((it, i) => (
                <li key={it.title ?? i}>
                  <strong>{it.title}</strong>
                  {renderCopy(it.body)}
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      ) : null}
    </PageShell>
  );
}
