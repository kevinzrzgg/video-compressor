"use client";

// The site's own measurement, mounted once per page by the PageRenderer: it
// reads the tags from lib/site-config.json (analyticsTags) and loads the one
// the owner connected; the visit itself goes to the site's event record through
// the one helper. A key action is never reported on load, only when it happens.
import { useEffect } from "react";
import { track } from "../lib/track";

type Props = { tags: Record<string, string | undefined>; routePath: string; preview: boolean };

export function SiteAnalytics({ tags, routePath, preview }: Props) {
  const ga4 = tags.ga4;
  const clarity = tags.clarity;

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
    if (ga4 && /^G-[A-Z0-9]+$/.test(ga4)) {
      const lib = document.createElement("script");
      lib.async = true;
      lib.src = `https://www.googletagmanager.com/gtag/js?id=${ga4}`;
      const init = document.createElement("script");
      init.text = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');`;
      document.head.append(lib, init);
      added.push(lib, init);
    }
    if (clarity && /^[a-z0-9]{8,16}$/i.test(clarity)) {
      type Clarity = { q: unknown[]; (...args: unknown[]): void };
      const w = window as unknown as { clarity?: Clarity };
      if (!w.clarity) {
        const q: unknown[] = [];
        const clarity = ((...args: unknown[]) => { q.push(args); }) as Clarity;
        clarity.q = q;
        w.clarity = clarity;
      }
      const c = document.createElement("script");
      c.async = true;
      c.src = `https://www.clarity.ms/tag/${clarity}`;
      document.head.append(c);
      added.push(c);
    }
    return () => { for (const s of added) s.remove(); };
  }, [ga4, clarity, preview]);

  return null;
}

const utmSource = () => new URLSearchParams(window.location.search).get("utm_source")?.slice(0, 100) || "";
