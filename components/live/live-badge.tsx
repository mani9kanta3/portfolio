"use client";

import { useChrome } from "@/components/chrome/chrome-provider";

/** "● Live · 1.6s" for a deployed project, from the shared status poll. */
export function LiveBadge({ slug }: { slug: string }) {
  const { status } = useChrome();
  if (typeof status !== "object") return null;
  const s = status.services.find((x) => x.slug === slug);
  if (!s) return null;

  const label =
    s.state === "up" ? (
      <>
        Live · <span className="normal-case">{((s.latencyMs ?? 0) / 1000).toFixed(1)}s</span>
      </>
    ) : s.state === "asleep"
        ? "Asleep, wakes on request"
        : "Down";

  return (
    <span
      title="Checked from this site every minute"
      className={`label badge-in inline-flex items-center gap-1.5 border-2 px-2 py-1 text-[10px] ${
        s.state === "up" ? "border-accent text-accent" : "border-edge text-muted"
      }`}
    >
      <span
        aria-hidden
        className={`inline-block h-1.5 w-1.5 ${
          s.state === "up" ? "animate-pulse bg-accent" : s.state === "asleep" ? "border border-muted" : "bg-muted"
        }`}
      />
      {label}
    </span>
  );
}
