import { useEffect, useRef } from "react";
import { Sprite } from "./Species";

/**
 * The hero's red drum leaps off the catch card and dives into the HookBook water.
 *
 * Its flight is tied to scroll, in three parts: it leaps off the card and out through the
 * top of the screen, stays hidden while the section in between (SnapShare) scrolls by, and
 * once the Sessions section ([data-leap="drop"]) is on screen it falls back in from above,
 * growing to school size, nose-down. It splashes through the surface
 * (8-bit splash) and hands off to the lane's own red drum, which swims on from the
 * exact spot it landed. Scrolling back up reverses the jump onto the card.
 *
 * Positions are in document coordinates, so the browser scrolls the fish natively and
 * only the flight progress changes per frame (eased toward the scroll for a gliding feel).
 * Runs for everyone, Reduce Motion included (a product decision).
 */
const LANE_W = 136; // the lane red drum's width (SwimLane SCHOOL)

export default function FishLeap() {
  const fishRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fish = fishRef.current;
    const splash = splashRef.current;
    const from = document.querySelector<HTMLElement>('[data-leap="from"]');
    const lane = document.querySelector<HTMLElement>('[data-leap="lane"]');
    const swimmer = document.querySelector<HTMLElement>('[data-leap="swimmer"]');
    const root = fish?.offsetParent as HTMLElement | null;
    if (!fish || !splash || !from || !lane || !swimmer || !root) return;

    const at = Number(swimmer.dataset.at ?? 18) / 100;
    const drop = document.querySelector<HTMLElement>('[data-leap="drop"]');
    // Scroll positions (px): the leap carries the fish off the top of the screen by sA; it stays
    // hidden up there (screen height hy) until the drop section scrolls in at sB, then falls
    // back in from above and lands in the water at s1.
    const m = { sx: 0, sy: 0, w0: 1, ex: 0, ey: 0, surface: 0, laneW: 1, landX: 0, jump: 160, rt: 0, hx: 0, hy: 0, sA: 1, sB: 1, s1: 1 };

    const measure = () => {
      const rr = root.getBoundingClientRect();
      const fr = from.getBoundingClientRect();
      const lr = lane.getBoundingClientRect();
      const vh = window.innerHeight;
      m.rt = rr.top + window.scrollY; // root's top in page coordinates
      m.w0 = fr.width;
      m.sx = fr.left + fr.width / 2 - rr.left;
      m.sy = fr.top + fr.height / 2 - rr.top;
      m.laneW = lr.width;
      // Land a little right of where the fish starts, so it leaps forward (it faces right).
      m.landX = Math.min(Math.max(m.sx - (lr.left - rr.left) + lr.width * 0.06, lr.width * 0.15), lr.width * 0.85);
      m.ex = lr.left - rr.left + m.landX;
      m.ey = lr.top - rr.top + lr.height * 0.22 + LANE_W / 4; // the swimmer's row, centred
      m.surface = lr.top - rr.top + 14;
      m.jump = Math.min(280, vh * 0.3);
      m.hx = m.sx + (m.ex - m.sx) * 0.35;
      m.hy = -(m.w0 * 0.6 + 60); // just above the top of the screen, out of sight
      m.s1 = Math.max(240, m.ey + m.rt - vh * 0.65); // lands while the water is still low on screen
      // The drop starts once the drop section's top is a quarter of the way up the screen.
      const dropTop = drop ? drop.getBoundingClientRect().top + window.scrollY : 0;
      m.sB = Math.min(Math.max(0, dropTop - vh * 0.75), m.s1 - 200);
      m.sA = Math.max(1, Math.min(vh * 0.45, m.sB * 0.8));
      fish.style.width = `${m.w0}px`;
    };

    const show = (el: HTMLElement, on: boolean) => (el.style.visibility = on ? "visible" : "hidden");

    // Put the lane's red drum exactly where the leaper landed, then let it swim on.
    const handOff = () => {
      const anim = swimmer.getAnimations()[0];
      if (anim) {
        const { duration, delay } = anim.effect!.getTiming();
        const dur = Number(duration);
        let t = ((m.landX - LANE_W / 2 - at * m.laneW) / m.laneW + 1) / 2; // track goes -100% -> 100%
        t = ((t % 1) + 1) % 1;
        anim.currentTime = t * dur + Number(delay ?? 0);
      }
      show(swimmer, true);
    };

    const playSplash = (x: number) => {
      splash.style.left = `${x - 70}px`;
      splash.style.top = `${m.surface - 120}px`;
      splash.animate(
        [
          { opacity: 1, backgroundPosition: "0% 0" },
          { opacity: 1, backgroundPosition: "100% 0", offset: 0.96 },
          { opacity: 0, backgroundPosition: "100% 0" },
        ],
        { duration: 700, easing: "steps(8, jump-none)" },
      );
    };

    let p = 0; // eased scroll position, px
    let landed = false;
    let below = false; // fish centre under the surface
    let frame = 0;

    const target = () => Math.min(m.s1, Math.max(0, window.scrollY));
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

    const render = () => {
      const e = p / m.s1;
      const hidden = p >= m.sA && p < m.sB; // off screen between the leap and the drop
      if (e <= 0.001) {
        show(fish, false);
        show(from, true);
      } else if (e >= 0.995 || hidden) {
        show(fish, false);
        show(from, false);
      } else {
        show(fish, true);
        show(from, false);
      }

      if (e >= 0.995 && !landed) {
        landed = true;
        handOff();
      } else if (e < 0.995 && landed) {
        landed = false;
        show(swimmer, false);
      }

      if (e > 0.001 && e < 0.995) {
        const big = LANE_W / m.w0;
        const mid = 1 + (big - 1) * 0.4; // size while gliding
        // Where the fish waits out of sight: fixed just above the screen, moving down the page with the scroll.
        const glideY = (s: number) => s + m.hy - m.rt;
        let x: number, y: number, rot: number, scale: number, falling = 0;
        if (p < m.sA) {
          // Leap: off the card nose up and out through the top of the screen.
          const t = p / m.sA;
          const k = smooth(t);
          x = m.sx + (m.hx - m.sx) * k;
          y = m.sy + (glideY(m.sA) - m.sy) * k;
          rot = -30 - 15 * k;
          scale = 1 + (mid - 1) * k;
        } else if (p < m.sB) {
          // Out of sight above the screen while the section before the drop scrolls by.
          x = m.hx;
          y = glideY(p);
          rot = 0;
          scale = mid;
        } else {
          // Drop: once the drop section is on screen, fall back in from above, nose-down, into the water.
          const t = clamp01((p - m.sB) / (m.s1 - m.sB));
          falling = t;
          const k = smooth(t);
          x = m.hx + (m.ex - m.hx) * k;
          y = glideY(m.sB) + (m.ey - glideY(m.sB)) * t * (0.35 + 0.65 * t); // gravity, but it clears the top edge sooner
          rot = 30 + 25 * k;
          scale = mid + (big - mid) * k;
        }
        fish.style.transform = `translate3d(${x - m.w0 / 2}px, ${y - m.w0 / 4}px, 0) rotate(${rot}deg) scale(${scale})`;
        // Splash once each time it breaks the surface on the way down.
        const isBelow = y > m.surface;
        if (isBelow && !below && falling > 0.5) playSplash(x);
        below = isBelow;
      }
    };

    const tick = () => {
      const goal = target();
      p += (goal - p) * 0.18;
      if (Math.abs(goal - p) < 0.5) p = goal;
      render();
      frame = Math.abs(goal - p) > 0 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onResize = () => {
      measure();
      kick();
    };

    measure();
    // Start where the page already is: no flight on a reload halfway down.
    p = target();
    if (p / m.s1 < 0.995) show(swimmer, false);
    render();
    if (p / m.s1 >= 0.995) handOff();

    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", onResize);
    // Fonts and images can shift the layout after first paint.
    const late = window.setTimeout(onResize, 1200);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", onResize);
      show(from, true);
      show(swimmer, true);
    };
  }, []);

  return (
    <>
      <div
        ref={fishRef}
        className="pointer-events-none absolute left-0 top-0 z-30 origin-center will-change-transform"
        style={{ visibility: "hidden" }}
        aria-hidden="true"
      >
        <Sprite slug="red-drum" play="always" className="w-full drop-shadow-[0_10px_0_rgba(34,34,31,0.18)]" />
      </div>
      <div
        ref={splashRef}
        className="pixel pointer-events-none absolute left-0 top-0 z-30 h-32 w-[140px] bg-no-repeat [background-size:800%_100%]"
        style={{ backgroundImage: "url(/seabed/splash.png)", opacity: 0 }}
        aria-hidden="true"
      />
    </>
  );
}
