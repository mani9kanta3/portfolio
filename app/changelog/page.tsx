import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import changelog from "@/lib/changelog.json";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Every change to manikanta.tech, generated from the git history at build time.",
  alternates: { canonical: "/changelog" },
};

type Entry = { sha: string; date: string; subject: string; body: string[] };

const REPO = "https://github.com/mani9kanta3/portfolio";

export default function Changelog() {
  const entries = changelog as Entry[];
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="border-b-2 border-divider px-5 py-14 sm:px-14">
          <div className="label mb-6 font-mono text-muted">$ git log --no-merges</div>
          <h1 className="display text-[clamp(44px,8vw,88px)] tracking-[-0.045em]">Changelog</h1>
          <p className="mt-6 max-w-[60ch] text-lg text-muted">
            Generated from this site&apos;s git history on every build. The commit messages explain why a change was
            made, not only what changed, because that is the part worth reading later.
          </p>
        </section>

        <ol>
          {entries.map((e) => (
            <li key={e.sha} className="grid border-b-2 border-edge lg:grid-cols-[260px_1fr]">
              <div className="px-5 pt-8 sm:px-14 lg:border-r-2 lg:border-edge lg:pb-8">
                <a
                  href={`${REPO}/commit/${e.sha}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sm text-accent hover:text-accent-hover"
                >
                  {e.sha.slice(0, 7)} ↗
                </a>
                <div className="label mt-2 text-muted">
                  {new Date(e.date).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    timeZone: "Asia/Kolkata",
                  })}
                </div>
              </div>
              <div className="px-5 pb-8 pt-4 sm:px-14 lg:pt-8">
                <h2 className="text-xl font-bold tracking-[-0.02em]">{e.subject}</h2>
                {e.body.length > 0 && (
                  <div className="mt-3 max-w-[74ch] space-y-3 text-base text-muted">
                    {e.body.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </main>
      <SiteFooter />
    </>
  );
}
