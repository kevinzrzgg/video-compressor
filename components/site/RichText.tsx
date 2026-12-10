import type { ReactNode } from "react";

/**
 * Inline markup from approved copy, for pages that print a frozen string as a bare expression:
 * each [label](/path/) becomes a real link and **bold** becomes <strong>.
 * Returns a string when the copy carries no markup, so it can sit inside any element.
 */
export function renderCopy(text: string | undefined | null): ReactNode {
  if (!text) return "";
  if (!/[\[*]/.test(text)) return text;
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(m[1] ? <a key={i++} href={m[2]}>{m[1]}</a> : <strong key={i++}>{m[3]}</strong>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

/** Inline links from approved copy: "a [Pro plan](/pricing/) keeps correcting" becomes a real link inside the sentence. */
export function RichText({ text }: { text: string }) {
  return <>{renderCopy(text)}</>;
}
