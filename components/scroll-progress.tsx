/** A 2px accent line under the header that fills as the page scrolls. Pure CSS. */
export function ScrollProgress() {
  return <div aria-hidden className="scroll-progress absolute inset-x-0 -bottom-[2px] h-[2px] origin-left bg-accent" />;
}
