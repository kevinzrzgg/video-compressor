"use client";

// The site's own measurement, mounted once per page by the PageRenderer: it
// reads the tags from lib/site-config.json (analyticsTags) and renders the one
// the owner connected; the visit itself goes to the site's event record through
// the one helper. Nothing is sent while the preview is being crawled by QA's
// robots beyond that first page_view, and never on load for a key action.
import { useEffect } from "react";
import { track } from "@/lib/track";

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
    track("page_view", { route: routePath, entrance, ...(referrer ? { referrer } : {}), ...(utmSource() ? { utm_source: utmSource() } : {}) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routePath]);

  if (preview || !ga4) return clarity ? <ClarityTag id={clarity} /> : null;
  if (!/^G-[A-Z0-9]+$/.test(ga4)) return null;
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} />
      <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');` }} />
      {clarity ? <ClarityTag id={clarity} /> : null}
    </>
  );
}

const utmSource = () => new URLSearchParams(window.location.search).get("utm_source")?.slice(0, 100) || "";

function ClarityTag({ id }: { id: string }) {
  return (
    <script dangerouslySetInnerHTML={{ __html: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${id}");` }} />
  );
}
