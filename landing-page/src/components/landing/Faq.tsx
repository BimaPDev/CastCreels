import { Plus } from "@phosphor-icons/react";
import { faq } from "@/content/faq";
import { SITE } from "@/lib/site";

export default function Faq() {
  return (
    <section id="faq" className="mx-auto grid w-full max-w-6xl scroll-mt-24 gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-4">
        <h2 className="heading-2 text-ink dark:text-cream lg:sticky lg:top-28">Questions anglers ask.</h2>
      </div>
      <div className="min-w-0 lg:col-span-8">
        <div className="divide-y divide-ink/15 border-y border-ink/15 dark:divide-cream/15 dark:border-cream/15">
          {faq.map(({ q, a }) => (
            <details key={q} className="group">
              <summary className="title-1 flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-ink transition-colors duration-200 ease-base hover:text-amber-deep dark:text-cream dark:hover:text-amber-light [&::-webkit-details-marker]:hidden">
                {q}
                <Plus className="h-5 w-5 shrink-0 transition-transform duration-300 ease-spring group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="body-3 max-w-[60ch] pb-6 text-ink-mid dark:text-cream-mid">{a}</p>
            </details>
          ))}
        </div>
        <p className="body-3 mt-6 text-ink-mid dark:text-cream-mid">
          Something else?{" "}
          <a
            href={`mailto:${SITE.email}`}
            className="font-semibold text-amber-deep underline decoration-1 underline-offset-4 transition-colors duration-200 ease-base hover:text-ink dark:text-amber-light dark:hover:text-cream"
          >
            Email {SITE.email}
          </a>
        </p>
      </div>
    </section>
  );
}
