"use client";

import { useEffect } from "react";
import { useChrome } from "./chrome-provider";

const GROUPS: { title: string; keys: [string, string][] }[] = [
  {
    title: "Anywhere",
    keys: [
      ["Ctrl K  /  ⌘ K", "Command palette"],
      ["/", "Command palette"],
      ["`", "Terminal"],
      ["t", "Toggle theme"],
      ["?", "This list"],
      ["esc", "Close a panel"],
    ],
  },
  {
    title: "Go to",
    keys: [
      ["g w", "Work"],
      ["g e", "Experience"],
      ["g s", "Stack"],
      ["g a", "About"],
      ["g c", "Contact"],
      ["g h", "Top"],
    ],
  },
  {
    title: "On the home page",
    keys: [
      ["j", "Next project"],
      ["k", "Previous project"],
    ],
  },
  {
    title: "Hidden",
    keys: [["↑ ↑ ↓ ↓ ← → ← → b a", "Layout debug grid"]],
  },
];

export function HelpOverlay() {
  const { close } = useChrome();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" || e.key === "?") {
        e.preventDefault();
        close();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <div className="fixed inset-0 z-[110] bg-black/55" onMouseDown={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
        onMouseDown={(e) => e.stopPropagation()}
        className="mx-auto mt-[10vh] max-h-[80vh] w-[calc(100%-32px)] max-w-[640px] overflow-y-auto border-2 border-divider bg-bg shadow-[8px_8px_0_0_var(--accent)]"
      >
        <div className="flex items-baseline justify-between border-b-2 border-edge px-6 py-4">
          <h2 id="help-title" className="label text-accent">
            Keyboard shortcuts
          </h2>
          <button type="button" autoFocus onClick={close} className="label text-[10px] text-muted hover:text-accent">
            esc ✕
          </button>
        </div>
        <div className="grid sm:grid-cols-2">
          {GROUPS.map((g, gi) => (
            <div
              key={g.title}
              className={[
                "border-edge px-6 py-5",
                gi > 0 ? "border-t-2 sm:border-t-0" : "",
                gi >= 2 ? "sm:border-t-2" : "",
                gi % 2 === 0 ? "sm:border-r-2" : "",
              ].join(" ")}
            >
              <h3 className="label mb-3 text-[10px] text-muted">{g.title}</h3>
              <dl className="space-y-2">
                {g.keys.map(([k, v]) => (
                  <div key={k + v} className="flex items-center justify-between gap-4 text-sm">
                    <dt className="text-ink">{v}</dt>
                    <dd>
                      <kbd className="whitespace-nowrap border-2 border-edge px-1.5 py-0.5 font-mono text-xs text-muted">
                        {k}
                      </kbd>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
