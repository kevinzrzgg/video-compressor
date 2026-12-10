// The site's one measurement helper (owner-accounts.md, Events): every visit
// and key action goes through track() at the moment it happens: to
// window.__shipsiteEvents, to the analytics the page loads, and to the site's
// own event record, POST /api/_site/events.
import { siteConfig } from "./site-config";

export type TrackProps = Record<string, string | number | boolean | null | undefined>;

export const EVENTS = [
  "page_view", "file_picked", "task_start", "task_complete", "task_error", "fit_miss", "tool_job",
  "export", "price_view", "upgrade_click", "checkout", "checkout_expired", "first_paid_use",
] as const;
export type EventName = (typeof EVENTS)[number];

/** Id of this page load's tool attempt: in memory only, never stored on the device. */
export const attemptId = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");

declare global {
  interface Window {
    __shipsiteEvents?: { name: string; path: string; at: string }[];
    gtag?: (...args: unknown[]) => void;
    plausible?: (name: string, opts?: { props: TrackProps }) => void;
    clarity?: { q?: unknown[] } & ((...args: unknown[]) => void);
  }
}

const hex = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, "0")).join("");
// The visit's id for the tab: sent only in the "session" mode (runtimePrivacy.analytics).
let visitId = "";
function sid(): string {
  if ((siteConfig.runtimePrivacy?.analytics ?? "aggregate") !== "session") return "";
  visitId ||= hex(8);
  return visitId;
}

export function track(name: EventName, props: TrackProps = {}): void {
  if (typeof window === "undefined") return;
  const path = window.location.pathname;
  const at = new Date().toISOString();
  try {
    (window.__shipsiteEvents ||= []).push({ name, path, at });
    // The analytics platforms the page loads (production only, see SiteAnalytics).
    if ((siteConfig.runtimePrivacy?.analytics ?? "aggregate") !== "off") {
      try { window.gtag?.("event", name, props); } catch { /* optional */ }
      try { window.plausible?.(name, { props }); } catch { /* optional */ }
      try { window.clarity?.("event", name); window.clarity?.("set", "funnel_step", name); } catch { /* optional */ }
    }
    // The build the visit comes from: preview or production, so the record can be read per environment.
    const environment = process.env.NEXT_PUBLIC_BUILD_ENV === "production" ? "production" : "preview";
    const body = JSON.stringify({ name, path, props: { environment, ...props }, sid: sid() });
    const url = "/api/_site/events";
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      navigator.sendBeacon(url, new Blob([body], { type: "application/json" }));
      return;
    }
    void fetch(url, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true })
      .then((r) => r.body?.cancel())
      .catch(() => undefined);
  } catch {
    // Measurement never gets in the way of the tool.
  }
}
