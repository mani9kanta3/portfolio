"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { VISIBLE_PROJECTS } from "@/lib/projects";
import { CONTACT, RESUMES } from "@/lib/profile";
import { toggleTheme } from "@/lib/theme";
import { useChrome } from "./chrome-provider";

type Command = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  keywords?: string;
  run: () => void;
};

function score(cmd: Command, q: string) {
  if (!q) return 1;
  const hay = `${cmd.label} ${cmd.group} ${cmd.keywords ?? ""}`.toLowerCase();
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.every((w) => hay.includes(w))) return 0;
  // Prefer matches at the start of the label.
  return cmd.label.toLowerCase().startsWith(words[0]) ? 2 : 1;
}

export function CommandPalette() {
  const router = useRouter();
  const { close, go, open, setDebug, notify } = useChrome();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const commands = useMemo<Command[]>(() => {
    const ext = (href: string) => () => window.open(href, "_blank", "noopener,noreferrer");
    return [
      { id: "work", group: "Go to", label: "Selected work", hint: "g w", run: () => go("work") },
      { id: "exp", group: "Go to", label: "Experience", hint: "g e", run: () => go("experience") },
      { id: "stack", group: "Go to", label: "Stack", hint: "g s", run: () => go("stack") },
      { id: "about", group: "Go to", label: "About", hint: "g a", run: () => go("about") },
      { id: "contact", group: "Go to", label: "Contact", hint: "g c", run: () => go("contact") },
      ...VISIBLE_PROJECTS.map((p) => ({
        id: `p-${p.slug}`,
        group: "Case studies",
        label: p.title,
        hint: p.kicker,
        keywords: `${p.slug} ${p.tags.join(" ")}`,
        run: () => router.push(`/work/${p.slug}`),
      })),
      ...RESUMES.map((r) => ({
        id: `cv-${r.key}`,
        group: "Résumé",
        label: `Résumé, ${r.label}`,
        hint: "PDF",
        keywords: "cv resume download pdf",
        run: ext(r.href),
      })),
      {
        id: "email",
        group: "Contact",
        label: "Copy email address",
        hint: CONTACT.email,
        keywords: "mail",
        run: () => {
          navigator.clipboard
            ?.writeText(CONTACT.email)
            .then(() => notify("Email copied"))
            .catch(() => (window.location.href = `mailto:${CONTACT.email}`));
        },
      },
      { id: "gh", group: "Contact", label: "GitHub", hint: "↗", keywords: "code repos", run: ext(CONTACT.github) },
      { id: "li", group: "Contact", label: "LinkedIn", hint: "↗", run: ext(CONTACT.linkedin) },
      { id: "theme", group: "Site", label: "Toggle theme", hint: "t", keywords: "dark light mode", run: () => toggleTheme() },
      { id: "term", group: "Site", label: "Open terminal", hint: "`", keywords: "shell cli console", run: () => open("terminal") },
      { id: "help", group: "Site", label: "Keyboard shortcuts", hint: "?", keywords: "keys help", run: () => open("help") },
      { id: "debug", group: "Site", label: "Toggle debug grid", hint: "↑↑↓↓←→←→ba", keywords: "konami layout outline", run: () => setDebug((d) => !d) },
      { id: "log", group: "Site", label: "Changelog", hint: "/changelog", keywords: "git history commits", run: () => router.push("/changelog") },
      { id: "colo", group: "Site", label: "Colophon, how this site is built", hint: "/colophon", keywords: "built stack fonts", run: () => router.push("/colophon") },
      { id: "src", group: "Site", label: "Source code of this site", hint: "↗", keywords: "github repo", run: ext("https://github.com/mani9kanta3/portfolio") },
    ];
  }, [go, notify, open, router, setDebug]);

  const results = useMemo(
    () =>
      commands
        .map((c) => ({ c, s: score(c, q) }))
        .filter((r) => r.s > 0)
        .sort((a, b) => b.s - a.s)
        .map((r) => r.c),
    [commands, q]
  );

  useEffect(() => {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function run(cmd: Command | undefined) {
    if (!cmd) return;
    // Panels opened by a command replace the palette rather than stacking.
    if (cmd.id !== "term" && cmd.id !== "help") close();
    cmd.run();
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      run(results[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  }

  return (
    <div className="fixed inset-0 z-[110] bg-black/55" onMouseDown={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onMouseDown={(e) => e.stopPropagation()}
        className="mx-auto mt-[12vh] w-[calc(100%-32px)] max-w-[620px] border-2 border-divider bg-bg shadow-[8px_8px_0_0_var(--accent)]"
      >
        <div className="flex items-center gap-3 border-b-2 border-edge px-4">
          <span aria-hidden className="font-mono text-accent">
            &gt;
          </span>
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            placeholder="Type a command or search"
            aria-label="Search commands"
            aria-controls="palette-list"
            aria-activedescendant={results[active] ? `cmd-${results[active].id}` : undefined}
            className="w-full bg-transparent py-4 text-base text-ink outline-none placeholder:text-muted"
          />
          <kbd className="label shrink-0 border-2 border-edge px-1.5 py-0.5 text-[10px] text-muted">esc</kbd>
        </div>

        <ul ref={listRef} id="palette-list" role="listbox" className="max-h-[min(52vh,420px)] overflow-y-auto py-2">
          {results.length === 0 && (
            <li className="px-4 py-6 text-sm text-muted">
              No match. Try <span className="font-mono">resume</span>, <span className="font-mono">sql</span> or{" "}
              <span className="font-mono">theme</span>.
            </li>
          )}
          {results.map((cmd, i) => {
            const header = !q && (i === 0 || results[i - 1].group !== cmd.group) ? cmd.group : null;
            return (
              <li key={cmd.id}>
                {header && <div className="label px-4 pb-1.5 pt-3 text-[10px] text-muted">{header}</div>}
                <div
                  id={`cmd-${cmd.id}`}
                  role="option"
                  aria-selected={i === active}
                  data-index={i}
                  onMouseMove={() => setActive(i)}
                  onClick={() => run(cmd)}
                  className={[
                    "flex cursor-pointer items-center justify-between gap-4 border-l-4 px-4 py-2.5 text-[15px]",
                    i === active ? "border-accent bg-surface text-ink" : "border-transparent text-muted",
                  ].join(" ")}
                >
                  <span className="truncate font-semibold">{cmd.label}</span>
                  {cmd.hint && <span className="shrink-0 truncate font-mono text-xs text-muted">{cmd.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>

        <div className="label flex gap-5 border-t-2 border-edge px-4 py-2.5 text-[10px] text-muted">
          <span>↑↓ move</span>
          <span>↵ run</span>
          <span className="ml-auto">{results.length} commands</span>
        </div>
      </div>
    </div>
  );
}
