import Link from "next/link";
import { CONTACT } from "@/lib/profile";
import { GithubIcon, LinkedinIcon } from "./icons";

const SITE_LINKS = [
  { href: "/changelog", label: "Changelog" },
  { href: "/colophon", label: "Colophon" },
  { href: "/humans.txt", label: "humans.txt" },
];

export function SiteFooter() {
  return (
    <footer className="px-5 py-10 sm:px-14">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="label mb-3 text-muted">Email</div>
          <a
            href={`mailto:${CONTACT.email}`}
            className="block text-lg font-semibold transition-colors hover:text-accent"
          >
            {CONTACT.email}
          </a>
          <div className="label mb-3 mt-6 text-muted">Phone</div>
          <a
            href={CONTACT.phoneHref}
            className="block text-lg font-semibold transition-colors hover:text-accent"
          >
            {CONTACT.phone}
          </a>
        </div>

        <div className="flex flex-col gap-6 md:items-end">
          <ul className="flex gap-3">
            <li>
              <a
                href={CONTACT.github}
                target="_blank"
                rel="noopener noreferrer"
                className="label flex items-center gap-2 border-2 border-edge px-3 py-2.5 text-ink transition-colors hover:border-accent hover:text-accent"
              >
                <GithubIcon /> GitHub
              </a>
            </li>
            <li>
              <a
                href={CONTACT.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="label flex items-center gap-2 border-2 border-edge px-3 py-2.5 text-ink transition-colors hover:border-accent hover:text-accent"
              >
                <LinkedinIcon /> LinkedIn
              </a>
            </li>
          </ul>
          <ul className="flex gap-6">
            {SITE_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="label text-muted transition-colors hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t-2 border-edge pt-6">
        <span className="label text-muted">Manikanta Pudi, {CONTACT.city}</span>
        <span className="label hidden text-muted md:inline">
          Press <kbd className="font-mono">?</kbd> for keyboard shortcuts
        </span>
        <span className="label text-muted">manikanta.tech</span>
      </div>
    </footer>
  );
}
