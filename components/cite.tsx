"use client";

import { useEffect, useRef } from "react";
import type { Source } from "@/lib/projects";

/**
 * A small "src" marker beside a number. Opens a popover with where the figure
 * comes from. Built on <details>, so it works before JavaScript loads; the
 * script only adds close-on-outside-click and Escape.
 */
export function Cite({ source, align = "left" }: { source?: Source; align?: "left" | "right" }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pop = useRef<HTMLDivElement>(null);

  // Keep the popover inside the viewport on narrow screens.
  function onToggle() {
    const el = pop.current;
    if (!el || !ref.current?.open) return;
    el.style.transform = "";
    const r = el.getBoundingClientRect();
    const margin = 12;
    let dx = 0;
    if (r.right > window.innerWidth - margin) dx = window.innerWidth - margin - r.right;
    if (r.left + dx < margin) dx = margin - r.left;
    if (dx) el.style.transform = `translateX(${Math.round(dx)}px)`;
  }

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    function onDoc(e: MouseEvent) {
      if (el && el.open && !el.contains(e.target as Node)) el.open = false;
    }
    function onKey(e: KeyboardEvent) {
      if (el && el.open && e.key === "Escape") {
        el.open = false;
        el.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  if (!source) return null;

  return (
    <details ref={ref} onToggle={onToggle} className="cite relative inline-block align-top">
      <summary
        className="label cursor-pointer list-none border border-edge px-1 py-px text-[9px] tracking-[0.12em] text-muted transition-colors hover:border-accent hover:text-accent [&::-webkit-details-marker]:hidden"
        aria-label={`Source: ${source.label}`}
      >
        src
      </summary>
      <div
        ref={pop}
        className={`absolute top-full z-30 mt-2 w-[min(280px,80vw)] border-2 border-divider bg-bg p-3.5 text-left shadow-[4px_4px_0_0_var(--accent)] ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        <div className="label mb-1.5 text-[9px] text-accent">Source</div>
        <div className="text-sm font-semibold normal-case leading-snug tracking-normal text-ink">{source.label}</div>
        {source.note && <p className="mt-1.5 text-xs normal-case leading-snug tracking-normal text-muted">{source.note}</p>}
        {source.href && (
          <a
            href={source.href}
            target="_blank"
            rel="noopener noreferrer"
            className="label mt-2.5 inline-block text-[10px] text-accent hover:text-accent-hover"
          >
            Check it ↗
          </a>
        )}
      </div>
    </details>
  );
}
