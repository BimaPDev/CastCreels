import { PixelPanel } from "../Pixel";
import { Sprite } from "./Species";

// Example trip, in the shape of the app's live-session screen.
const log = [
  { time: "6:48", slug: "largemouth-bass", name: "Largemouth bass", size: "18.2 in" },
  { time: "7:14", slug: "bluegill", name: "Bluegill", size: "7.8 in" },
  { time: "8:02", slug: "chain-pickerel", name: "Chain pickerel", size: "21.5 in" },
];

/** A recessed inventory slot, like a game's item box. */
function Slot({ slug }: { slug: string }) {
  return (
    <span className="grid h-14 w-20 shrink-0 place-items-center bg-ink/10 shadow-[inset_3px_3px_0_rgba(0,0,0,0.18)] dark:bg-black/25 sm:h-16 sm:w-24">
      <Sprite slug={slug} className="w-[86%]" />
    </span>
  );
}

export default function Sessions() {
  return (
    <section id="how-it-works" data-leap="drop" className="mx-auto grid w-full max-w-6xl scroll-mt-24 items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:gap-8">
      <div className="min-w-0 lg:col-span-5">
        <h2 className="heading-2 text-ink dark:text-cream">Start a session. Then just fish.</h2>
        <p className="title-1 mt-5 max-w-md text-ink-mid dark:text-cream-mid">
          Each catch lands on the trip's timeline with its time, size and conditions, and earns XP toward your HookBook.
        </p>
      </div>

      <PixelPanel className="min-w-0 lg:col-span-6 lg:col-start-7">
        <div className="p-3 sm:p-5">
          {/* HUD header: what's recording, where, and for how long. */}
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 font-mono text-sm font-semibold text-amber-deep dark:text-amber-light">
              <span className="h-2.5 w-2.5 bg-amber animate-[blink_1.2s_steps(1)_infinite]" aria-hidden="true" />
              Live session
            </span>
            <span className="font-mono text-sm text-ink-mid dark:text-cream-mid">Lower Susquehanna</span>
          </div>
          <p className="mt-2 font-mono text-5xl font-bold leading-none tracking-wide text-ink tabular-nums dark:text-cream sm:text-6xl">02:14:08</p>

          {/* The catches, one slot each. */}
          <ol className="mt-6 space-y-3">
            {log.map((c) => (
              <li key={c.time} className="group flex items-center gap-4">
                <Slot slug={c.slug} />
                <span className="min-w-0 flex-1">
                  <span className="body-1 block truncate text-ink dark:text-cream">{c.name}</span>
                  <span className="font-mono text-base font-semibold text-amber-deep dark:text-amber-light">{c.size}</span>
                </span>
                <span className="font-mono text-base text-ink-dim dark:text-cream-dim">{c.time}</span>
              </li>
            ))}
          </ol>

          {/* Trip XP, as a segmented bar. */}
          <div className="mt-6 flex items-center gap-3">
            <span className="font-mono text-sm font-semibold text-ink dark:text-cream">XP</span>
            <span className="flex flex-1 gap-1" aria-label="Trip XP, most of the way to the next level">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className={i < 8 ? "h-3 flex-1 bg-amber" : "h-3 flex-1 bg-ink/15 dark:bg-cream/15"} />
              ))}
            </span>
          </div>
        </div>
      </PixelPanel>
    </section>
  );
}
