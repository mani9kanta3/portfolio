"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { VISIBLE_PROJECTS, TRACK_LABEL } from "@/lib/projects";
import { CONTACT, RESUMES, STACK } from "@/lib/profile";
import { setTheme, toggleTheme } from "@/lib/theme";
import changelog from "@/lib/changelog.json";
import { useChrome } from "./chrome-provider";

type Line = { kind: "in" | "out" | "err" | "dim" | "accent"; text: string; href?: string };

const PROMPT = "visitor@manikanta.tech:~$";

const COMMANDS: Record<string, string> = {
  help: "list commands",
  whoami: "who built this",
  ls: "list projects",
  cat: "cat <project>  read a project",
  open: "open <project|github|linkedin|changelog>",
  eval: "eval [sql|scholarship]  latest published eval scores",
  status: "health of every deployed project",
  stack: "what I work with",
  contact: "how to reach me",
  resume: "resume [ai|software]  open a résumé",
  git: "git log  recent commits to this site",
  theme: "theme [light|dark]",
  date: "time in Hyderabad",
  debug: "toggle the layout debug grid",
  history: "commands you have run",
  clear: "clear the screen",
  exit: "close the terminal",
};

const SLUGS = VISIBLE_PROJECTS.map((p) => p.slug);

function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
  return dp[a.length][b.length];
}

function closest(word: string, options: string[]) {
  let best = "";
  let d = Infinity;
  for (const o of options) {
    const dist = levenshtein(word, o);
    if (dist < d) {
      d = dist;
      best = o;
    }
  }
  return d <= 2 ? best : null;
}

function findProject(arg: string) {
  const a = arg.toLowerCase();
  return VISIBLE_PROJECTS.find((p) => p.slug === a || p.slug.startsWith(a) || p.title.toLowerCase().startsWith(a));
}

const pct = (n: number | null | undefined) => (n == null ? "n/a" : `${(n * 100).toFixed(1)}%`);
const dec = (n: number | null | undefined) => (n == null ? "n/a" : n.toFixed(3));

