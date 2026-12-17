import { useEffect, useRef } from "react";
import { Sprite } from "./Species";
import { PHONE_FISH_EVENT } from "./SnapShare";

/**
 * The hero's brook trout, carried down the page by the scroll in two jumps.
 *
 *  1. Card → phone. It arcs off the catch card and lands in the SnapShare phone's camera,
 *     exactly where the photo's fish sits. The phone was showing empty water ("Waiting for
 *     a fish"); once the trout lands it locks focus and takes the shot (PHONE_FISH_EVENT).
 *  2. Phone → water. As the phone scrolls away the trout leaps out of it, nose up and off the
 *     top of the screen, waits out of sight while the Tanks section ([data-leap="drop"])
 *     scrolls in, then falls into the HookBook water with an 8-bit splash and hands off to
 *     the lane's own brook trout, which swims on from where it landed.
 *
 * Scrolling back up plays it all in reverse. Positions are in document coordinates, so the
 * browser scrolls the fish natively and only the flight progress changes per frame (eased
 * toward the scroll for a gliding feel). Runs for everyone, Reduce Motion included.
 */
const LANE_W = 136; // the lane brook trout's width (SwimLane SCHOOL)
// Slack (px of scroll) around the phone hand-off, so small scrolls there don't flip the trout
// back and forth between the flier and the phone (which would replay the phone's snap each time).
const SLACK = 140;
// Where the photo's fish sits in the phone screen (SnapShare Photo): centre, width, tilt.
const PHONE_FISH = { y: 0.46, w: 1.12, rot: -6 };

const tell = (inPhone: boolean) => window.dispatchEvent(new CustomEvent(PHONE_FISH_EVENT, { detail: inPhone }));

