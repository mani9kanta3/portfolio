import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHead } from "@/components/section-head";
import { Cite } from "@/components/cite";
import { CountUp } from "@/components/count-up";
import { ArrowUpRightIcon, GithubIcon, LinkedinIcon, MailIcon } from "@/components/icons";
import { HeroLog } from "@/components/live/hero-log";
import { LiveTicker } from "@/components/live/live-ticker";
import { LiveBadge } from "@/components/live/live-badge";
import { Activity } from "@/components/live/activity";
import { Portrait } from "@/components/live/portrait";
import { FEATURED_PROJECTS, MORE_PROJECTS, TRACK_LABEL } from "@/lib/projects";
import {
  ABOUT,
  CONTACT,
  CREDENTIALS,
  EXPERIENCE,
  HEADLINE_STATS,
  RESUMES,
  STACK,
} from "@/lib/profile";

const outlineBtn =
  "label inline-flex items-center gap-2.5 border-2 border-ink px-[18px] py-[15px] text-ink transition-colors hover:border-accent hover:bg-accent hover:text-on-accent";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        {/* ---------------------------------------------------------------
            Hero. The 64px rail holds the vertical location label on desktop
            and is dropped entirely on small screens.
        --------------------------------------------------------------- */}
        <section className="grid border-b-2 border-divider lg:grid-cols-[64px_1fr_42%]">
          <div className="hidden items-center justify-center overflow-hidden border-r-2 border-edge lg:flex">
            <span className="label rotate-180 whitespace-nowrap font-semibold tracking-[0.3em] text-muted [writing-mode:vertical-rl]">
              Hyderabad · India
            </span>
          </div>

          <div className="px-5 py-14 sm:px-10 lg:py-[74px] lg:pl-12 lg:pr-14">
            <div className="enter mb-8 flex items-center gap-3.5 lg:mb-9" style={{ "--d": "0ms" } as React.CSSProperties}>
              <span className="block h-[9px] w-[9px] animate-pulse bg-accent" />
              <span className="label tracking-[0.24em] text-accent">
                AI &amp; Full Stack Engineer
              </span>
            </div>

            <h1 className="display mb-8 max-w-[13ch] text-[clamp(44px,9vw,96px)] tracking-[-0.045em] lg:mb-[34px]">
              {"The demo is the easy part.".split(" ").map((w, i) => (
                <span key={i} className="word inline-block" style={{ "--d": `${80 + i * 70}ms` } as React.CSSProperties}>
                  {i === 4 ? <span className="hl">{w}</span> : w}
                  {"\u00a0"}
                </span>
              ))}
            </h1>

            <p className="enter max-w-[52ch] text-lg leading-[1.55] text-muted" style={{ "--d": "520ms" } as React.CSSProperties}>
              I build AI and full stack systems, then measure them honestly. An
              agent that writes SQL and repairs its own mistakes. An assistant
              that refuses to guess. A billing system that cannot oversell
              stock. All three live, all three tested.
            </p>

            <div className="enter mt-10 flex flex-wrap items-center gap-3" style={{ "--d": "640ms" } as React.CSSProperties}>
              <Link
                href="#work"
                className="label border-2 border-ink bg-ink px-6 py-[15px] text-bg transition-colors hover:border-accent hover:bg-accent"
              >
                Selected work
              </Link>
              <Link href="#contact" className={outlineBtn}>
                Get in touch
              </Link>
              <a href={CONTACT.github} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
                <GithubIcon /> GitHub
              </a>
              <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
                <LinkedinIcon /> LinkedIn
              </a>
            </div>

            <div className="enter" style={{ "--d": "760ms" } as React.CSSProperties}>
              <HeroLog />
              <p className="label mt-4 hidden text-[10px] font-semibold tracking-[0.16em] text-muted md:block">
                Press <kbd className="border border-edge px-1 font-mono">/</kbd> for commands, or{" "}
                <kbd className="border border-edge px-1 font-mono">`</kbd> for a terminal
              </p>
            </div>
          </div>

          {/* Portrait: an oval on grid paper with one offset ring. Full colour;
              the design system's grayscale rule is for content photography,
              not this portrait. */}
          <Portrait
            footer={
              <div className="absolute bottom-0 left-0 right-0 z-[3] flex flex-wrap justify-between gap-x-6 gap-y-1 border-t-2 border-divider bg-bg px-5 py-4 sm:px-7">
                <span className="label font-semibold tracking-[0.2em] text-muted">
                  B.E. CSE (AI &amp; ML) · 2025
                </span>
                <span className="label flex items-center gap-2 font-semibold tracking-[0.2em] text-accent">
                  <span aria-hidden className="inline-block h-2 w-2 animate-pulse bg-accent" />
                  Open to roles
                </span>
              </div>
            }
          >
            <div className="portrait-photo relative w-[60%] max-w-[340px]" style={{ aspectRatio: "1 / 1.3" }}>
              <div aria-hidden className="portrait-ring absolute -inset-[7%]">
                <div className="animate-float h-full w-full border-2 border-accent" style={{ borderRadius: "50%" }} />
              </div>
              <div className="absolute inset-0 overflow-hidden bg-surface" style={{ borderRadius: "50%" }}>
                <Image
                  src="/profile-photo.png"
                  alt="Manikanta Pudi"
                  fill
                  priority
                  sizes="(max-width: 1024px) 60vw, 340px"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </Portrait>
        </section>

        {/* Headline numbers. Each one carries its source. */}
        <section className="grid grid-cols-2 border-b-2 border-divider lg:grid-cols-4" aria-label="Headline numbers">
          {HEADLINE_STATS.map((stat, i) => (
            <div
              key={stat.label}
              className={[
                "min-w-0 px-5 py-8 sm:px-8 sm:py-[38px]",
                i % 2 === 0 ? "border-r-2 border-edge" : "",
                i < 2 ? "border-b-2 border-edge lg:border-b-0" : "",
                "lg:border-b-0 lg:border-r-2 lg:last:border-r-0",
              ].join(" ")}
            >
              <div
                className={`flex items-baseline text-[clamp(34px,5vw,52px)] font-bold leading-none tracking-[-0.04em] ${
                  stat.accent ? "text-accent" : ""
                }`}
              >
                <CountUp value={stat.value} />
                {stat.suffix && (
                  <span className={`ml-0.5 text-[0.5em] tracking-[-0.02em] ${stat.suffix.startsWith("/") ? "text-muted" : ""}`}>
                    {stat.suffix}
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-start gap-2">
                <span className="label min-w-0 font-semibold tracking-[0.16em] text-muted [overflow-wrap:anywhere]">{stat.label}</span>
                <Cite source={stat.source} align={i % 2 === 1 ? "right" : "left"} />
              </div>
            </div>
          ))}
        </section>

        <LiveTicker />

        {/* -------------------------------- Work -------------------------------- */}
        <section id="work" className="border-b-2 border-divider">
          <SectionHead number="01" kicker="Selected work" title="Systems I built, and what they measure" />

          {FEATURED_PROJECTS.map((project, idx) => (
            <article
              key={project.slug}
              id={project.slug}
              data-project
              className="card group/card relative grid scroll-mt-24 border-t-2 border-edge lg:grid-cols-[1fr_46%]"
            >
              <div className="flex flex-col px-5 py-10 sm:px-14 sm:py-12">
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <span className="label font-mono text-muted">
                    {String(idx + 1).padStart(2, "0")}/{String(FEATURED_PROJECTS.length).padStart(2, "0")}
                  </span>
                  <span className="label text-accent">{project.kicker}</span>
                  <span className="label border-2 border-edge px-2 py-1 text-muted">{TRACK_LABEL[project.track]}</span>
                  <LiveBadge slug={project.slug} />
                </div>

                <ViewTransition name={`title-${project.slug}`} share="morph" default="none">
                  <h3 className="display mb-5 w-fit transition-colors duration-300 group-hover/card:text-accent text-[clamp(34px,5vw,56px)]">{project.title}</h3>
                </ViewTransition>

                <p className="mb-7 max-w-[62ch] text-body text-muted">{project.summary}</p>

                <ul className="mb-8 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <li key={tag} className="label border-2 border-edge px-2.5 py-1.5 font-semibold text-muted">
                      {tag}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3">
                  <Link
                    href={`/work/${project.slug}`}
                    className="label border-2 border-accent bg-accent px-5 py-3 text-on-accent transition-colors hover:border-accent-hover hover:bg-accent-hover"
                  >
                    Read the case study <span className="nudge inline-block">→</span>
                  </Link>
                  {project.repo && (
                    <a
                      href={project.repo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="label inline-flex items-center gap-1.5 text-muted transition-colors hover:text-accent"
                    >
                      <GithubIcon className="h-3.5 w-3.5" /> Code
                    </a>
                  )}
                  {project.live && (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="label inline-flex items-center gap-1.5 text-muted transition-colors hover:text-accent"
                    >
                      Live app <ArrowUpRightIcon className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-col border-t-2 border-edge lg:border-l-2 lg:border-t-0">
                {project.image && (
                  <Link
                    href={`/work/${project.slug}`}
                    aria-label={`${project.title} case study`}
                    className="reveal group relative block aspect-[16/10] overflow-hidden border-b-2 border-edge bg-surface"
                  >
                    <Image
                      src={project.image.src}
                      alt={project.image.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 46vw"
                      className="grayscale-photo object-cover object-top transition-[filter,transform] duration-500 group-hover:scale-[1.02] group-hover:filter-none"
                    />
                  </Link>
                )}
                {project.cardMetrics.length > 0 && (
                  <div className="grid flex-1 grid-cols-2">
                    {project.cardMetrics.map((metric, i) => (
                      <div
                        key={metric.label}
                        className={[
                          "px-5 py-6 sm:px-8",
                          i % 2 === 0 ? "border-r-2 border-edge" : "",
                          i < 2 ? "border-b-2 border-edge" : "",
                        ].join(" ")}
                      >
                        <div
                          className={`text-[clamp(26px,3.2vw,38px)] font-bold leading-none tracking-[-0.04em] ${
                            i === 0 ? "text-accent" : "text-ink"
                          }`}
                        >
                          <CountUp value={metric.value} />
                        </div>
                        <div className="mt-2.5 flex items-start gap-2">
                          <span className="label min-w-0 font-semibold tracking-[0.14em] text-muted [overflow-wrap:anywhere]">{metric.label}</span>
                          <Cite source={metric.source} align={i % 2 === 1 ? "right" : "left"} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          ))}

          {MORE_PROJECTS.length > 0 && (
            <div className="border-t-2 border-divider">
              <div className="label px-5 pb-2 pt-8 text-muted sm:px-14">More work</div>
              {MORE_PROJECTS.map((project) => {
                const lead = project.cardMetrics[0];
                return (
                  <article
                    key={project.slug}
                    id={project.slug}
                    data-project
                    className="grid scroll-mt-24 items-center gap-x-10 gap-y-4 border-t-2 border-edge px-5 py-7 first-of-type:border-t-0 sm:px-14 md:grid-cols-[1fr_auto]"
                  >
                    <div>
                      <div className="mb-2 flex flex-wrap items-center gap-3">
                        <span className="label text-accent">{project.kicker}</span>
                        <span className="label border-2 border-edge px-2 py-0.5 text-muted">
                          {TRACK_LABEL[project.track]}
                        </span>
                      </div>
                      <ViewTransition name={`title-${project.slug}`} share="morph" default="none">
                        <h3 className="w-fit text-2xl font-bold tracking-[-0.03em]">
                          <Link href={`/work/${project.slug}`} className="hover:text-accent">
                            {project.title}
                          </Link>
                        </h3>
                      </ViewTransition>
                      <p className="mt-2 max-w-[70ch] text-base text-muted">{project.summary.split(". ")[0]}.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-3 md:justify-end">
                      {lead && (
                        <div className="flex items-baseline gap-2.5">
                          <span className="text-3xl font-bold leading-none tracking-[-0.04em]">{lead.value}</span>
                          <span className="label max-w-[16ch] text-[10px] text-muted">{lead.label}</span>
                          <Cite source={lead.source} align="right" />
                        </div>
                      )}
                      <Link href={`/work/${project.slug}`} className="label text-accent hover:text-accent-hover">
                        Case study →
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <Activity />

        {/* ----------------------------- Experience ----------------------------- */}
        <section id="experience" className="border-b-2 border-divider">
          <SectionHead number="02" kicker="Experience" title="Where I've worked" />

          {EXPERIENCE.map((job) => (
            <div key={job.company} className="reveal grid border-t-2 border-edge lg:grid-cols-[280px_1fr]">
              <div className="px-5 pt-9 sm:px-14 lg:border-r-2 lg:border-edge lg:pb-9">
                <div className="label text-accent">{job.dates}</div>
                <div className="label mt-2 font-semibold text-muted">{job.location}</div>
              </div>
              <div className="px-5 pb-10 pt-5 sm:px-14 lg:pt-9">
                <h3 className="text-2xl font-bold tracking-[-0.025em]">{job.role}</h3>
                <div className="label mt-1.5 text-muted">{job.company}</div>
                <ul className="mt-6 space-y-3.5">
                  {job.bullets.map((bullet) => (
                    <li key={bullet} className="grid max-w-[76ch] grid-cols-[18px_1fr] gap-3 text-base text-muted">
                      <span aria-hidden className="text-accent">
                        —
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {job.tools.map((t) => (
                    <li key={t} className="label border border-edge px-2 py-1 text-[10px] text-muted">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </section>

        {/* -------------------------------- Stack ------------------------------- */}
        <section id="stack" className="border-b-2 border-divider">
          <SectionHead number="03" kicker="Stack" title="What I work with" />

          <div className="grid md:grid-cols-2">
            {STACK.map((row, i) => (
              <div
                key={row.group}
                className={["reveal border-t-2 border-edge px-5 py-8 sm:px-14", i % 2 === 0 ? "md:border-r-2" : ""].join(" ")}
              >
                <h3 className="label text-accent">{row.group}</h3>
                <p className="mt-3.5 text-base leading-[1.7] text-muted">{row.items.join(" · ")}</p>
              </div>
            ))}
          </div>
        </section>

        {/* -------------------------------- About ------------------------------- */}
        <section id="about" className="grid border-b-2 border-divider lg:grid-cols-2">
          <div className="reveal px-5 py-12 sm:px-14 lg:border-r-2 lg:border-edge">
            <div className="label mb-8 text-muted">04 — About</div>
            <h2 className="display mb-7 max-w-[16ch] text-[clamp(32px,4.6vw,52px)]">{ABOUT.heading}</h2>
            <div className="space-y-5 text-body text-muted">
              {ABOUT.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>

          <div>
            <div className="border-b-2 border-edge px-5 py-10 sm:px-14 lg:border-t-0">
              <h3 className="label mb-6 text-accent">Research &amp; certifications</h3>
              <ul className="space-y-5">
                {CREDENTIALS.map((item) => (
                  <li key={item.title} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <div className="max-w-[44ch]">
                      <div className="text-base font-semibold">{item.title}</div>
                      <div className="label mt-1 font-medium text-muted">{item.detail}</div>
                    </div>
                    <span className="label text-muted">{item.date}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="px-5 py-10 sm:px-14">
              <h3 className="label mb-6 text-accent">Education</h3>
              <div className="text-base font-semibold">B.E. Computer Science, AI &amp; Machine Learning</div>
              <div className="label mt-1.5 font-medium text-muted">
                Chandigarh University, Mohali · CGPA 7.98/10 · 2021–2025
              </div>
              <p className="mt-4 max-w-[54ch] text-base text-muted">
                Final year project: real-time traffic sign detection with YOLOv8, 92% classification accuracy.
              </p>
            </div>
          </div>
        </section>

        {/* ------------------------------- Contact ------------------------------ */}
        <section id="contact" className="border-b-2 border-divider">
          <div className="reveal px-5 py-14 sm:px-14">
            <div className="label mb-8 text-muted">05 — Contact</div>
            <h2 className="display max-w-[18ch] text-[clamp(34px,6vw,72px)]">
              Hiring for AI or full stack? Let&apos;s talk.
            </h2>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={`mailto:${CONTACT.email}`} className={outlineBtn}>
                <MailIcon /> <span className="normal-case tracking-[0.04em]">{CONTACT.email}</span>
              </a>
              <a href={CONTACT.github} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
                <GithubIcon /> GitHub
              </a>
              <a href={CONTACT.linkedin} target="_blank" rel="noopener noreferrer" className={outlineBtn}>
                <LinkedinIcon /> LinkedIn
              </a>
            </div>
          </div>

          <div className="grid border-t-2 border-edge md:grid-cols-2">
            {RESUMES.map((r, i) => (
              <a
                key={r.key}
                href={r.href}
                download
                className={[
                  "group flex items-baseline justify-between gap-4 px-5 py-8 transition-colors hover:bg-surface sm:px-14",
                  i === 0 ? "border-b-2 border-edge md:border-b-0 md:border-r-2" : "",
                ].join(" ")}
              >
                <span>
                  <span className="label block text-muted">Résumé, PDF</span>
                  <span className="mt-2 block text-2xl font-bold tracking-[-0.025em] group-hover:text-accent">
                    {r.label}
                  </span>
                </span>
                <span aria-hidden className="text-2xl text-accent">
                  ↓
                </span>
              </a>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
