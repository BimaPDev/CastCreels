import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { PixelPanel } from "../Pixel";
import { Sprite, swatch } from "./Species";

/**
 * 8-bit icons, one string per row ("#" = a lit pixel), drawn on the pixel grid in currentColor.
 */
const ICONS = {
  cloud: ["...###...", "..#...##.", ".##.....#", "#.......#", "#.......#", ".#######."],
  wind: ["......#..", ".......#.", "#######..", ".........", "#########", ".........", "#####....", ".....#..."],
  drop: ["...#...", "...#...", "..#.#..", "..#.#..", ".#...#.", "#.....#", "#.#...#", ".#...#.", "..###.."],
  gauge: ["..#####..", ".#.....#.", "#...#...#", "#...#...#", "#....#..#", ".#.....#.", "..#####.."],
  moon: ["..####..", ".##.....", "##......", "##......", "##......", "##......", ".##.....", "..####.."],
  pin: [".#####.", "#.....#", "#..#..#", "#.....#", ".#...#.", "..#.#..", "...#..."],
} as const;

function PxIcon({ name, className }: { name: keyof typeof ICONS; className?: string }) {
  const rows = ICONS[name];
  const w = Math.max(...rows.map((r) => r.length));
  return (
    <svg viewBox={`0 0 ${w} ${rows.length}`} className={cn("shrink-0", className)} shapeRendering="crispEdges" aria-hidden="true">
      {rows.flatMap((r, y) =>
        [...r].map((c, x) => (c === "#" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="currentColor" /> : null)),
      )}
    </svg>
  );
}

// A morning on Centennial Lake, in the shape of the app's conditions block.
const conditions: { icon: keyof typeof ICONS; label: string; value: string }[] = [
  { icon: "cloud", label: "Sky", value: "Overcast 58°F" },
  { icon: "wind", label: "Wind", value: "NW 4 mph" },
  { icon: "drop", label: "Water", value: "52°F" },
  { icon: "gauge", label: "Pressure", value: "Falling" },
  { icon: "moon", label: "Moon", value: "Waning gibbous" },
];

/** A recessed slot, like an item box in a game. */
const slot = "bg-black/25 shadow-[inset_3px_3px_0_rgba(0,0,0,0.3)]";

/**
 * Tilt toward the cursor, with light moving across the card as it turns.
 * Fine pointers only, eased per frame, transform and opacity only.
 */
function useTilt() {
  const stage = useRef<HTMLElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const sheen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el || !card.current || !sheen.current) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const target = { x: 0, y: 0 };
    const now = { x: 0, y: 0 };
    let frame = 0;
    const tick = () => {
      now.x += (target.x - now.x) * 0.12;
      now.y += (target.y - now.y) * 0.12;
      card.current!.style.transform = `perspective(1200px) rotateX(${(-now.y * 6).toFixed(2)}deg) rotateY(${(now.x * 8).toFixed(2)}deg)`;
      sheen.current!.style.opacity = String(Math.min(0.9, Math.hypot(now.x, now.y)));
      sheen.current!.style.transform = `translate(${(now.x * 30).toFixed(1)}%, ${(now.y * 30).toFixed(1)}%)`;
      frame = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      target.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
      target.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
      kick();
    };
    const leave = () => {
      target.x = 0;
      target.y = 0;
      kick();
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return { stage, card, sheen };
}

/**
 * The hero's subject: one catch record in an 8-bit game window, with the brook trout
 * sprite breaking out of the top edge. It leaps from here into the HookBook water (FishLeap).
 */
