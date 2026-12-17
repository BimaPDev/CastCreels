import { ArrowUpRight } from "@phosphor-icons/react";
import { SITE } from "@/lib/site";

/** A quiet credit line under the hero: who CastCreel works with. */
export default function Partner() {
  return (
    <section aria-label="Partners" className="mx-auto w-full max-w-6xl px-5 sm:px-8">
      <div className="flex flex-col items-center gap-2 border-y border-ink/10 py-6 text-center dark:border-cream/10 sm:flex-row sm:justify-center sm:gap-4">
        <span className="font-mono text-sm text-ink-mid dark:text-cream-mid">In partnership with</span>
        <a
          href={SITE.partner.url}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex items-center gap-1.5 font-display text-lg text-ink transition-colors hover:text-amber-strong dark:text-cream dark:hover:text-amber sm:text-xl"
        >
          {SITE.partner.name}
          <ArrowUpRight weight="bold" className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
