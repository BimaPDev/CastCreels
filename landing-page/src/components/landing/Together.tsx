import { cn } from "@/lib/cn";
import { PixelPanel } from "../Pixel";
import { Sprite } from "./Species";

// Example forecast: relative bite activity by hour (0-6 blocks), peaking at dawn and dusk.
const hours = [1, 1, 1, 1, 1, 2, 5, 6, 4, 2, 2, 1, 1, 1, 2, 2, 2, 3, 5, 6, 3, 2, 1, 1];
const prime = (h: number) => (h >= 6 && h <= 7) || (h >= 18 && h <= 19);

// Example party leaderboard: species caught this season, with each angler's best catch.
const board = [
  { rank: "1st", name: "Kasey W.", best: "sailfish", species: 14 },
  { rank: "2nd", name: "Jordan M.", best: "red-drum", species: 11 },
  { rank: "3rd", name: "You", best: "bluegill", species: 9, me: true },
];

export default function Together() {
  return (
    <section id="features" className="mx-auto grid w-full max-w-6xl scroll-mt-24 gap-10 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:gap-8">
      {/* Forecast */}
      <div className="min-w-0 lg:col-span-7">
        <h2 className="heading-3 text-ink dark:text-cream">Know when to go.</h2>
        <p className="body-3 mt-3 max-w-md text-ink-mid dark:text-cream-mid">A daily forecast for your spot, with the bite windows marked.</p>

        <PixelPanel className="mt-6">
          <div className="p-3 sm:p-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <p className="font-display text-4xl text-amber-strong dark:text-amber sm:text-5xl">Excellent</p>
              <div className="font-mono text-sm text-ink-mid dark:text-cream-mid sm:text-right">
                <p className="font-semibold text-ink dark:text-cream">Bite windows</p>
                <p>5:50 to 7:30 am</p>
                <p>6:10 to 7:45 pm</p>
              </div>
            </div>

            {/* A retro equaliser: each hour is a stack of blocks, the bite windows lit. */}
            <div className="mt-6 flex items-end gap-[3px] sm:gap-1" aria-hidden="true">
              {hours.map((v, h) => (
                <div key={h} className="flex flex-1 flex-col-reverse gap-[3px] sm:gap-1">
                  {Array.from({ length: v }, (_, k) => (
                    <span key={k} className={cn("block aspect-square w-full", prime(h) ? "bg-amber" : "bg-ink/20 dark:bg-cream/20")} />
                  ))}
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-xs text-ink-dim dark:text-cream-dim" aria-hidden="true">
              <span>12a</span>
              <span>6a</span>
              <span>Noon</span>
              <span>6p</span>
              <span>12a</span>
            </div>
          </div>
        </PixelPanel>
      </div>

      {/* Friends */}
      <div className="min-w-0 lg:col-span-5">
        <h2 className="heading-3 text-ink dark:text-cream">Fish with friends.</h2>
        <p className="body-3 mt-3 max-w-sm text-ink-mid dark:text-cream-mid">Start a party, share the trip, and race for the most species this season.</p>

        {/* An arcade high-score table. */}
        <PixelPanel tone="dark" className="mt-6">
          <div className="p-3 text-cream sm:p-5">
            <div className="flex items-baseline justify-between font-mono">
              <span className="text-lg font-bold text-amber-light">High scores</span>
              <span className="text-xs text-cream-dim">Species this season</span>
            </div>
            <ol className="mt-4 space-y-2 font-mono">
              {board.map((p) => (
                <li
                  key={p.name}
                  className={cn("flex items-center gap-3 px-2 py-1.5", p.me && "bg-amber/15")}
                >
                  <span className={cn("w-9 text-base font-bold", p.me ? "text-amber-light" : "text-cream-mid")}>{p.rank}</span>
                  <Sprite slug={p.best} className="w-14 shrink-0" />
                  <span className="min-w-0 flex-1 truncate text-lg font-semibold">
                    {p.me && <span className="mr-1 inline-block text-amber-light animate-[blink_1s_steps(1)_infinite]">&gt;</span>}
                    {p.name}
                  </span>
                  <span className="text-2xl font-bold tabular-nums">{String(p.species).padStart(2, "0")}</span>
                </li>
              ))}
            </ol>
          </div>
        </PixelPanel>
      </div>
    </section>
  );
}
