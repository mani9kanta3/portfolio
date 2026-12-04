"use client";

import { useRef } from "react";

/**
 * The portrait panel reacts to the pointer: the grid paper drifts, the ring
 * leans the other way, and the 64px cell under the cursor lights up. All of it
 * runs through CSS variables, so React never re-renders on mouse move.
 */
export function Portrait({ children, footer }: { children: React.ReactNode; footer: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--px", ((x / r.width - 0.5) * 2).toFixed(3));
    el.style.setProperty("--py", ((y / r.height - 0.5) * 2).toFixed(3));
    el.style.setProperty("--cx", `${Math.floor(x / 64) * 64}px`);
    el.style.setProperty("--cy", `${Math.floor(y / 64) * 64}px`);
    el.dataset.hover = "1";
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--px", "0");
    el.style.setProperty("--py", "0");
    delete el.dataset.hover;
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="portrait relative flex min-h-[420px] items-center justify-center overflow-hidden border-t-2 border-edge pb-14 lg:min-h-[640px] lg:border-l-2 lg:border-t-0"
    >
      <div aria-hidden className="portrait-grid grid-paper absolute -inset-16" />
      <div aria-hidden className="portrait-cell absolute left-0 top-0 h-16 w-16 bg-accent" />
      {children}
      {footer}
    </div>
  );
}
