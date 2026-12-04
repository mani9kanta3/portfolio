"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ScrollProgress } from "./scroll-progress";
import { ThemeToggle } from "./theme-toggle";
import { CommandIcon, GithubIcon, LinkedinIcon } from "./icons";
import { useChrome } from "./chrome/chrome-provider";
import { CONTACT } from "@/lib/profile";

const NAV = [
  { href: "/#work", label: "Work" },
  { href: "/#experience", label: "Experience" },
  { href: "/#stack", label: "Stack" },
  { href: "/#about", label: "About" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const chrome = useChrome();
  const pathname = usePathname();
  const [active, setActive] = useState<string | null>(null);

  // Highlight the section in view. Only the home page has these sections.
  useEffect(() => {
    if (pathname !== "/") return;
    const els = NAV.map((n) => document.getElementById(n.href.slice(2))).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  const current = pathname === "/" ? active : null;

  return (
    <header className="sticky top-0 z-50 border-b-2 border-divider bg-bg">
      <ScrollProgress />
      <div className="flex items-center gap-3 px-5 py-4 sm:gap-4 md:gap-6 md:px-14 md:py-[22px] lg:gap-12">
        <Link
          href="/"
          className="flex items-baseline gap-1 text-xl font-extrabold tracking-[-0.02em] text-ink"
        >
          manikanta
          <span className="text-2xl leading-[0.6] text-accent">.</span>
        </Link>

        <nav className="hidden gap-8 lg:flex" aria-label="Sections">
          {NAV.map((item) => {
            const on = current === item.href.slice(2);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={on ? "true" : undefined}
                className={`nav-link label relative font-semibold tracking-[0.12em] transition-colors hover:text-accent ${
                  on ? "text-accent" : "text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-1" />

        <Link
          href="/#contact"
          className="label hidden font-semibold tracking-[0.12em] text-muted transition-colors hover:text-accent xl:inline"
        >
          Résumé
        </Link>

        <button
          type="button"
          onClick={() => chrome.open("palette")}
          aria-label="Open command palette"
          title="Commands (Ctrl K or ⌘ K)"
          className="hidden h-10 w-10 place-items-center border-2 border-edge text-muted transition-colors hover:border-accent hover:text-accent sm:grid"
        >
          <CommandIcon className="h-[18px] w-[18px]" />
        </button>

        <ThemeToggle />

        <Link
          href="/#contact"
          className="label hidden bg-accent px-5 py-[13px] text-on-accent transition-colors hover:bg-accent-hover sm:inline-block"
        >
          Get in touch
        </Link>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label="Toggle navigation"
          className="label h-10 border-2 border-edge px-3 text-ink lg:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" className="border-t-2 border-edge lg:hidden" aria-label="Sections">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="label block border-b border-edge px-5 py-4 text-ink"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/#contact"
            onClick={() => setOpen(false)}
            className="label block border-b border-edge px-5 py-4 text-accent"
          >
            Get in touch
          </Link>
          <div className="flex gap-3 px-5 py-4">
            <a
              href={CONTACT.github}
              target="_blank"
              rel="noopener noreferrer"
              className="label flex items-center gap-2 border-2 border-edge px-3 py-2.5 text-ink"
            >
              <GithubIcon /> GitHub
            </a>
            <a
              href={CONTACT.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="label flex items-center gap-2 border-2 border-edge px-3 py-2.5 text-ink"
            >
              <LinkedinIcon /> LinkedIn
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
