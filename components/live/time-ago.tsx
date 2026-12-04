"use client";

import { useSyncExternalStore } from "react";

function every30s(cb: () => void) {
  const id = window.setInterval(cb, 30_000);
  return () => window.clearInterval(id);
}

// A coarse clock, so the snapshot only changes when the text would.
const now = () => Math.floor(Date.now() / 30_000) * 30_000;

export function ago(iso: string, at: number) {
  const s = Math.max(0, Math.round((at - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 31) return `${d} ${d === 1 ? "day" : "days"} ago`;
  const mo = Math.round(d / 30.4);
  if (mo < 12) return `${mo} ${mo === 1 ? "month" : "months"} ago`;
  const y = Math.round(mo / 12);
  return `${y} ${y === 1 ? "year" : "years"} ago`;
}

/**
 * "3 days ago", kept current while the page is open. The server renders the
 * plain date, so the first paint is never wrong, just less friendly.
 */
export function TimeAgo({ iso, className }: { iso: string; className?: string }) {
  const at = useSyncExternalStore(every30s, now, () => 0);
  const date = new Date(iso);
  const plain = date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  return (
    <time dateTime={iso} title={date.toUTCString()} className={className} suppressHydrationWarning>
      {at ? ago(iso, at) : plain}
    </time>
  );
}