export default function FishLeap() {
  const fishRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fish = fishRef.current;
    const splash = splashRef.current;
    const from = document.querySelector<HTMLElement>('[data-leap="from"]');
    const phone = document.querySelector<HTMLElement>('[data-leap="phone"]');
    const lane = document.querySelector<HTMLElement>('[data-leap="lane"]');
    const swimmer = document.querySelector<HTMLElement>('[data-leap="swimmer"]');
    const drop = document.querySelector<HTMLElement>('[data-leap="drop"]');
    const root = fish?.offsetParent as HTMLElement | null;
    if (!fish || !splash || !from || !phone || !lane || !swimmer || !root) {
      tell(true); // no leap: let the phone play on its own
      return;
    }

    const at = Number(swimmer.dataset.at ?? 18) / 100;
    // Positions (px, relative to root) and scroll marks (px). In order:
    //   0 ── sP: card → phone   sP ── sQ: in the phone   sQ ── sA: out of the phone, off screen
    //   sA ── sB: hidden above the screen   sB ── s1: falls into the lane
    const m = {
      rt: 0, w0: 1, sx: 0, sy: 0,
      px: 0, py: 0, pw: 1,
      ex: 0, ey: 0, surface: 0, laneW: 1, landX: 0,
      hx: 0, hy: 0, jump: 200,
      sP: 1, sQ: 2, sA: 3, sB: 4, s1: 5,
    };

    const measure = () => {
      const rr = root.getBoundingClientRect();
      const fr = from.getBoundingClientRect();
      const pr = phone.getBoundingClientRect();
      const lr = lane.getBoundingClientRect();
      const vh = window.innerHeight;
      const sy = window.scrollY;
      m.rt = rr.top + sy;
      m.w0 = fr.width;
      m.sx = fr.left + fr.width / 2 - rr.left;
      m.sy = fr.top + fr.height / 2 - rr.top;

      m.pw = pr.width * PHONE_FISH.w;
      m.px = pr.left + pr.width / 2 - rr.left;
      m.py = pr.top + pr.height * PHONE_FISH.y - rr.top;

      m.laneW = lr.width;
      // Land a little right of the phone, so it dives forward (it faces right).
      m.landX = Math.min(Math.max(m.px - (lr.left - rr.left) + lr.width * 0.06, lr.width * 0.15), lr.width * 0.85);
      m.ex = lr.left - rr.left + m.landX;
      m.ey = lr.top - rr.top + lr.height * 0.22 + LANE_W / 4; // the swimmer's row, centred
      m.surface = lr.top - rr.top + 14;

      m.jump = Math.min(260, vh * 0.28);
      m.hx = m.px + (m.ex - m.px) * 0.35;
      m.hy = -(m.pw * 0.6 + 60); // just above the top of the screen, out of sight

      const phoneMid = pr.top + pr.height / 2 + sy;
      // Lands in the phone when the phone is centred on screen, leaves as it nears the top.
      m.sP = Math.max(160, phoneMid - vh * 0.5);
      m.sQ = Math.max(m.sP + 160, phoneMid - vh * 0.15);
      m.sA = m.sQ + vh * 0.3;
      m.s1 = Math.max(m.sA + 260, m.ey + m.rt - vh * 0.65); // lands while the water is low on screen
      const dropTop = drop ? drop.getBoundingClientRect().top + sy : m.sA;
      m.sB = Math.min(Math.max(m.sA + 1, dropTop - vh * 0.75), m.s1 - 200);
      fish.style.width = `${m.w0}px`;
    };

    const show = (el: HTMLElement, on: boolean) => (el.style.visibility = on ? "visible" : "hidden");

    // Put the lane's brook trout exactly where the leaper landed, then let it swim on.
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
    let inPhone: boolean | null = null;
    let below = false; // fish centre under the surface
    let frame = 0;

    const target = () => Math.min(m.s1, Math.max(0, window.scrollY));
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    // Where the fish waits out of sight: fixed just above the screen, moving down the page with the scroll.
    const glideY = (s: number) => s + m.hy - m.rt;

    const render = () => {
      const atCard = p <= 0.5;
      // In the phone from sP to sQ, with slack: once in, it stays until the scroll is clearly back
      // above sP; coming back up from below, it settles in a little before sQ, where the flier
      // is already sitting on the phone (the leave flight starts there), so nothing jumps.
      const nowInPhone = inPhone
        ? p >= m.sP - SLACK && p < m.sQ
        : p >= m.sP && p < m.sQ - SLACK;
      const hidden = p >= m.sA && p < m.sB;
      const done = p >= m.s1 - 0.5;

      show(from, atCard);
      show(fish, !atCard && !nowInPhone && !hidden && !done);

      if (nowInPhone !== inPhone) {
        inPhone = nowInPhone;
        tell(nowInPhone);
      }
      if (done && !landed) {
        landed = true;
        handOff();
      } else if (!done && landed) {
        landed = false;
        show(swimmer, false);
      }
      if (atCard || nowInPhone || hidden || done) return;

      const big = LANE_W / m.w0;
      const inP = m.pw / m.w0;
      const mid = (inP + big) / 2;
      let x: number, y: number, rot: number, scale: number, falling = 0;

      if (p < m.sP) {
        // 1. Card → phone: a hop up and over, dropping into the camera frame.
        const t = clamp01(p / m.sP);
        const k = smooth(t);
        x = lerp(m.sx, m.px, k);
        y = lerp(m.sy, m.py, k) - m.jump * Math.sin(Math.PI * Math.min(1, t / 0.9));
        rot = -30 * (1 - t) + 34 * Math.sin(Math.PI * t) + PHONE_FISH.rot * t;
        scale = lerp(1, inP, k);
      } else if (p < m.sA) {
        // 2a. Out of the phone, nose up and off the top of the screen.
        const t = clamp01((p - m.sQ) / (m.sA - m.sQ));
        const k = smooth(t);
        x = lerp(m.px, m.hx, k);
        y = lerp(m.py, glideY(m.sA), t * t);
        rot = lerp(PHONE_FISH.rot, -45, k);
        scale = lerp(inP, mid, k);
      } else {
        // 2b. Back in from above, nose-down, into the water.
        const t = clamp01((p - m.sB) / (m.s1 - m.sB));
        falling = t;
        const k = smooth(t);
        x = lerp(m.hx, m.ex, k);
        y = glideY(m.sB) + (m.ey - glideY(m.sB)) * t * (0.35 + 0.65 * t); // gravity, but it clears the top edge sooner
        rot = 30 + 25 * k;
        scale = lerp(mid, big, k);
      }
      fish.style.transform = `translate3d(${x - m.w0 / 2}px, ${y - m.w0 / 4}px, 0) rotate(${rot}deg) scale(${scale})`;
      // Splash once each time it breaks the surface on the way down.
      const isBelow = y > m.surface;
      if (isBelow && !below && falling > 0.5) playSplash(x);
      below = isBelow;
    };

    const tick = () => {
      const goal = target();
      p += (goal - p) * 0.18;
      if (Math.abs(goal - p) < 0.5) p = goal;
      render();
      frame = goal !== p ? requestAnimationFrame(tick) : 0;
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
    if (p < m.s1 - 0.5) show(swimmer, false);
    render();
    if (p >= m.s1 - 0.5) handOff();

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
        <Sprite slug="brook-trout" play="always" className="w-full drop-shadow-[0_10px_0_rgba(34,34,31,0.18)]" />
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
