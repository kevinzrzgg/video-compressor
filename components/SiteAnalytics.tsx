"use client";

// The site's own measurement, mounted once per page by the layout: it reads
// the tags from lib/site-config.json (analyticsTags) and loads, on the
// production build only, each vendor whose key is set. The vendor's bootstrap
// is ordinary code here, never script text (the production CSP allows no
// inline script); the visit itself goes to the site's event record through
// the one helper. A key action is never reported on load, only when it happens.
import { useEffect } from "react";
import { siteConfig, isPreviewDeployment } from "../lib/site-config";
import { track } from "../lib/track";

type Tags = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

const tags: Tags = (siteConfig as { analyticsTags?: Tags }).analyticsTags ?? {};

type GaWindow = { dataLayer: unknown[]; gtag: (...args: unknown[]) => void };

export function SiteAnalytics({ routePath }: { routePath: string }) {
  const preview = isPreviewDeployment();
  const { ga4, clarity, gtm, cloudflare, plausible } = tags;

  useEffect(() => {
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const ref = document.referrer;
    let referrer: string | undefined;
    try { if (ref) referrer = new URL(ref).hostname !== window.location.hostname ? new URL(ref).hostname : undefined; } catch { referrer = undefined; }
    const entrance = (!ref || !!referrer) && nav?.type !== "reload";
    const source = utmSource();
    void track("page_view", { route: routePath, entrance, ...(referrer ? { referrer } : {}), ...(source ? { utm_source: source } : {}) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routePath]);

  // The owner's tags are loaded only on the production build.
  useEffect(() => {
    if (preview) return;
    const added: HTMLScriptElement[] = [];
    const load = (src: string, attrs: Record<string, string> = {}) => {
      const s = document.createElement("script");
      s.async = true;
      s.src = src;
      for (const [name, value] of Object.entries(attrs)) s.setAttribute(name, value);
      document.head.append(s);
      added.push(s);
    };

    if (ga4) {
      const w = window as unknown as GaWindow;
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("config", ga4);
      load(`https://www.googletagmanager.com/gtag/js?id=${ga4}`);
    }
    if (gtm) {
      const w = window as unknown as { dataLayer: unknown[] };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      load(`https://www.googletagmanager.com/gtm.js?id=${gtm}`);
    }
    if (clarity) {
      const w = window as unknown as { clarity?: Clarity };
      if (!w.clarity) {
        const q: unknown[][] = [];
        const fn = ((...args: unknown[]) => { q.push(args); }) as Clarity;
        fn.q = q;
        w.clarity = fn;
      }
      load(`https://www.clarity.ms/tag/${clarity}`);
    }
    if (cloudflare) load("https://static.cloudflareinsights.com/beacon.min.js", { "data-cf-beacon": JSON.stringify({ token: cloudflare }) });
    if (plausible?.src) {
      // A config value is data, not code: skip anything that is not an https URL
      // rather than hand it to the browser as a script address.
      try {
        if (new URL(plausible.src).protocol === "https:") load(plausible.src, plausible.domain ? { "data-domain": plausible.domain } : {});
      } catch { /* an unparseable address loads nothing */ }
    }

    return () => { for (const s of added) s.remove(); };
  }, [preview, ga4, clarity, gtm, cloudflare, plausible]);

  return null;
}

type Clarity = { q: unknown[][]; (...args: unknown[]): void };

const utmSource = () => new URLSearchParams(window.location.search).get("utm_source")?.slice(0, 100) || "";
