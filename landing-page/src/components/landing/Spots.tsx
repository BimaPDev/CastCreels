import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { PixelPanel } from "../Pixel";
import ShadowFish from "./ShadowFish";

// Map art (art/ui.px.js "lake") is 120x68 art px; positions below are in those units.
const MAP_W = 120;
const MAP_H = 68;
const REAL = { x: 31, y: 42 }; // the dock, where the catch really happened
const SHOWN = { x: 45, y: 33 }; // where the public pin lands, inside the 500 m ring
const RING = 40; // the ring sprite's size; 18 art px radius ≈ 500 m on this map

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

// The lake map's water colours (deep, mid, shallow, glint). A tap on any of them splashes.
const WATER = new Set(["2f6f6b", "3e8a83", "5ea59a", "bfddd3"]);
// Fish shadows keep to the two deeper shades, away from the shallows.
const DEEP = new Set(["2f6f6b", "3e8a83", "bfddd3"]);
// The splash sprite (art/lake_splash.px.js): 8 frames of 31x19 art px, centred on (15, 10).
const SPLASH = { w: 31, h: 19, cx: 15, cy: 10, ms: 570 };

type Splash = { id: number; x: number; y: number };

/** Reads the map's pixels once, so a tap can tell water from grass, trees and the dock. */
function useWaterMask() {
  const mask = useRef<Uint8ClampedArray | null>(null);
  useEffect(() => {
    const img = new Image();
    img.src = "/ui/lake.png";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = MAP_W;
      c.height = MAP_H;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      mask.current = ctx.getImageData(0, 0, MAP_W, MAP_H).data;
    };
  }, []);
  const colorAt = (x: number, y: number) => {
    const d = mask.current;
    if (!d || x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return "";
    const i = (y * MAP_W + x) * 4;
    return [d[i], d[i + 1], d[i + 2]].map((v) => v!.toString(16).padStart(2, "0")).join("");
  };
  return {
    isWater: (x: number, y: number) => WATER.has(colorAt(x, y)),
    isDeep: (x: number, y: number) => DEEP.has(colorAt(x, y)),
  };
}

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

  const { isWater, isDeep } = useWaterMask();
  const [splashes, setSplashes] = useState<Splash[]>([]);
  // Only the newest splash, for the fish; it doesn't change when old splashes finish.
  const [lastSplash, setLastSplash] = useState<Splash | null>(null);
  const nextId = useRef(0);

  // Map a pointer to art px on the lake map.
  const toArt = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.floor(((e.clientX - r.left) / r.width) * MAP_W),
      y: Math.floor(((e.clientY - r.top) / r.height) * MAP_H),
    };
  };

  const splash = (e: PointerEvent<HTMLDivElement>) => {
    const { x, y } = toArt(e);
    if (!isWater(x, y)) return;
    const id = nextId.current++;
    const s = { id, x: x + 0.5, y: y + 0.5 };
    setSplashes((all) => [...all.slice(-5), s]);
    setLastSplash(s);
    window.setTimeout(() => setSplashes((s) => s.filter((p) => p.id !== id)), SPLASH.ms + 60);
  };

  // A pointer over water shows the hand, so the lake reads as something to poke.
  const hover = (e: PointerEvent<HTMLDivElement>) => {
    const { x, y } = toArt(e);
    e.currentTarget.style.cursor = isWater(x, y) ? "pointer" : "";
  };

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
          <div
            className="relative touch-manipulation select-none overflow-hidden"
            style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}
            onPointerDown={splash}
            onPointerMove={hover}
          >
            <img src="/ui/lake.png" alt="" className="pixel absolute inset-0 h-full w-full" width={MAP_W * 5} height={MAP_H * 5} />

            {/* Fish shadows under the surface; they bolt from a splash. */}
            <ShadowFish w={MAP_W} h={MAP_H} isDeep={isDeep} isWater={isWater} splash={lastSplash} />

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

            {/* Splashes, wherever the water was tapped. */}
            {splashes.map((p) => (
              <span
                key={p.id}
                aria-hidden="true"
                className="pointer-events-none absolute bg-no-repeat [background-size:800%_100%] [image-rendering:pixelated]"
                style={{
                  left: pct(p.x - SPLASH.cx - 0.5, MAP_W),
                  top: pct(p.y - SPLASH.cy - 0.5, MAP_H),
                  width: pct(SPLASH.w, MAP_W),
                  height: pct(SPLASH.h, MAP_H),
                  backgroundImage: "url(/ui/lake_splash.png)",
                  animation: `sprite-swim ${SPLASH.ms}ms steps(8, jump-none) 1 forwards`,
                }}
              />
            ))}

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
