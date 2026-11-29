import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Colophon",
  description: "How manikanta.tech is built: stack, type, colour, and the rules the design keeps.",
  alternates: { canonical: "/colophon" },
};

const ROWS: { k: string; v: React.ReactNode }[] = [
  { k: "Framework", v: "Next.js 16, App Router, React 19, TypeScript. Every page is static; two small route handlers do the live work." },
  { k: "Styling", v: "Tailwind CSS v4, configured in CSS. No component library." },
  { k: "Type", v: "Archivo, served by next/font. Uppercase labels are tracked wide, headings tracked tight, figures tabular so numbers never jitter." },
  {
    k: "Colour",
    v: "Two themes from one set of tokens. One accent, burnt orange, used for the number that matters most and almost nothing else.",
  },
  { k: "Rules", v: "Radius 0 everywhere. 2px rules between sections, hairlines inside them. Flush left, never centred." },
  { k: "Icons", v: "A handful of Lucide paths, inlined on currentColor, with square line caps to match the grid." },
  {
    k: "Live data",
    v: "/api/status reads each project's own health and eval endpoints, cached for five minutes, so a sleeping free-tier API never slows a page. /api/eligibility proxies the scholarship filter with validation and a rate limit.",
  },
  {
    k: "Numbers",
    v: "Every metric carries a source marker. Click src next to any figure to see where it came from and check it.",
  },
  {
    k: "Motion",
    v: "Scroll reveals are pure CSS view timelines. Titles morph between the work list and the case study with the View Transitions API. All of it switches off under prefers-reduced-motion.",
  },
  { k: "Hosting", v: "Vercel, deployed on every push to main. The projects run on Vercel, Render and Neon." },
  {
    k: "Hidden",
    v: (
      <>
        A command palette (Ctrl K), a read-only terminal (`), keyboard navigation (?), and one more thing for people who
        remember a certain code.
      </>
    ),
  },
];

export default function Colophon() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="border-b-2 border-divider px-5 py-14 sm:px-14">
          <div className="label mb-6 text-muted">Colophon</div>
          <h1 className="display max-w-[14ch] text-[clamp(44px,8vw,88px)] tracking-[-0.045em]">How this site is built</h1>
          <p className="mt-6 max-w-[60ch] text-lg text-muted">
            Designed in Claude Design, built in Next.js. The source is public on{" "}
            <a
              href="https://github.com/mani9kanta3/portfolio"
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:text-accent-hover"
            >
              GitHub
            </a>
            , and every change is in the <Link href="/changelog" className="text-accent hover:text-accent-hover">changelog</Link>.
          </p>
        </section>
        <dl>
          {ROWS.map((r) => (
            <div key={r.k} className="grid border-b-2 border-edge lg:grid-cols-[260px_1fr]">
              <dt className="label px-5 pt-7 text-accent sm:px-14 lg:border-r-2 lg:border-edge lg:pb-7">{r.k}</dt>
              <dd className="max-w-[74ch] px-5 pb-7 pt-3 text-base text-muted sm:px-14 lg:pt-7">{r.v}</dd>
            </div>
          ))}
        </dl>
      </main>
      <SiteFooter />
    </>
  );
}
