import { cn } from "@/lib/cn";
import { Sprite } from "./landing/Species";

/**
 * One rolling band of 8-bit sea: a pixel wave tile (art/water.px.js, 40x10 art px at 4x) repeated
 * along the top, solid water below, drifting one tile per loop in 4px steps so it moves like a
 * sprite rather than gliding.
 */
function Swell({ tile, className, dur, reverse }: { tile: string; className: string; dur: number; reverse?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="lane-anim pixel absolute left-0 top-0 h-10 w-[calc(100%+160px)] bg-repeat-x"
        style={{
          backgroundImage: `url(/water/${tile}.png)`,
          backgroundSize: "160px 40px",
          animation: `wave-drift-160 ${dur}s steps(40) infinite${reverse ? " reverse" : ""}`,
        }}
      />
      <div className={cn("absolute inset-x-0 bottom-0 top-[39px]", className)} />
    </div>
  );
}

/**
 * Three swells, back to front, each at its own pace. The front one is `sea`,
 * the same colour as the deep water below it, so whatever sits underneath
 * (the footer) reads as the same body of water.
 */
export function Swells({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none", className)} aria-hidden="true">
      <div className="absolute inset-x-0 bottom-0 h-full">
        <Swell tile="swell_shallow" className="bg-sea-shallow" dur={14} />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-2/3">
        <Swell tile="swell_light" className="bg-sea-light" dur={10} reverse />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-1/3">
        <Swell tile="swell_sea" className="bg-sea" dur={7} />
      </div>
    </div>
  );
}

// x %, diameter px, seconds to rise.
const BUBBLES: [number, number, number][] = [
  [3, 7, 11], [9, 11, 14], [17, 6, 9], [27, 9, 12], [36, 5, 8], [46, 8, 13], [55, 12, 15], [63, 6, 10],
  [71, 10, 12], [79, 5, 9], [86, 9, 13], [93, 7, 11], [98, 6, 14],
];

/** Bubbles rising through deep water. Each box is the container's height with the bubble at its foot. */
export function Bubbles({ className }: { className?: string }) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      {BUBBLES.map(([x, size, d], i) => (
        <div
          key={i}
          className="lane-anim absolute bottom-0 h-full"
          style={{ left: `${x}%`, width: size, animation: `bubble-rise ${d}s cubic-bezier(0.4, 0, 0.7, 1) ${-((i * 3.1) % d)}s infinite` }}
        >
          <span
            className="absolute bottom-0 left-0 rounded-full border border-sea-foam/70 bg-sea-foam/10 shadow-[inset_1.5px_1.5px_0_rgba(255,255,255,0.55)]"
            style={{ width: size, height: size }}
          />
        </div>
      ))}
    </div>
  );
}

type Cruiser = {
  slug: string;
  size: number; // px wide (sprites are 2:1)
  at: number; // x offset on its track, % of the width
  dur: number; // seconds to cross
  y: string; // CSS top or bottom offset
  left?: boolean;
  shoal?: number; // swim as a small group of this many
  wide?: boolean; // only on sm and up, so phones aren't crowded
};

// Mid-water: hazed by depth and kept dim, so they pass behind the footer text without fighting it.
const MID: Cruiser[] = [
  { slug: "atlantic-cod", size: 104, at: 12, dur: 44, y: "16%" },
  { slug: "muskellunge", size: 112, at: 70, dur: 54, y: "34%", left: true },
  { slug: "bluefish", size: 88, at: 40, dur: 36, y: "26%" },
  { slug: "striped-bass", size: 104, at: 86, dur: 48, y: "48%", left: true },
  { slug: "weakfish", size: 80, at: 55, dur: 40, y: "7%", left: true },
  { slug: "red-grouper", size: 96, at: 28, dur: 58, y: "42%" },
  { slug: "black-drum", size: 104, at: 64, dur: 50, y: "20%" },
  { slug: "spot-croaker", size: 52, at: 18, dur: 32, y: "56%", left: true, shoal: 4 },
];

// Over the reef: full colour, threading the kelp tops just above the sand (offsets from the bottom).
const REEF: Cruiser[] = [
  { slug: "black-sea-bass", size: 96, at: 24, dur: 30, y: "132px" },
  { slug: "tautog", size: 104, at: 62, dur: 38, y: "104px", left: true },
  { wide: true, slug: "red-snapper", size: 112, at: 82, dur: 34, y: "160px" },
  { slug: "atlantic-croaker", size: 56, at: 40, dur: 26, y: "188px", left: true, shoal: 3 },
  { wide: true, slug: "sheepshead", size: 96, at: 6, dur: 42, y: "118px", left: true },
  { slug: "pumpkinseed", size: 56, at: 50, dur: 28, y: "150px" },
  { wide: true, slug: "gray-triggerfish", size: 88, at: 90, dur: 36, y: "96px", left: true },
];

/**
 * Fish living in the footer's deep water. `mid` swims behind the text, dimmed;
 * `reef` swims just above the seabed, in front of the kelp.
 */
export function DeepSchool({ layer }: { layer: "mid" | "reef" }) {
  const list = layer === "mid" ? MID : REEF;
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {list.map((f, i) => (
        <div
          key={f.slug}
          className={cn(
            "sprite-lane absolute inset-x-0",
            f.left && "sprite-lane-left",
            layer === "mid" && "opacity-60 [filter:saturate(0.7)_brightness(0.9)]",
            f.wide && "hidden sm:block",
          )}
          style={{
            ...(layer === "mid" ? { top: f.y } : { bottom: f.y }),
            ["--dur" as string]: `${f.dur}s`,
            // Spread starts across each loop so the water is never empty.
            ["--delay" as string]: `${-(((i * 0.37) % 1) * f.dur)}s`,
          }}
        >
          <div
            className="lane-anim flex items-end gap-1"
            style={{ marginLeft: `${f.at}%`, animation: `fish-bob ${3.4 + (i % 3) * 0.7}s ease-in-out ${-i * 0.9}s infinite` }}
          >
            {Array.from({ length: f.shoal ?? 1 }, (_, k) => (
              <div key={k} style={{ width: f.size, marginTop: k % 2 ? 18 : 0 }}>
                <span data-fish data-dir={f.left ? "left" : "right"} className="pointer-events-auto block cursor-pointer">
                  <Sprite slug={f.slug} play="always" facing={f.left ? "left" : "right"} className="w-full" />
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
