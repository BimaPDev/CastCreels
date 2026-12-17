import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Sprite } from "./Species";

type Swimmer = {
  slug: string;
  top: number; // % of the lane height
  at: number; // x offset on its track, % of the lane width
  size: number; // px wide; sprites are 2:1
  dur: number; // seconds to cross
  left?: boolean;
  far?: boolean;
};

// A fixed school, so the server and the client draw the same water.
// Far fish are small, slow and hazy; near fish are big and quick. Tops are spread so paths rarely collide.
const SCHOOL: Swimmer[] = [
  // A few fish, well spaced: two far and small, three near.
  { slug: "bluegill", top: 34, at: 8, size: 52, dur: 62, far: true },
  { slug: "rainbow-trout", top: 64, at: 70, size: 60, dur: 66, far: true, left: true },

  { slug: "brook-trout", top: 22, at: 18, size: 136, dur: 30 },
  { slug: "bluefin-tuna", top: 56, at: 60, size: 160, dur: 26, left: true },
  { slug: "sailfish", top: 40, at: 2, size: 176, dur: 22 },
];

// Bubbles: x %, diameter px, seconds to rise.
const BUBBLES: [number, number, number][] = [
  [6, 6, 9], [11, 10, 12], [19, 5, 8], [27, 8, 11], [34, 4, 7], [43, 9, 13], [51, 6, 9],
  [58, 12, 14], [64, 5, 8], [72, 8, 10], [79, 6, 12], [86, 10, 11], [92, 5, 9], [97, 7, 10],
];

// Sun shafts: x %, width px, seconds per sway.
const SHAFTS: [number, number, number][] = [
  [12, 70, 9], [34, 46, 11], [55, 96, 8], [78, 58, 12],
];

const anim = (name: string, dur: number, delay: number, ease = "ease-in-out"): CSSProperties => ({
  animation: `${name} ${dur}s ${ease} ${delay}s infinite`,
});

/**
 * The water at the top of the HookBook: the app's pixel species crossing
 * in two depths under a rolling surface, sun shafts and rising bubbles.
 * Paused off screen. Animates for everyone, Reduce Motion included (a product decision).
 */
export default function SwimLane({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("sprite-paused", !e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-leap="lane"
      className={cn(
        "relative isolate overflow-hidden bg-[linear-gradient(to_bottom,theme(colors.sea.shallow)_0%,theme(colors.sea.light)_38%,theme(colors.sea.DEFAULT)_100%)] dark:bg-[linear-gradient(to_bottom,theme(colors.sea.light)_0%,theme(colors.sea.DEFAULT)_40%,theme(colors.sea.deep)_100%)]",
        className,
      )}
      aria-hidden="true"
    >
      {/* Sun shafts from the surface. */}
      {SHAFTS.map(([x, w, d], i) => (
        <div
          key={`s${i}`}
          className="lane-anim absolute -top-6 bottom-0 bg-[linear-gradient(to_bottom,rgba(244,226,194,0.32),rgba(244,226,194,0))]"
          style={{ left: `${x}%`, width: w, ...anim("shaft-sway", d, -i * 2.7) }}
        />
      ))}

      {/* Far school: small, slow, hazed by the water between. */}
      {SCHOOL.filter((f) => f.far).map((f, i) => (
        <Track key={f.slug} f={f} i={i} />
      ))}

      {/* Bubbles, rising and wobbling. Each box is the lane's height with the bubble at its foot. */}
      {BUBBLES.map(([x, size, d], i) => (
        <div
          key={`b${i}`}
          className="lane-anim absolute bottom-0 h-full"
          style={{ left: `${x}%`, width: size, ...anim("bubble-rise", d, -((i * 2.3) % d), "cubic-bezier(0.4, 0, 0.7, 1)") }}
        >
          <span
            className="absolute bottom-0 left-0 rounded-full border border-sea-foam/70 bg-sea-foam/10 shadow-[inset_1px_1px_0_rgba(255,255,255,0.55)]"
            style={{ width: size, height: size }}
          />
        </div>
      ))}

      {/* Near school. */}
      {SCHOOL.filter((f) => !f.far).map((f, i) => (
        <Track key={f.slug} f={f} i={i + 5} />
      ))}

      {/* The surface, 8-bit: the page's edge steps down into the water over a foam line, both drifting in 4px steps. */}
      <div className="absolute inset-x-0 top-0 h-6 overflow-hidden">
        <div
          className="lane-anim pixel absolute left-0 h-6 w-[calc(100%+160px)] bg-[url('/water/surface_foam.png')] bg-repeat-x [background-size:160px_24px]"
          style={{ top: 4, animation: "wave-drift-160 9s steps(40) infinite reverse" }}
        />
        <div
          className="lane-anim pixel absolute left-0 top-0 h-6 w-[calc(100%+160px)] bg-[url('/water/surface_light.png')] bg-repeat-x [background-size:160px_24px] dark:bg-[url('/water/surface_dark.png')]"
          style={{ animation: "wave-drift-160 6s steps(40) infinite" }}
        />
      </div>
    </div>
  );
}

function Track({ f, i }: { f: Swimmer; i: number }) {
  return (
    <div
      className={cn("sprite-lane absolute inset-x-0", f.left && "sprite-lane-left", f.far && "opacity-50 [filter:saturate(0.6)_brightness(0.85)]")}
      // The hero's brook trout dives in and becomes this swimmer (see FishLeap).
      data-leap={f.slug === "brook-trout" ? "swimmer" : undefined}
      data-at={f.at}
      data-size={f.size}
      style={{ top: `${f.top}%`, ["--dur" as string]: `${f.dur}s`, ["--delay" as string]: `${-((i * 9.7) % f.dur)}s` }}
    >
      <div className="lane-anim" style={{ width: f.size, marginLeft: `${f.at}%`, ...anim("fish-bob", 3.2 + (i % 4) * 0.6, -i * 0.7) }}>
        {/* Tap or click a fish and it darts away (see FishEasterEgg). */}
        <span data-fish data-dir={f.left ? "left" : "right"} className="pointer-events-auto block cursor-pointer">
          <Sprite slug={f.slug} play="always" facing={f.left ? "left" : "right"} className="w-full" />
        </span>
      </div>
    </div>
  );
}
