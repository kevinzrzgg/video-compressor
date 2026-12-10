import { PageShell } from "@/components/site/SiteChrome";
import { siteConfig } from "@/lib/site-config";

export default function NotFound() {
  return (
    <PageShell config={siteConfig}>
      <main id="main" className="vc-page">
        <section className="ss-section" style={{ padding: "48px 24px", margin: "48px auto", maxWidth: 720 }}>
          <h1 style={{ margin: "0 0 12px", color: "var(--ink)" }}>Page not found</h1>
          <p style={{ margin: "0 0 24px", color: "var(--ink-muted)" }}>
            The page you opened does not exist. The video compressor is on the home page.
          </p>
          <a className="btn btn-primary" href="/">
            Compress a video
          </a>
        </section>
      </main>
    </PageShell>
  );
}
