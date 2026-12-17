import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { PixelPanel } from "../Pixel";

// Map art (art/ui.px.js "lake") is 120x68 art px; positions below are in those units.
const MAP_W = 120;
const MAP_H = 68;
const REAL = { x: 31, y: 42 }; // the dock, where the catch really happened
const SHOWN = { x: 45, y: 33 }; // where the public pin lands, inside the 500 m ring
const RING = 40; // the ring sprite's size; 18 art px radius ≈ 500 m on this map

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/**
 * One pixel map, two views. It flips between "you" and "everyone else" on its own until
 * someone picks a tab. In the public view the pin hops into the dashed 500 m ring.
 */
export default function Spots() {
  const [publicView, setPublicView] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (touched) return;
    const id = window.setInterval(() => setPublicView((v) => !v), 3200);
    return () => window.clearInterval(id);
  }, [touched]);

  const pick = (v: boolean) => {
    setTouched(true);
    setPublicView(v);
  };

  const tab = "font-mono text-sm font-semibold px-3 py-2 sm:text-base transition-colors duration-150";

  return (
    <section id="spots" className="mx-auto grid w-full max-w-6xl scroll-mt-24 items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:gap-8">
      <div className="min-w-0 lg:order-2 lg:col-span-4 lg:col-start-9">
        <h2 className="heading-2 text-ink dark:text-cream">Your spots stay yours.</h2>
        <p className="title-1 mt-5 text-ink-mid dark:text-cream-mid">
          Catches you share land up to 500 meters from where you stood. Only you see the real pin.
        </p>
      </div>

      <div className="min-w-0 lg:order-1 lg:col-span-7">
        <div className="mb-4 flex gap-2" role="group" aria-label="Map view">
          {[
            [false, "What you see"],
            [true, "What everyone else sees"],
          ].map(([v, label]) => (
            <button
              key={String(v)}
              type="button"
              aria-pressed={publicView === v}
              onClick={() => pick(v as boolean)}
              className={cn(
                tab,
                publicView === v
                  ? "bg-amber text-ink"
                  : "bg-ink/10 text-ink-mid hover:text-ink dark:bg-cream/10 dark:text-cream-mid dark:hover:text-cream",
              )}
            >
              {label as string}
            </button>
          ))}
        </div>

        <PixelPanel tone="dark">
          <div className="relative overflow-hidden" style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}>
            <img src="/ui/lake.png" alt="" className="pixel absolute inset-0 h-full w-full" width={MAP_W * 5} height={MAP_H * 5} />

            {/* The 500 m ring, around the public pin. */}
            <img
              src="/ui/fuzz.png"
              alt=""
              className={cn(
                "pixel absolute -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300",
                publicView ? "opacity-100 animate-[ring-pulse_1.6s_steps(2)_infinite]" : "opacity-0",
              )}
              style={{ left: pct(SHOWN.x, MAP_W), top: pct(SHOWN.y, MAP_H), width: pct(RING, MAP_W) }}
            />

            {/* The pin. Its track is the whole map, so a % translate moves it in map units. */}
            <div
              className="absolute inset-0 transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
              style={{
                transform: publicView
                  ? `translate(${pct(SHOWN.x - REAL.x, MAP_W)}, ${pct(SHOWN.y - REAL.y, MAP_H)})`
                  : "translate(0, 0)",
              }}
            >
              <img
                key={String(publicView)}
                src="/ui/pin.png"
                alt=""
                className="pixel absolute -translate-x-1/2 -translate-y-full animate-[pin-hop_500ms_steps(6)]"
                style={{ left: pct(REAL.x, MAP_W), top: pct(REAL.y, MAP_H), width: pct(14, MAP_W) }}
              />
            </div>

            {/* Scale bar. */}
            <div className="absolute bottom-[6%] left-[4%] flex items-end gap-2 text-cream">
              <span className="block h-1.5 w-[15vw] max-w-[84px] border-x-[3px] border-b-[3px] border-cream" aria-hidden="true" />
              <span className="font-mono text-sm font-semibold leading-none">500 m</span>
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {publicView ? "Everyone else sees the pin moved somewhere inside a 500 meter circle." : "You see your pin at the dock, where you caught it."}
          </p>
        </PixelPanel>
      </div>
    </section>
  );
}
