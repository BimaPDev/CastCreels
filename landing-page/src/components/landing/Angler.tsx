import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Easter egg for the sunset band: startle 5 to 8 fish (FishEasterEgg) and an angler rows in from the right, casts,
 * hooks something (a random fish or a blue crab), holds it up, then rows off to the left.
 * Art is art/angler.px.js at --s screen px per art px (2.5 on desktop, 2 on phones), a touch
 * finer than the swells she floats on so she stays a small figure on the sea.
 */

const W = 50; // boat sprite, art px
const H = 40;

type Pose = "row" | "fish" | "reel" | "cheer";
const POSES: Record<Pose, { frames: number; ms: number }> = {
  row: { frames: 4, ms: 668 },
  fish: { frames: 2, ms: 1000 },
  reel: { frames: 2, ms: 334 },
  cheer: { frames: 2, ms: 500 },
};

const CATCHES = [
  { id: "perch", name: "Yellow perch", w: 16, h: 9 },
  { id: "bass", name: "Largemouth bass", w: 16, h: 9 },
  { id: "trout", name: "Brook trout", w: 16, h: 9 },
  { id: "bluegill", name: "Bluegill", w: 16, h: 9 },
  { id: "crab", name: "Blue crab", w: 16, h: 10 },
];

// Timeline, ms from the tap.
const T = { rowIn: 3600, wait: 2200, bite: 600, reel: 1400, cheer: 2600, rowOut: 5200 };

const px = (n: number) => `calc(${n} * var(--s))`;

function Strip({ src, frames, ms, style }: { src: string; frames: number; ms: number; style?: CSSProperties }) {
  return (
    <div
      className="absolute bg-no-repeat [image-rendering:pixelated]"
      style={{
        backgroundImage: `url(${src})`,
        backgroundSize: `${frames * 100}% 100%`,
        animation: `sprite-swim ${ms}ms steps(${frames}, jump-none) infinite`,
        ...style,
      }}
    />
  );
}

export default function Angler({ trip, onDone }: { trip: number; onDone: () => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const boat = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<Pose | null>(null);
  const [bite, setBite] = useState(false);
  const [catchIdx, setCatchIdx] = useState(0);
  const last = useRef(-1);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (!trip) return;
    const el = stage.current;
    const b = boat.current;
    if (!el || !b) return;

    // Something different from last time.
    let pick = Math.floor(Math.random() * CATCHES.length);
    if (pick === last.current) pick = (pick + 1) % CATCHES.length;
    last.current = pick;
    setCatchIdx(pick);

    const s = parseFloat(getComputedStyle(el).getPropertyValue("--s")) || 4;
    const width = el.clientWidth;
    const boatW = W * s;
    // Stop left of the sun on wide screens, mid-band on phones; snap to the pixel grid.
    const stopAt = Math.round((width * (width < 640 ? 0.34 : 0.5)) / s) * s;
    const start = Math.ceil(width / s) * s;
    const exit = -Math.ceil(boatW / s) * s - s;

    // Glide in whole art pixels, like a sprite on a game screen.
    const move = (from: number, to: number, ms: number) =>
      b.animate([{ transform: `translate3d(${from}px,0,0)` }, { transform: `translate3d(${to}px,0,0)` }], {
        duration: ms,
        easing: `steps(${Math.max(1, Math.round(Math.abs(to - from) / s))}, jump-none)`,
        fill: "forwards",
      });

    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    let t = 0;
    setPose("row");
    setBite(false);
    const anims = [move(start, stopAt, T.rowIn)];
    at((t += T.rowIn), () => setPose("fish"));
    at((t += T.wait), () => setBite(true));
    at((t += T.bite), () => {
      setBite(false);
      setPose("reel");
    });
    at((t += T.reel), () => setPose("cheer"));
    at((t += T.cheer), () => {
      setPose("row");
      anims.push(move(stopAt, exit, T.rowOut));
    });
    at((t += T.rowOut), () => {
      setPose(null);
      done.current();
    });

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      anims.forEach((a) => a.cancel());
    };
  }, [trip]);

  const c = CATCHES[catchIdx]!;
  const meta = pose ? POSES[pose] : null;

  return (
    <div
      ref={stage}
      className="pointer-events-none absolute inset-x-0 bottom-[50px] [--s:2px] sm:bottom-[54px] sm:[--s:2.5px]"
      style={{ height: px(H) }}
    >
      <div ref={boat} aria-hidden="true" className="absolute left-0 top-0" style={{ width: px(W), height: px(H), visibility: pose ? "visible" : "hidden" }}>
        {/* Bob on the swell, a whole pixel at a time. */}
        <div className="absolute inset-0 animate-[boat-bob_1.6s_steps(1,end)_infinite]">
          {pose && meta && <Strip key={pose} src={`/angler/angler_${pose}.png`} frames={meta.frames} ms={meta.ms} style={{ inset: 0 }} />}

          {/* The bite: a pixel "!" over her hat. */}
          {bite && (
            <span className="absolute font-mono font-bold leading-none text-card animate-[pop-in_200ms_steps(2)_both]" style={{ left: px(23), top: px(-9), fontSize: px(8) }}>
              !
            </span>
          )}

          {/* Reeling: the catch comes up the line, hanging head-up. */}
          {pose === "reel" && (
            <div
              className="absolute animate-[catch-rise_1400ms_steps(14)_both]"
              style={{ left: px(9.5 - c.w / 2), top: px(10), width: px(c.w), height: px(c.h), ["--rise" as string]: px(28) }}
            >
              <img src={`/angler/catch_${c.id}.png`} alt="" className="pixel block h-full w-full" style={{ transform: c.id === "crab" ? undefined : "rotate(90deg)" }} />
            </div>
          )}

          {/* Held out to show it off, with its name. */}
          {pose === "cheer" && (
            <>
              <img
                src={`/angler/catch_${c.id}.png`}
                alt=""
                className="pixel absolute"
                style={{ left: px(9 - c.w / 2), top: px(9), width: px(c.w), height: px(c.h) }}
              />
              <span
                className="absolute whitespace-nowrap bg-card px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink shadow-[3px_3px_0_rgba(0,0,0,0.35)] animate-[pop-in_240ms_steps(3)_both] sm:text-xs"
                style={{ left: px(2), top: px(-4) }}
              >
                {c.name}!
              </span>
            </>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {pose === "cheer" ? `The angler caught a ${c.name.toLowerCase()} and rows away.` : ""}
      </p>
    </div>
  );
}
