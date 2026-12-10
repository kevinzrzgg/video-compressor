"use client";
import { useEffect, useState } from "react";

/** The true count of task_complete events of the last 7 days, from GET /api/_site/results. Renders nothing at 0, on error, or before it is known. */
export function RecentResults() {
  const [count, setCount] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    const controller = new AbortController();
    fetch("/api/_site/results", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!live) return;
        const n = Number(d?.count);
        setCount(Number.isFinite(n) && n > 0 ? n : 0);
      })
      .catch(() => undefined);
    return () => {
      live = false;
      controller.abort();
    };
  }, []);
  if (!count) return null;
  return (
    <p className="vc-lede vc-recent-results" data-tool-output="recent-results">
      {count.toLocaleString("en-US")} {count === 1 ? "video" : "videos"} compressed in the last 7 days.
    </p>
  );
}
