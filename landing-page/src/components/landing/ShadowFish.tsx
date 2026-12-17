import { useEffect, useRef } from "react";

/**
 * Fish shadows under the Spots lake. They're drawn on a canvas at the map's own resolution
 * (one canvas px = one map px), so every shadow sits on the pixel grid of the art below it.
 * They wander the deep water, turn back from the shallows, and bolt away from a splash.
 */

type Fish = { x: number; y: number; a: number; v: number; len: number; t: number; scare: number };

const CRUISE = 2.6; // map px per second
const BOLT = 26; // speed right after a splash
const SCARE_R = 24; // how close a splash has to be to spook a fish
const SHADOW = "rgba(14, 38, 38, 0.72)";

export default function ShadowFish({
  w,
  h,
  count = 5,
  isDeep,
  isWater,
  splash,
}: {
  w: number;
  h: number;
  count?: number;
  /** True where a shadow may swim. */
  isDeep: (x: number, y: number) => boolean;
  /** True on any water; shadow pixels outside it aren't drawn. */
  isWater: (x: number, y: number) => boolean;
  /** The latest splash, in map px. */
  splash: { id: number; x: number; y: number } | null;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fish = useRef<Fish[]>([]);
  const deep = useRef(isDeep);
  deep.current = isDeep;
  const water = useRef(isWater);
  water.current = isWater;

  // A splash spooks every fish nearby: it turns tail and bolts, faster the closer it was.
  useEffect(() => {
    if (!splash) return;
    for (const f of fish.current) {
      const dx = f.x - splash.x;
      const dy = f.y - splash.y;
      const d = Math.hypot(dx, dy);
      if (d > SCARE_R) continue;
      f.a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.5;
      f.v = BOLT * (1 - (d / SCARE_R) * 0.5);
      f.scare = 1;
    }
  }, [splash]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    let raf = 0;
    let last = 0;
    let visible = true;

    // Drop the school into the deep water once the map's pixels are known.
    const spawn = () => {
      const out: Fish[] = [];
      for (let tries = 0; out.length < count && tries < 2000; tries++) {
        const x = 20 + Math.random() * (w - 40);
        const y = 12 + Math.random() * (h - 24);
        if (!deep.current(Math.round(x), Math.round(y))) continue;
        out.push({ x, y, a: Math.random() * Math.PI * 2, v: CRUISE, len: 5 + (out.length % 3), t: Math.random() * 10, scare: 0 });
      }
      fish.current = out;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = SHADOW;
      for (const f of fish.current) {
        const cx = Math.cos(f.a);
        const cy = Math.sin(f.a);
        // Tail beats faster when it's fleeing.
        const wag = Math.sin(f.t * (f.scare > 0.2 ? 22 : 7)) > 0 ? 1 : -1;
        const seen = new Set<number>();
        const dot = (x: number, y: number) => {
          const px = Math.round(x);
          const py = Math.round(y);
          const k = py * w + px;
          if (seen.has(k)) return;
          seen.add(k);
          if (water.current(px, py)) ctx.fillRect(px, py, 1, 1);
        };
        // Body two pixels wide, tapering to one at the nose and the tail stalk.
        for (let k = 0; k < f.len; k++) {
          const bx = f.x - cx * k;
          const by = f.y - cy * k;
          dot(bx, by);
          if (k >= 1 && k <= f.len - 2) dot(bx - cy, by + cx);
        }
        // A forked tail fin that flicks side to side.
        const tx = f.x - cx * f.len - cy * 0.5;
        const ty = f.y - cy * f.len + cx * 0.5;
        dot(tx - cy * (wag + 0.5), ty + cx * (wag + 0.5));
        dot(tx - cx - cy * wag * 1.5, ty - cy + cx * wag * 1.5);
      }
    };

    const step = (dt: number) => {
      for (const f of fish.current) {
        f.t += dt;
        f.scare = Math.max(0, f.scare - dt * 0.8);
        // Ease back to a cruise after bolting.
        f.v += (CRUISE - f.v) * Math.min(1, dt * 1.6);
        // Wander: a slow, smooth drift in heading.
        if (f.scare < 0.2) f.a += Math.sin(f.t * 0.7 + f.len) * dt * 0.9;
        const nx = f.x + Math.cos(f.a) * f.v * dt;
        const ny = f.y + Math.sin(f.a) * f.v * dt;
        // Look a little ahead so the nose never pokes into the shallows.
        const lx = Math.round(nx + Math.cos(f.a) * 2);
        const ly = Math.round(ny + Math.sin(f.a) * 2);
        if (deep.current(lx, ly) && deep.current(Math.round(nx), Math.round(ny))) {
          f.x = nx;
          f.y = ny;
        } else {
          f.a += Math.PI * (0.5 + Math.random() * 0.5) * (Math.random() < 0.5 ? -1 : 1);
          f.v = Math.min(f.v, CRUISE * 1.5);
        }
      }
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (fish.current.length === 0) spawn();
      step(dt);
      draw();
      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    // Only run while the map is on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (visible && !raf) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);
    raf = requestAnimationFrame(frame);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [w, h, count]);

  return (
    <canvas
      ref={canvas}
      width={w}
      height={h}
      aria-hidden="true"
      className="pixel pointer-events-none absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}
