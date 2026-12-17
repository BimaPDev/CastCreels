import { useEffect, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { PixelPanel } from "../Pixel";
import { Sprite } from "./Species";

/**
 * The app's Tanks tab as a playable demo: every species you've caught swims in
 * your tank, sized by your personal best. The tank earns pearls while you're
 * away, a fresh catch doubles them, and pearls buy decor and bigger tanks.
 * Tank names, water colours and capacities come from the app's tankGame.ts.
 */

type Fish = { slug: string; name: string; inches: number; caught: number };
type Tank = { id: string; name: string; capacity: number; price: number; water: [string, string, string]; fish: Fish[] };

const TANKS: Tank[] = [
  {
    id: "creek",
    name: "Creek Jar",
    capacity: 4,
    price: 0,
    water: ["#5E8FA0", "#4D7A8C", "#3A5A68"],
    fish: [
      { slug: "bluegill", name: "Bluegill", inches: 7.8, caught: 14 },
      { slug: "largemouth-bass", name: "Largemouth bass", inches: 18.2, caught: 6 },
      { slug: "pumpkinseed", name: "Pumpkinseed", inches: 6.4, caught: 3 },
      { slug: "yellow-perch", name: "Yellow perch", inches: 9.1, caught: 5 },
    ],
  },
  {
    id: "pond",
    name: "Farm Pond",
    capacity: 6,
    price: 120,
    water: ["#7FA38A", "#5C8770", "#3F6653"],
    fish: [
      { slug: "channel-catfish", name: "Channel catfish", inches: 24.5, caught: 2 },
      { slug: "black-crappie", name: "Black crappie", inches: 11.3, caught: 7 },
      { slug: "chain-pickerel", name: "Chain pickerel", inches: 21.5, caught: 1 },
      { slug: "bluegill", name: "Bluegill", inches: 7.8, caught: 14 },
      { slug: "white-perch", name: "White perch", inches: 10.2, caught: 9 },
    ],
  },
  {
    id: "lake",
    name: "Glacier Lake",
    capacity: 8,
    price: 400,
    water: ["#7DB4C9", "#4F8FAE", "#2E5F7E"],
    fish: [
      { slug: "lake-trout", name: "Lake trout", inches: 27.0, caught: 1 },
      { slug: "rainbow-trout", name: "Rainbow trout", inches: 16.4, caught: 4 },
      { slug: "brook-trout", name: "Brook trout", inches: 10.6, caught: 3 },
      { slug: "smallmouth-bass", name: "Smallmouth bass", inches: 15.1, caught: 5 },
      { slug: "walleye", name: "Walleye", inches: 22.3, caught: 2 },
    ],
  },
  {
    id: "bigwater",
    name: "Big Water",
    capacity: 12,
    price: 1200,
    water: ["#4C7A9A", "#2F5876", "#1C3650"],
    fish: [
      { slug: "striped-bass", name: "Striped bass", inches: 31.0, caught: 3 },
      { slug: "muskellunge", name: "Muskellunge", inches: 42.0, caught: 1 },
      { slug: "blue-catfish", name: "Blue catfish", inches: 34.5, caught: 2 },
      { slug: "northern-pike", name: "Northern pike", inches: 29.0, caught: 1 },
      { slug: "white-bass", name: "White bass", inches: 13.2, caught: 8 },
    ],
  },
];

// Decor along the floor, from the footer's seabed art.
const DECOR = [
  { src: "kelp", w: 28, h: 72, x: 9, anim: true },
  { src: "rock", w: 32, h: 18, x: 30 },
  { src: "seagrass", w: 28, h: 24, x: 52, anim: true },
  { src: "coral_branch", w: 42, h: 34, x: 74 },
  { src: "kelp", w: 28, h: 72, x: 92, anim: true, flip: true },
];

/** Width as a share of the tank, log-scaled from the personal best like the app's fishPixelSize. */
function fishWidth(inches: number) {
  const cm = Math.max(8, Math.min(150, inches * 2.54));
  const t = (Math.log(cm) - Math.log(8)) / (Math.log(150) - Math.log(8));
  return 14 + t * 16; // 14% to 30% of the tank
}

function TankFish({ f, i, count, onPick }: { f: Fish; i: number; count: number; onPick: (f: Fish) => void }) {
  const w = fishWidth(f.inches);
  // Spread the fish through the water column, bigger fish cruising slower.
  const top = 8 + (i / Math.max(1, count - 1)) * 52 + ((i * 37) % 7);
  const cross = 7 + ((i * 2.3) % 3) + w / 8;
  const phase = -((i * 3.1) % (cross * 2));
  const timing = { animationDuration: `${cross}s`, animationDelay: `${phase}s` };
  return (
    <div
      className="tank-cross absolute inset-x-0"
      style={{ top: `${top}%`, ["--fw" as string]: `${w}%`, ...timing } as CSSProperties}
    >
      <div style={{ width: `${w}%` }}>
        <div className="animate-[fish-bob_3.6s_ease-in-out_infinite]" style={{ animationDelay: `${-i * 0.9}s` }}>
          <div className="tank-face" style={{ animationDuration: `${cross * 2}s`, animationDelay: `${phase}s` }}>
            <button
              type="button"
              onClick={() => onPick(f)}
              aria-label={`${f.name}, best ${f.inches} inches`}
              className="block w-full cursor-pointer"
            >
              <Sprite slug={f.slug} play="always" className="w-full" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A pixel pearl, for the counter. */
function Pearl({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 6 6" className={cn("pixel inline-block", className)} shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#3C2F2F" d="M1 0h4v1h1v4h-1v1h-4v-1h-1v-4h1z" />
      <path fill="#E9E2EE" d="M1 1h4v4h-4z" />
      <path fill="#B9AEC4" d="M4 3h1v2h-3v-1h2z" />
      <path fill="#FFFFFF" d="M2 2h1v1h-1z" />
    </svg>
  );
}

function PixelButton({ onClick, disabled, children }: { onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="bg-amber px-3 py-1.5 font-mono text-sm font-semibold text-ink shadow-[0_4px_0_#A03D20] transition-transform active:translate-y-1 active:shadow-none disabled:bg-cream/20 disabled:text-cream-dim disabled:shadow-none"
    >
      {children}
    </button>
  );
}

export default function Tanks() {
  const [tankId, setTankId] = useState("creek");
  const [pearls, setPearls] = useState(1284);
  const [murky, setMurky] = useState(true);
  const [feed, setFeed] = useState(0);
  const [bonus, setBonus] = useState(0);
  const [picked, setPicked] = useState<Fish | null>(null);
  const tank = TANKS.find((t) => t.id === tankId)!;

  // Pearls trickle in, twice as fast with the tide bonus from a recent real catch.
  useEffect(() => {
    const id = window.setInterval(() => setPearls((p) => p + 2), 1400);
    return () => window.clearInterval(id);
  }, []);

  // Left alone, the water clouds over again (the app takes days; the demo takes seconds).
  useEffect(() => {
    if (murky) return;
    const id = window.setTimeout(() => setMurky(true), 20000);
    return () => window.clearTimeout(id);
  }, [murky]);

  const clean = () => {
    setMurky(false);
    setPearls((p) => p + 5);
    setBonus((b) => b + 1);
  };

  return (
    <section id="how-it-works" data-leap="drop" className="mx-auto grid w-full max-w-6xl scroll-mt-24 items-center gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:gap-8">
      <div className="min-w-0 lg:col-span-5">
        <h2 className="heading-2 text-ink dark:text-cream">Every catch moves into your tank.</h2>
        <p className="title-1 mt-5 max-w-md text-ink-mid dark:text-cream-mid">
          Each species you land swims in your tank, sized by your personal best. It earns pearls while you're away, and
          a fresh catch doubles them.
        </p>
        <p className="body-1 mt-4 max-w-md text-ink-mid dark:text-cream-mid">
          Spend pearls on decor and bigger tanks. Fish can't be bought. The only way to stock it is to go fishing.
        </p>
      </div>

      <PixelPanel tone="dark" className="min-w-0 lg:col-span-6 lg:col-start-7">
        <div className="p-3 sm:p-5">
          {/* HUD: pearls and the tide bonus. */}
          <div className="flex items-center justify-between gap-3">
            <span className="relative inline-flex items-center gap-2 font-mono text-2xl font-bold tabular-nums text-cream">
              <Pearl className="h-6 w-6" />
              {pearls.toLocaleString("en-US")}
              {bonus > 0 && (
                <span key={bonus} className="absolute -top-4 right-0 font-mono text-sm text-amber-light animate-[pearl-pop_900ms_ease-out_forwards]">
                  +5
                </span>
              )}
            </span>
            <span className="inline-flex items-center gap-2 bg-amber/15 px-2 py-1 font-mono text-sm font-semibold text-amber-light">
              <span className="h-2 w-2 bg-amber animate-[blink_1.2s_steps(1)_infinite]" aria-hidden="true" />
              Tide ×2
            </span>
          </div>

          {/* Tank picker. */}
          <div className="mt-4 grid grid-cols-2 gap-1 sm:flex" role="tablist" aria-label="Tanks">
            {TANKS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={t.id === tankId}
                onClick={() => {
                  setTankId(t.id);
                  setPicked(null);
                }}
                className={cn(
                  "px-2.5 py-1 font-mono text-sm transition-colors",
                  t.id === tankId ? "bg-cream text-ink" : "bg-cream/10 text-cream-mid hover:bg-cream/20",
                )}
              >
                {t.name}
              </button>
            ))}
          </div>

          {/* The tank. */}
          <div
            className="relative mt-3 aspect-[16/11] overflow-hidden shadow-[inset_0_0_0_3px_rgba(0,0,0,0.35)] transition-[background] duration-700"
            style={{ background: `linear-gradient(${tank.water[0]}, ${tank.water[1]} 55%, ${tank.water[2]})` }}
          >
            {/* Surface glint. */}
            <div className="absolute inset-x-0 top-0 h-1.5 bg-white/25" aria-hidden="true" />
            <div className="absolute inset-x-0 top-1.5 h-1 bg-white/10" aria-hidden="true" />

            {/* Decor, behind the fish. */}
            {DECOR.map((d, i) => (
              <div
                key={i}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 -translate-x-1/2"
                style={{ left: `${d.x}%`, width: `${d.w * 0.32}%` }}
              >
                {d.anim ? (
                  <Sprite slug="" src={`/seabed/${d.src}.png`} ratio={d.w / d.h} dur={1600} play="always" className={cn("w-full", d.flip && "-scale-x-100")} />
                ) : (
                  <img src={`/seabed/${d.src}.png`} alt="" className="pixel block h-auto w-full" />
                )}
              </div>
            ))}

            {/* Sand. */}
            <div
              aria-hidden="true"
              className="pixel absolute inset-x-0 bottom-0 h-10 bg-repeat-x"
              style={{ backgroundImage: "url(/seabed/sand.png)", backgroundSize: "auto 100%" }}
            />

            {tank.fish.map((f, i) => (
              <TankFish key={`${tank.id}-${f.slug}`} f={f} i={i} count={tank.fish.length} onPick={setPicked} />
            ))}

            {/* Food flakes, one pinch per tap. */}
            {feed > 0 && (
              <div key={feed} className="pointer-events-none absolute inset-0" aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (
                  <span
                    key={i}
                    className="absolute top-2 h-1.5 w-2 bg-[#E8B46A] opacity-0 animate-[flake-fall_2.6s_ease-out_forwards]"
                    style={{ left: `${34 + ((i * 29) % 32)}%`, animationDelay: `${i * 70}ms`, ["--drift" as string]: `${((i * 13) % 30) - 15}px` }}
                  />
                ))}
              </div>
            )}

            {/* Murk: water clouds after a few days. One tap clears it. */}
            <div
              aria-hidden="true"
              className={cn("pointer-events-none absolute inset-0 bg-[rgba(92,98,58,0.3)] transition-opacity duration-1000", murky ? "opacity-100" : "opacity-0")}
            />

            {/* What you tapped. */}
            {picked && (
              <div className="pointer-events-none absolute left-2 top-3 bg-ink/85 px-2.5 py-1.5 font-mono text-sm text-cream">
                {picked.name} · best <span className="text-amber-light">{picked.inches} in</span> · caught {picked.caught}×
              </div>
            )}
          </div>

          {/* Controls. */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-sm text-cream-mid">
              {tank.fish.length} / {tank.capacity} fish
              {tank.price > 0 && (
                <span className="text-cream-dim">
                  {" "}· <Pearl className="h-3.5 w-3.5 align-[-2px]" /> {tank.price.toLocaleString("en-US")}
                </span>
              )}
            </span>
            <span className="flex gap-2">
              <PixelButton onClick={() => setFeed((n) => n + 1)}>Feed</PixelButton>
              <PixelButton onClick={clean} disabled={!murky}>
                {murky ? "Clean" : "Sparkling"}
              </PixelButton>
            </span>
          </div>
        </div>
      </PixelPanel>
    </section>
  );
}
