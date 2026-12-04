import Link from "next/link";
import { getActivity } from "@/lib/github";
import { TimeAgo } from "./time-ago";

/**
 * Recent commits across the featured repos, live from GitHub. Server
 * rendered and refreshed every ten minutes; hidden if GitHub is unreachable.
 */
export async function Activity() {
  const { commits, repos } = await getActivity();
  if (!commits.length) return null;

  const active = repos.filter((r) => r.pushedAt).sort((a, b) => b.pushedAt!.localeCompare(a.pushedAt!));

  return (
    <section id="activity" aria-labelledby="activity-title" className="grid border-b-2 border-divider lg:grid-cols-[340px_1fr]">
      <div className="px-5 py-12 sm:px-14 lg:border-r-2 lg:border-edge">
        <div className="label mb-6 flex items-center gap-2.5 text-accent">
          <span aria-hidden className="inline-block h-2 w-2 animate-pulse bg-accent" />
          Live from GitHub
        </div>
        <h2 id="activity-title" className="display max-w-[12ch] text-[clamp(30px,4vw,44px)]">
          What I shipped lately
        </h2>
        <p className="mt-5 max-w-[36ch] text-base text-muted">
          The latest commits across the projects on this page, refreshed every ten minutes.
        </p>
        <ul className="mt-8 space-y-2.5">
          {active.map((r) => (
            <li key={r.repo} className="flex items-baseline justify-between gap-4 text-sm">
              {r.slug ? (
                <Link href={`/work/${r.slug}`} className="truncate font-semibold hover:text-accent">
                  {r.project}
                </Link>
              ) : (
                <span className="truncate font-semibold">{r.project}</span>
              )}
              <TimeAgo iso={r.pushedAt!} className="shrink-0 font-mono text-xs text-muted" />
            </li>
          ))}
        </ul>
      </div>

      <ol className="font-mono text-[13px]">
        {commits.map((c, i) => (
          <li
            key={c.sha}
            className={`reveal grid grid-cols-[1fr_auto] gap-x-5 gap-y-1 px-5 py-4 sm:px-10 md:grid-cols-[110px_215px_1fr_auto] md:items-baseline ${
              i ? "border-t border-edge" : "border-t-2 border-edge lg:border-t-0"
            }`}
          >
            <TimeAgo iso={c.date} className="order-3 text-xs text-muted md:order-none" />
            <span className="order-1 truncate font-sans text-xs font-bold uppercase tracking-[0.12em] text-accent md:order-none">
              {c.project}
            </span>
            <span className="order-4 col-span-2 text-ink md:order-none md:col-span-1">{c.message}</span>
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="order-2 text-right text-xs text-muted hover:text-accent md:order-none"
            >
              {c.sha.slice(0, 7)} ↗
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
