import { useEffect, useRef } from "react";
import { Sprite } from "./Species";

/**
 * The hero's red drum leaps off the catch card and dives into the HookBook water.
 *
 * Its flight is tied to scroll: from the top of the page until the water's landing
 * point reaches the middle of the screen, the fish arcs from the card to the water,
 * shrinking to school size and turning nose-down. It splashes through the surface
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
    const m = { sx: 0, sy: 0, w0: 1, ex: 0, ey: 0, surface: 0, s1: 1, landX: 0, laneW: 1, jump: 160 };

    const measure = () => {
      const rr = root.getBoundingClientRect();
      const fr = from.getBoundingClientRect();
      const lr = lane.getBoundingClientRect();
      m.w0 = fr.width;
      m.sx = fr.left + fr.width / 2 - rr.left;
      m.sy = fr.top + fr.height / 2 - rr.top;
      m.laneW = lr.width;
      // Land a little right of where the fish starts, so it leaps forward (it faces right).
      m.landX = Math.min(Math.max(m.sx - (lr.left - rr.left) + lr.width * 0.06, lr.width * 0.15), lr.width * 0.85);
      m.ex = lr.left - rr.left + m.landX;
      m.ey = lr.top - rr.top + lr.height * 0.22 + LANE_W / 4; // the swimmer's row, centred
      m.surface = lr.top - rr.top + 14;
      m.s1 = Math.max(240, m.ey - window.innerHeight * 0.5);
      m.jump = Math.min(280, window.innerHeight * 0.3);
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

    let p = 0;
    let landed = false;
    let below = false; // fish centre under the surface
    let frame = 0;

    const target = () => Math.min(1, Math.max(0, window.scrollY / m.s1));

    const render = () => {
      const e = p;
      if (e <= 0.001) {
        show(fish, false);
        show(from, true);
      } else if (e >= 0.995) {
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
        const ease = e * e * (3 - 2 * e);
        const x = m.sx + (m.ex - m.sx) * e;
        // The jump peaks early (a quarter of the way) so the fish clears the card while the page is
        // still scrolling it away; after that the water rises to meet it.
        const hop = Math.sin(Math.PI * Math.min(e / 0.55, 1));
        const y = m.sy + (m.ey - m.sy) * e - m.jump * hop;
        const scale = 1 + (LANE_W / m.w0 - 1) * ease;
        // Nose up off the card, level at the top, nose down into the water.
        const turn = Math.min(1, Math.max(0, (e - 0.12) / 0.78));
        const rot = -30 + 85 * turn * turn * (3 - 2 * turn);
        fish.style.transform = `translate3d(${x - m.w0 / 2}px, ${y - m.w0 / 4}px, 0) rotate(${rot}deg) scale(${scale})`;
        // Splash once each time it breaks the surface on the way down.
        const isBelow = y > m.surface;
        if (isBelow && !below && e > 0.5) playSplash(x);
        below = isBelow;
      }
    };

    const tick = () => {
      const goal = target();
      p += (goal - p) * 0.18;
      if (Math.abs(goal - p) < 0.0008) p = goal;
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
    if (p < 0.995) show(swimmer, false);
    render();
    if (p >= 0.995) handOff();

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
