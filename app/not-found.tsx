import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VISIBLE_PROJECTS } from "@/lib/projects";

export const metadata = { title: "Not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="top" className="border-b-2 border-divider">
        <section className="px-5 py-16 sm:px-14 sm:py-24">
          <div className="label mb-8 font-mono text-accent">HTTP 404 · abstained</div>
          <h1 className="display max-w-[14ch] text-[clamp(44px,9vw,96px)] tracking-[-0.045em]">
            Page not found. Refusing to guess.
          </h1>
          <p className="mt-8 max-w-[56ch] text-lg text-muted">
            My scholarship assistant says &ldquo;I don&apos;t know&rdquo; rather than invent an answer. This page does
            the same. Here is what actually exists:
          </p>
          <ul className="mt-10 max-w-[640px] border-t-2 border-edge">
            <li className="border-b-2 border-edge">
              <Link href="/" className="flex justify-between px-1 py-4 font-semibold hover:text-accent">
                Home <span className="font-mono text-sm text-muted">/</span>
              </Link>
            </li>
            {VISIBLE_PROJECTS.map((p) => (
              <li key={p.slug} className="border-b-2 border-edge">
                <Link
                  href={`/work/${p.slug}`}
                  className="flex justify-between gap-4 px-1 py-4 font-semibold hover:text-accent"
                >
                  {p.title}
                  <span className="truncate font-mono text-sm text-muted">/work/{p.slug}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