export function Terminal() {
  const router = useRouter();
  const { close, status, setDebug, build } = useChrome();
  const [lines, setLines] = useState<Line[]>([
    { kind: "accent", text: "manikanta.tech shell. Read-only, like the SQL agent." },
    { kind: "dim", text: `build ${build.shortSha}. Type 'help' to start, Tab to complete, Esc to close.` },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  function exec(raw: string): Line[] {
    const [cmd = "", ...args] = raw.trim().split(/\s+/);
    const arg = args.join(" ");
    const out = (text: string, href?: string): Line => ({ kind: "out", text, href });
    const dim = (text: string): Line => ({ kind: "dim", text });
    const err = (text: string): Line => ({ kind: "err", text });

    switch (cmd.toLowerCase()) {
      case "":
        return [];
      case "help":
        return Object.entries(COMMANDS).map(([k, v]) => out(`${k.padEnd(9)} ${v.startsWith(k) ? v.slice(k.length).trim() : v}`));
      case "whoami":
        return [
          out(`${CONTACT.name}. AI and full stack engineer, ${CONTACT.city}.`),
          out("B.E. Computer Science (AI & ML), Chandigarh University, 2025."),
          dim("Builds systems, then measures them. Open to roles."),
        ];
      case "ls":
      case "projects":
        return VISIBLE_PROJECTS.map((p) =>
          out(`${p.slug.padEnd(22)} ${TRACK_LABEL[p.track].padEnd(11)} ${p.title}`, `/work/${p.slug}`)
        );
      case "cat": {
        if (!arg) return [err("cat: which project? Try 'ls'.")];
        const p = findProject(arg);
        if (!p) {
          const s = closest(arg, SLUGS);
          return [err(`cat: ${arg}: no such project.${s ? ` Did you mean '${s}'?` : ""}`)];
        }
        return [
          { kind: "accent", text: `# ${p.title}  (${p.kicker})` },
          out(p.summary),
          ...p.metrics.map((m) => out(`  ${m.value.padStart(6)}  ${m.label}`)),
          ...(p.repo ? [out(`  repo  ${p.repo}`, p.repo)] : []),
          ...(p.live ? [out(`  live  ${p.live}`, p.live)] : []),
          dim(`Full case study: open ${p.slug}`),
        ];
      }
      case "open": {
        const a = arg.toLowerCase();
        const targets: Record<string, string> = {
          github: CONTACT.github,
          linkedin: CONTACT.linkedin,
          source: "https://github.com/mani9kanta3/portfolio",
        };
        if (targets[a]) {
          window.open(targets[a], "_blank", "noopener,noreferrer");
          return [dim(`opening ${targets[a]}`)];
        }
        if (a === "changelog" || a === "colophon") {
          close();
          router.push(`/${a}`);
          return [];
        }
        const p = arg ? findProject(arg) : undefined;
        if (!p) return [err(`open: ${arg || "?"}: not found. Try a slug from 'ls', or github, linkedin, changelog.`)];
        close();
        router.push(`/work/${p.slug}`);
        return [];
      }
      case "eval": {
        if (status === "loading") return [dim("eval: still fetching. Try again in a second.")];
        if (status === "error") return [err("eval: the status endpoint did not answer.")];
        const which = arg.toLowerCase();
        const res: Line[] = [];
        if (!which || which.startsWith("sql")) {
          const s = status.evals.sql;
          if (!s) res.push(err("sql: eval endpoint asleep or unreachable."));
          else {
            res.push({ kind: "accent", text: `# SQL Analyst Agent, run ${s.runAt.slice(0, 10)}, ${s.model}` });
            res.push(out(`  execution accuracy  ${pct(s.executionAccuracy)}  (${s.questions} questions, result sets compared)`));
            for (const [k, v] of Object.entries(s.byCategory)) res.push(out(`  ${k.padEnd(18)}  ${v.correct}/${v.n}`));
            res.push(out(`  rescued by repair   ${s.rescued}/${s.firstAttemptFailures}`));
            res.push(out(`  false refusals      ${s.falseRefusals}`));
            res.push(out(`  median latency      ${(s.medianLatencyMs / 1000).toFixed(1)}s`));
          }
        }
        if (!which || which.startsWith("sch")) {
          const runs = status.evals.scholarship;
          if (!runs) res.push(err("scholarship: eval endpoint asleep or unreachable."));
          else {
            res.push({ kind: "accent", text: "# Scholarship Assistant, published runs" });
            res.push(dim("  id  date        set       config                 overall  threshold  invented"));
            for (const r of runs)
              res.push(
                out(
                  `  ${String(r.id).padEnd(3)} ${r.runAt.slice(0, 10)}  ${r.questionSet.padEnd(8).slice(0, 8)}  ${r.name.padEnd(21).slice(0, 21)}  ${dec(r.overall).padEnd(7)}  ${dec(r.threshold).padEnd(9)}  ${dec(r.invented)}`
                )
              );
          }
        }
        if (!res.length) return [err(`eval: unknown target '${arg}'. Use sql or scholarship.`)];
        return res;
      }
      case "status":
      case "health": {
        if (status === "loading") return [dim("status: still fetching.")];
        if (status === "error") return [err("status: the status endpoint did not answer.")];
        return [
          dim(`checked ${new Date(status.checkedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST, cached 5 min`),
          ...status.services.map((s) => {
            const extra = s.checks
              ? "  " +
                Object.entries(s.checks)
                  .map(([k, v]) => `${k}=${v}`)
                  .join(" ")
              : "";
            return {
              kind: s.state === "up" ? "out" : s.state === "asleep" ? "dim" : "err",
              text: `  ${s.state.padEnd(7)} ${s.slug.padEnd(22)} ${s.latencyMs ?? "?"}ms${extra}`,
            } as Line;
          }),
          dim("'asleep' means a free-tier instance that wakes on the first request."),
        ];
      }
      case "stack":
        return STACK.flatMap((g) => [{ kind: "accent", text: g.group } as Line, out(`  ${g.items.join(", ")}`)]);
      case "contact":
        return [
          out(`email     ${CONTACT.email}`, `mailto:${CONTACT.email}`),
          out(`phone     ${CONTACT.phone}`, CONTACT.phoneHref),
          out(`github    ${CONTACT.github}`, CONTACT.github),
          out(`linkedin  ${CONTACT.linkedin}`, CONTACT.linkedin),
        ];
      case "resume":
      case "cv": {
        const r = RESUMES.find((x) => x.key === arg.toLowerCase()) ?? (arg ? undefined : RESUMES[0]);
        if (!r) return [err(`resume: '${arg}' not found. Use ai or software.`)];
        window.open(r.href, "_blank", "noopener,noreferrer");
        return [dim(`opening ${r.label} résumé`)];
      }
      case "git":
        if (args[0] !== "log") return [err(`git: only 'git log' works here. This is a read-only clone.`)];
        return (changelog as { sha: string; date: string; subject: string }[])
          .slice(0, 12)
          .map((c) => out(`${c.sha.slice(0, 7)}  ${c.date.slice(0, 10)}  ${c.subject}`, `${build.repo}/commit/${c.sha}`));
      case "theme":
        if (arg === "light" || arg === "dark") setTheme(arg);
        else return [dim(`theme: now ${toggleTheme()}`)];
        return [dim(`theme: now ${arg}`)];
      case "date":
        return [out(new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "short" }) + " IST")];
      case "debug":
        setDebug((d) => !d);
        return [dim("debug grid toggled. The Konami code does the same.")];
      case "history":
        return history.length ? history.map((h, i) => out(`${String(i + 1).padStart(4)}  ${h}`)) : [dim("no history yet")];
      case "echo":
        return [out(arg)];
      case "pwd":
        return [out("/home/visitor")];
      case "sudo":
        if (arg.replace(/\s+/g, "-").toLowerCase() === "hire-me") {
          window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Interview with Manikanta")}`;
          return [
            { kind: "accent", text: "[sudo] permission granted." },
            out("Opening your mail client."),
          ];
        }
        return [err("sudo: the only command allowed here is 'sudo hire-me'.")];
      case "rm":
        return [err("rm: refused. This shell holds a read-only credential, same as my SQL agent.")];
      case "drop":
      case "delete":
      case "update":
      case "insert":
        return [err(`${cmd}: rejected by the validator before it reached anything. 42501, never repaired.`)];
      case "vim":
      case "vi":
      case "nano":
      case "emacs":
        return [dim(`${cmd}: no editor here. You are safe. Type 'exit' anyway.`)];
      case "exit":
      case "quit":
        close();
        return [];
      default: {
        const s = closest(cmd.toLowerCase(), [...Object.keys(COMMANDS), "projects", "health", "cv"]);
        return [err(`command not found: ${cmd}.${s ? ` Did you mean '${s}'?` : " Type 'help'."}`)];
      }
    }
  }

  function submit() {
    const raw = input;
    setInput("");
    setCursor(-1);
    if (raw.trim()) setHistory((h) => [...h, raw.trim()]);
    if (raw.trim() === "clear") {
      setLines([]);
      return;
    }
    const result = exec(raw);
    setLines((l) => [...l, { kind: "in", text: raw }, ...result]);
  }

  function complete() {
    const parts = input.split(/\s+/);
    if (parts.length === 1) {
      const m = Object.keys(COMMANDS).filter((c) => c.startsWith(parts[0]));
      if (m.length === 1) setInput(m[0] + " ");
      else if (m.length > 1) setLines((l) => [...l, { kind: "dim", text: m.join("  ") }]);
      return;
    }
    const pool =
      parts[0] === "eval"
        ? ["sql", "scholarship"]
        : parts[0] === "resume"
          ? ["ai", "software"]
          : parts[0] === "theme"
            ? ["light", "dark"]
            : parts[0] === "open"
              ? [...SLUGS, "github", "linkedin", "changelog", "colophon"]
              : SLUGS;
    const last = parts[parts.length - 1];
    const m = pool.filter((s) => s.startsWith(last));
    if (m.length === 1) setInput([...parts.slice(0, -1), m[0]].join(" "));
    else if (m.length > 1) setLines((l) => [...l, { kind: "dim", text: m.join("  ") }]);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "Escape" || (e.key === "`" && !input)) {
      e.preventDefault();
      close();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      const next = cursor === -1 ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setInput(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (cursor === -1) return;
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(-1);
        setInput("");
      } else {
        setCursor(next);
        setInput(history[next]);
      }
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  }

  const color: Record<Line["kind"], string> = {
    in: "text-ink",
    out: "text-ink/85",
    err: "text-accent",
    dim: "text-muted",
    accent: "text-accent font-bold",
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Terminal"
      className="fixed inset-x-0 bottom-0 z-[110] flex h-[min(62vh,560px)] flex-col border-t-2 border-divider bg-bg shadow-[0_-8px_0_0_var(--accent)] md:bottom-8"
      onMouseDown={() => inputRef.current?.focus()}
    >
      <div className="label flex items-center gap-4 border-b-2 border-edge px-4 py-2 text-[10px] text-muted sm:px-6">
        <span className="text-accent">● terminal</span>
        <span className="hidden sm:inline">tab completes · ↑ history · ctrl l clears</span>
        <button type="button" onClick={close} className="ml-auto text-muted hover:text-accent">
          esc ✕
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-[1.6] sm:px-6" aria-live="polite">
        {lines.map((l, i) => (
          <div key={i} className={`whitespace-pre-wrap break-words ${color[l.kind]}`}>
            {l.kind === "in" ? (
              <>
                <span className="text-accent">{PROMPT}</span> {l.text}
              </>
            ) : l.href ? (
              <a
                href={l.href}
                target={l.href.startsWith("/") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="hover:text-accent hover:underline"
                onClick={(e) => {
                  if (l.href!.startsWith("/")) {
                    e.preventDefault();
                    close();
                    router.push(l.href!);
                  }
                }}
              >
                {l.text}
              </a>
            ) : (
              l.text
            )}
          </div>
        ))}
        <div ref={endRef} className="flex items-center gap-2">
          <label htmlFor="term-input" className="shrink-0 text-accent">
            {PROMPT}
          </label>
          <input
            id="term-input"
            ref={inputRef}
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-ink caret-accent outline-none"
          />
        </div>
      </div>
    </div>
  );
}