export default function CatchCard() {
  const { stage, card, sheen } = useTilt();
  return (
    <figure ref={stage} className="relative mx-auto w-full max-w-[480px] pt-16 sm:pt-20" aria-label="Example catch record in the CastCreel app">
      <div ref={card} className="relative [transform-style:preserve-3d]">
        <div data-leap="from" className="pointer-events-none absolute inset-x-[-4%] -top-16 z-10 animate-land sm:-top-20" style={{ animationDelay: "520ms" }}>
          <Sprite
            slug="brook-trout"
            label="Pixel sprite of a brook trout swimming"
            play="always"
            className="w-full drop-shadow-[0_12px_0_rgba(0,0,0,0.28)]"
          />
        </div>

        <PixelPanel tone="dark">
          <div className="relative overflow-hidden px-4 pb-5 pt-24 text-cream sm:px-6 sm:pb-6 sm:pt-32">
            <div
              ref={sheen}
              className="pointer-events-none absolute -inset-1/4 bg-[radial-gradient(closest-side,rgba(234,228,215,0.10),transparent)] opacity-0"
              aria-hidden="true"
            />
            <div className="relative">
              {/* HUD: what the AI saw, and how sure it is. */}
              <div className="flex items-center justify-between gap-4 font-mono text-sm font-semibold">
                <span className="inline-flex items-center gap-2 text-amber-light">
                  <span className="h-2.5 w-2.5 bg-amber animate-[blink_1.2s_steps(1)_infinite]" aria-hidden="true" />
                  Identified
                </span>
                <span className="inline-flex items-center gap-2 text-cream-mid">
                  <span className="flex gap-[2px]" aria-hidden="true">
                    {Array.from({ length: 10 }, (_, i) => (
                      <span key={i} className={cn("h-2.5 w-1.5", i < 9 ? "bg-amber" : "bg-amber/40")} />
                    ))}
                  </span>
                  97% match
                </span>
              </div>

              <div className="mt-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="heading-3 text-cream">Brook trout</p>
                  <p className="caption-2 italic text-cream-dim">Salvelinus fontinalis</p>
                </div>
                {/* First of its kind: a new page in the HookBook. */}
                <PixelPanel tone="amber" shadow={3} className="mt-1 shrink-0">
                  <p className="px-1.5 py-0.5 text-center font-mono text-xs font-bold leading-tight text-ink">
                    NEW!
                    <span className="block font-semibold">HookBook +1</span>
                  </p>
                </PixelPanel>
              </div>

              {/* The catch, as three item slots. */}
              <dl className="mt-4 grid grid-cols-3 gap-2 font-mono">
                <div className={cn(slot, "px-2.5 py-2")}>
                  <dt className="text-xs text-cream-dim">Length</dt>
                  <dd className="whitespace-nowrap text-base font-bold leading-tight sm:text-lg text-cream tabular-nums">11.4 in</dd>
                </div>
                <div className={cn(slot, "px-2.5 py-2")}>
                  <dt className="text-xs text-cream-dim">Rarity</dt>
                  <dd className="inline-flex items-center gap-1.5 text-base font-bold leading-tight sm:text-lg text-cream">
                    <span className={cn("h-2.5 w-2.5", swatch.rare)} aria-hidden="true" />
                    Rare
                  </dd>
                </div>
                <div className={cn(slot, "px-2.5 py-2")}>
                  <dt className="text-xs text-cream-dim">XP</dt>
                  <dd className="whitespace-nowrap text-base font-bold leading-tight sm:text-lg text-amber-light tabular-nums">+120</dd>
                </div>
              </dl>

              {/* Where and when. */}
              <p className="mt-4 flex items-center gap-2 font-mono text-sm text-cream-mid">
                <PxIcon name="pin" className="h-3.5 w-3 text-amber-light" />
                Centennial Lake, MD · 6:42 AM
              </p>

              {/* Conditions, logged automatically. */}
              <ul className="mt-3 grid grid-cols-2 gap-2 font-mono text-sm" aria-label="Conditions at the catch">
                {conditions.map((c, i) => (
                  <li key={c.label} className={cn(slot, "px-2.5 py-1.5", i === conditions.length - 1 && "col-span-2")}>
                    <span className="flex items-center gap-1.5 text-xs text-cream-dim">
                      <PxIcon name={c.icon} className="h-3 w-auto text-sea-foam" />
                      {c.label}
                    </span>
                    <span className="block truncate text-cream">{c.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </PixelPanel>
      </div>
    </figure>
  );
}
