"use client";

import { useEffect, useState } from "react";
import { useChrome } from "./chrome-provider";

const TOKENS = ["--bg", "--surface", "--text", "--text-muted", "--accent", "--divider", "--border"];

function breakpoint(w: number) {
  if (w >= 1536) return "2xl";
  if (w >= 1280) return "xl";
  if (w >= 1024) return "lg";
  if (w >= 768) return "md";
  if (w >= 640) return "sm";
  return "base";
}

/**
 * The Konami easter egg: outlines every layout block with its rendered size,
 * and shows the live design tokens. Built for the kind of reviewer who opens
 * devtools on a portfolio.
 */
export function DebugLayer() {
  const { setDebug } = useChrome();
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const [tokens, setTokens] = useState<[string, string][]>([]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("debug");

    const targets = () =>
      Array.from(
        document.querySelectorAll<HTMLElement>("header, main > section, main > div, main article, footer, figure")
      );

    function label() {
      for (const el of targets()) {
        const r = el.getBoundingClientRect();
        el.dataset.debugSize = `${el.tagName.toLowerCase()} ${Math.round(r.width)}×${Math.round(r.height)}`;
      }
      setVp({ w: window.innerWidth, h: window.innerHeight });
      const cs = getComputedStyle(root);
      setTokens(TOKENS.map((t) => [t, cs.getPropertyValue(t).trim()]));
    }

    label();
    const ro = new ResizeObserver(label);
    targets().forEach((el) => ro.observe(el));
    const mo = new MutationObserver(() => label());
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });

    return () => {
      ro.disconnect();
      mo.disconnect();
      root.classList.remove("debug");
      targets().forEach((el) => delete el.dataset.debugSize);
    };
  }, []);

  return (
    <div className="fixed right-4 top-20 z-[105] w-[230px] border-2 border-accent bg-bg p-4 font-mono text-[11px] text-ink">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-bold text-accent">debug mode</span>
        <button type="button" onClick={() => setDebug(false)} className="text-muted hover:text-accent">
          ✕
        </button>
      </div>
      <div>
        viewport {vp.w}×{vp.h}
      </div>
      <div>breakpoint {breakpoint(vp.w)}</div>
      <div>radius 0 · rules 2px</div>
      <div className="mt-3 space-y-1">
        {tokens.map(([k, v]) => (
          <div key={k} className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 border border-edge" style={{ background: v }} />
            <span className="flex-1">{k}</span>
            <span className="text-muted">{v}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 text-muted">Konami again to exit.</div>
    </div>
  );
}
