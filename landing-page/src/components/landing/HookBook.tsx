import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { DIFFICULTY, SPECIES, TIERS, spriteSlug, type Tier } from "@/content/species";
import { Sprite, TierChip, tierLabel } from "./Species";
import SwimLane from "./SwimLane";

type Filter = Tier | "all";

// One or two headliners from each tier, common to legendary.
const FEATURED = ["largemouth-bass", "bluegill", "striped-bass", "rainbow-trout", "red-drum", "cobia", "yellowfin-tuna", "sailfish"];

const edge: Partial<Record<Tier, string>> = {
  epic: "border-tier-epic/70",
  legendary: "border-tier-legendary",
};

/**
 * The site's signature: every species illustration in the app, numbered like
 * a collection book and filterable by the app's Maryland rarity tiers.
 * "Show as uncaught" turns the wall into silhouettes, the way a new HookBook starts.
 */
export default function HookBook() {
  const [filter, setFilter] = useState<Filter>("all");
  const [uncaught, setUncaught] = useState(false);
  // One field card open at a time, like one tape pulled from the shelf.
  const [open, setOpen] = useState<string | null>(null);
  // The wall starts with a few headliners; the full 47 are one click away.
  const [showAll, setShowAll] = useState(false);
  const gridRef = useRef<HTMLOListElement>(null);
  const dealt = useRef(false);

  const counts = useMemo(() => {
    const c = Object.fromEntries(TIERS.map((t) => [t.id, 0])) as Record<Tier, number>;
    SPECIES.forEach((s) => (c[s.tier] += 1));
    return c;
  }, []);

  const featured = filter === "all" && !showAll;
  const shown = featured
    ? FEATURED.map((slug) => SPECIES.find((s) => s.slug === slug)!)
    : filter === "all"
      ? SPECIES
      : SPECIES.filter((s) => s.tier === filter);

  // One entrance: the tiles are dealt in as the wall scrolls into view. Visible
  // without scripting; only armed when below the fold.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || dealt.current) return;
    if (grid.getBoundingClientRect().top < window.innerHeight) return;

    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    void (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        const tiles = grid.querySelectorAll("li");
        gsap.set(tiles, { opacity: 0, y: 18, rotateX: -35, transformPerspective: 600, transformOrigin: "50% 0%" });
        ScrollTrigger.create({
          trigger: grid,
          start: "top 85%",
          once: true,
          onEnter: () => {
            dealt.current = true;
            gsap.to(tiles, {
              opacity: 1,
              y: 0,
              rotateX: 0,
              duration: 0.6,
              ease: "power3.out",
              stagger: { each: 0.018, from: "start" },
              clearProps: "transform,opacity",
            });
          },
        });
      }, grid);
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const pill =
    "caption-1 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 transition-colors duration-200 ease-base";

  return (
    <section id="hookbook" className="scroll-mt-16 bg-sea text-cream dark:bg-sea-deep">
      <SwimLane className="h-60 sm:h-80" />
      <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pb-28 sm:pt-14">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <h2 className="heading-1 text-cream lg:col-span-7">Fill your HookBook.</h2>
          <p className="title-1 max-w-md text-cream-mid lg:col-span-4 lg:col-start-9">
            Every new species unlocks a page. Tap one to see how hard it is to find in Maryland waters.
          </p>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by rarity">
            {[{ id: "all" as const, label: "All" }, ...TIERS].map((t) => {
              const active = filter === t.id;
              const n = t.id === "all" ? SPECIES.length : counts[t.id];
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(t.id)}
                  className={cn(
                    pill,
                    active
                      ? "border-cream bg-cream text-ink"
                      : "border-cream/20 text-cream-mid hover:border-cream/45 hover:text-cream",
                  )}
                >
                  {t.label}
                  <span className={cn("font-mono text-xs", active ? "text-ink-mid" : "text-cream-dim")}>{n}</span>
                </button>
              );
            })}
          </div>

          <label className="caption-1 inline-flex cursor-pointer select-none items-center gap-3 text-cream-mid">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={uncaught}
              onChange={(e) => setUncaught(e.target.checked)}
            />
            <span
              aria-hidden="true"
              className="relative h-6 w-10 rounded-full bg-cream/20 transition-colors duration-200 ease-base after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-cream after:transition-transform after:duration-300 after:ease-spring peer-checked:bg-amber-strong peer-checked:after:translate-x-4 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber"
            />
            Show as uncaught
          </label>
        </div>

        <ol
          ref={gridRef}
          className={cn(
            "mt-8 grid gap-2 sm:gap-3",
            featured ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8",
          )}
          aria-live="polite"
        >
          {shown.map((s, i) => {
            const no = String(SPECIES.indexOf(s) + 1).padStart(3, "0");
            return (
              <li
                key={`${filter}-${s.slug}`}
                className={cn("min-w-0 [perspective:900px]", filter !== "all" && "animate-tile-in")}
                style={filter !== "all" ? { animationDelay: `${Math.min(i * 30, 300)}ms` } : undefined}
              >
                <button
                  type="button"
                  onClick={() => setOpen(open === s.slug ? null : s.slug)}
                  aria-pressed={open === s.slug}
                  aria-label={`${uncaught ? `Species ${no}` : s.name}, ${tierLabel(s.tier)}. ${open === s.slug ? "Hide" : "Show"} field card`}
                  className="group relative grid h-full w-full cursor-pointer text-left"
                >
                  {/* Both faces share one grid cell; the card turns over on its vertical axis. */}
                  <span
                    className={cn(
                      "col-start-1 row-start-1 grid transition-transform duration-700 ease-spring [transform-style:preserve-3d]",
                      open === s.slug ? "[transform:rotateY(180deg)_translateZ(0)]" : "group-hover:[transform:translateY(-3px)]",
                    )}
                  >
                    <span
                      className={cn(
                        "col-start-1 row-start-1 flex min-w-0 flex-col rounded-xl border border-sea-foam/15 bg-sea-deep p-2 [backface-visibility:hidden] dark:bg-sea-abyss sm:p-3",
                        edge[s.tier],
                      )}
                    >
                      <span className="font-mono text-[11px] text-cream-dim">No. {no}</span>
                      <span className="flex aspect-[4/3] items-center justify-center">
                        <Sprite
                          slug={spriteSlug(s.slug)}
                          className={cn(
                            "w-full transition-[filter,opacity] duration-500 ease-base",
                            uncaught && "opacity-60 brightness-0",
                          )}
                        />
                      </span>
                      <span className="caption-4 mt-1 block truncate text-cream sm:caption-1">{uncaught ? "???" : s.name}</span>
                      <TierChip tier={s.tier} tone="dark" className="mt-1.5 hidden self-start sm:inline-flex" />
                    </span>

                    <span
                      className="col-start-1 row-start-1 flex min-w-0 flex-col rounded-xl border border-cream/25 bg-paper p-2 text-ink [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-3"
                      aria-hidden={open !== s.slug}
                    >
                      <span className="font-mono text-[11px] text-ink-mid">No. {no}</span>
                      {!uncaught && open === s.slug && (
                        <Sprite slug={spriteSlug(s.slug)} play="always" className="mx-auto mt-1 hidden w-20 sm:block" />
                      )}
                      <span className="caption-1 mt-1 block leading-tight sm:body-4">{uncaught ? "Not caught yet" : s.name}</span>
                      <span className="mt-auto block">
                        <span className="caption-5 block text-ink-mid">Catch difficulty</span>
                        <span className="heading-5 block">
                          {DIFFICULTY[s.tier]}
                          <span className="caption-4 text-ink-mid"> of 100</span>
                        </span>
                        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
                          <span className="block h-full rounded-full bg-amber-strong" style={{ width: `${DIFFICULTY[s.tier]}%` }} />
                        </span>
                        <span className="caption-5 mt-1.5 block text-ink-mid">{tierLabel(s.tier)} in Maryland</span>
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        {filter === "all" && (
          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              aria-expanded={showAll}
              className="font-mono text-base font-semibold text-cream underline decoration-2 underline-offset-8 transition-colors duration-150 hover:text-amber-light"
            >
              {showAll ? "Show fewer" : `See all ${SPECIES.length} species`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
