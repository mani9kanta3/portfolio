"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts a number up the first time it scrolls into view. The server renders
 * the final value, so crawlers, no-JS visitors and reduced-motion users see
 * the real number. Numbers already on screen at load are left alone, so
 * nothing flickers above the fold.
 */
export function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const m = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
    const el = ref.current;
    if (!m || !el || Number(m[1]) === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return;

    const target = Number(m[1]);
    const rest = m[2];
    const decimals = m[1].includes(".") ? m[1].split(".")[1].length : 0;
    const fmt = (n: number) => n.toFixed(decimals) + rest;
    setShown(fmt(0));

    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const dur = 900;
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          setShown(t === 1 ? value : fmt(target * eased));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref} aria-label={value}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}
