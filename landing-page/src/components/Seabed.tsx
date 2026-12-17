import { type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { Sprite } from "./landing/Species";

/**
 * The floor of the footer's deep water: dunes of sand, coral, kelp and
 * seagrass that sway, shellfish and flatfish resting, and crabs and a lobster
 * walking the bottom. Everything is drawn at 2x so its pixels match the
 * species sprites. Props are generated from art/seabed.px.js.
 */

const S = 2; // screen px per art px

type Prop = {
  src: string;
  w: number; // art px, outline included
  h: number;
  x: number; // left, % of the floor width
  anim?: boolean;
  flip?: boolean;
  sink?: number; // px pushed into the sand
  wide?: boolean; // only on sm and up
};

// Back row: tall growth, partly hidden behind the footer text above.
const BACK: Prop[] = [
  { src: "kelp", w: 28, h: 72, x: 2, anim: true },
  { src: "kelp", w: 28, h: 72, x: 6.5, anim: true, flip: true, sink: 14 },
  { src: "coral_fan", w: 38, h: 32, x: 16, wide: true },
  { src: "kelp", w: 28, h: 72, x: 47, anim: true, sink: 22, wide: true },
  { src: "coral_fan", w: 38, h: 32, x: 69 },
  { src: "kelp", w: 28, h: 72, x: 88, anim: true, sink: 8 },
  { src: "kelp", w: 28, h: 72, x: 93, anim: true, flip: true, wide: true },
];

// Front row: low growth and rocks along the dunes.
const FRONT: Prop[] = [
  { src: "seagrass", w: 28, h: 24, x: 10, anim: true },
  { src: "coral_branch", w: 42, h: 34, x: 22 },
  { src: "anemone", w: 24, h: 20, x: 34, anim: true, wide: true },
  { src: "seagrass", w: 28, h: 24, x: 48.5, anim: true, wide: true },
  { src: "rock", w: 32, h: 18, x: 42 },
  { src: "starfish", w: 15, h: 14, x: 39, sink: 8 },
  { src: "rock_small", w: 18, h: 11, x: 55, wide: true },
  { src: "coral_branch", w: 42, h: 34, x: 59, flip: true, wide: true },
  { src: "seagrass", w: 28, h: 24, x: 64, anim: true },
  { src: "anemone", w: 24, h: 20, x: 77, anim: true },
  { src: "seagrass", w: 28, h: 24, x: 82, anim: true, wide: true },
  { src: "rock_small", w: 18, h: 11, x: 96, wide: true },
];

// Residents that rest on the bottom (flatfish lie still; the octopus works its arms).
// Tap one and it reacts its own way (FishEasterEgg): flatfish and the scallop scoot off in a
// puff of sand, the octopus jets away in a cloud of ink, the oyster clamps shut.
type React = "scoot" | "jet" | "clamp";
const RESTING: { slug: string; x: number; play: "never" | "always"; react: React; flip?: boolean; wide?: boolean }[] = [
  { slug: "summer-flounder", x: 30, play: "never", react: "scoot", wide: true },
  { slug: "eastern-oyster", x: 50, play: "never", react: "clamp" },
  { slug: "common-octopus", x: 72, play: "always", react: "jet" },
  { slug: "bay-scallop", x: 85, play: "never", react: "scoot", wide: true },
  { slug: "winter-flounder", x: 12, play: "never", react: "scoot", flip: true, wide: true },
];

// Walkers: crabs scuttle, the lobster plods. Seconds to cross the floor.
const WALKERS: { slug: string; at: number; dur: number; left?: boolean; size?: number }[] = [
  { slug: "blue-crab", at: 20, dur: 38 },
  { slug: "stone-crab", at: 62, dur: 52, left: true },
  { slug: "red-king-crab", at: 80, dur: 64 },
  { slug: "dungeness-crab", at: 40, dur: 46, left: true },
  { slug: "american-lobster", at: 6, dur: 110, size: 112 },
];

const SAND_H = 28 * S; // the sand tile's height on screen
const FLOOR = SAND_H - 14; // where things stand: just below the dune tops

function PropImage({ p }: { p: Prop }) {
  const style: CSSProperties = {
    left: `${p.x}%`,
    bottom: FLOOR - (p.sink ?? 6),
    width: p.w * S,
  };
  return (
    <div className={cn("absolute -translate-x-1/2", p.wide && "hidden sm:block")} style={style}>
      {p.anim ? (
        <Sprite
          slug=""
          src={`/seabed/${p.src}.png`}
          ratio={p.w / p.h}
          dur={1600}
          play="always"
          className={cn("w-full", p.flip && "-scale-x-100")}
        />
      ) : (
        <img
          src={`/seabed/${p.src}.png`}
          alt=""
          width={p.w * S}
          height={p.h * S}
          loading="lazy"
          decoding="async"
          className={cn("pixel block h-auto w-full", p.flip && "-scale-x-100")}
        />
      )}
    </div>
  );
}

export default function Seabed({ className }: { className?: string }) {
  return (
    <div data-seabed className={cn("pointer-events-none relative h-36 sm:h-40", className)} aria-hidden="true">
      {BACK.map((p, i) => (
        <PropImage key={`b${i}`} p={p} />
      ))}

      {/* The sand: one dune tile repeated, its deepest shade carried to the bottom edge. */}
      <div
        className="pixel absolute inset-x-0 bottom-0 bg-repeat-x"
        style={{ height: SAND_H, backgroundImage: "url(/seabed/sand.png)", backgroundSize: `${96 * S}px ${SAND_H}px` }}
      />

      {RESTING.map((r) => (
        <div
          key={r.slug}
          className={cn("absolute w-32 -translate-x-1/2", r.wide && "hidden sm:block")}
          style={{ left: `${r.x}%`, bottom: FLOOR - 22 }}
        >
          <span data-fish data-react={r.react} data-dir={r.flip ? "left" : "right"} className="pointer-events-auto block cursor-pointer">
            <Sprite slug={r.slug} play={r.play} facing={r.flip ? "left" : "right"} className="w-full" />
          </span>
        </div>
      ))}

      {FRONT.map((p, i) => (
        <PropImage key={`f${i}`} p={p} />
      ))}

      {WALKERS.map((w, i) => (
        <div
          key={w.slug}
          className={cn("sprite-lane absolute inset-x-0", w.left && "sprite-lane-left")}
          style={{ bottom: FLOOR - 26, ["--dur" as string]: `${w.dur}s`, ["--delay" as string]: `${-((i * 13.7) % w.dur)}s` }}
        >
          <div style={{ width: w.size ?? 112, marginLeft: `${w.at}%` }}>
            <span data-fish data-dir={w.left ? "left" : "right"} className="pointer-events-auto block cursor-pointer">
              <Sprite slug={w.slug} play="always" facing={w.left ? "left" : "right"} className="w-full" />
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
