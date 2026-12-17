import { useEffect } from "react";

/** Fired after every 5 to 8 fish taps: the sunset angler rows out (see GetTheApp / Angler). */
export const GO_FISHING_EVENT = "castcreel:go-fishing";
const nextGoal = () => 5 + Math.floor(Math.random() * 4); // 5, 6, 7 or 8

/**
 * Easter egg: tap or click a swimming fish (anything marked data-fish) and it startles.
 * A pixel "!" pops over it, bubbles burst where you tapped, and it darts off-screen the
 * way it faces with its fins going fast. A few seconds later it fades back into its lane.
 * One listener on the document covers every fish on every page.
 * Startle enough of them (5 to 8, picked at random each time) and an angler goes out fishing.
 */
export default function FishEasterEgg() {
  useEffect(() => {
    const burst = (x: number, y: number) => {
      // A pixel "!" over the tap.
      const bang = document.createElement("span");
      bang.textContent = "!";
      bang.setAttribute("aria-hidden", "true");
      Object.assign(bang.style, {
        position: "fixed",
        left: `${x - 6}px`,
        top: `${y - 52}px`,
        zIndex: "60",
        pointerEvents: "none",
        font: "700 28px ui-monospace, SFMono-Regular, 'JetBrains Mono', Menlo, monospace",
        color: "#f6a37c",
        textShadow: "2px 2px 0 #1b1a17",
      });
      document.body.appendChild(bang);
      bang
        .animate(
          [
            { transform: "translateY(8px) scale(0.6)", opacity: 0 },
            { transform: "translateY(0) scale(1.15)", opacity: 1, offset: 0.25 },
            { transform: "translateY(-4px) scale(1)", opacity: 1, offset: 0.7 },
            { transform: "translateY(-10px) scale(1)", opacity: 0 },
          ],
          { duration: 650, easing: "steps(8, jump-none)" },
        )
        .finished.finally(() => bang.remove());

      // Bubbles rising from the tap.
      for (let i = 0; i < 6; i++) {
        const b = document.createElement("span");
        const size = 5 + ((i * 7) % 6);
        Object.assign(b.style, {
          position: "fixed",
          left: `${x - size / 2 + (i - 2.5) * 7}px`,
          top: `${y - size / 2}px`,
          width: `${size}px`,
          height: `${size}px`,
          zIndex: "60",
          pointerEvents: "none",
          borderRadius: "9999px",
          border: "1.5px solid rgba(191,221,211,0.9)",
          background: "rgba(191,221,211,0.15)",
        });
        document.body.appendChild(b);
        const rise = 40 + ((i * 13) % 40);
        b.animate(
          [
            { transform: "translate(0, 0)", opacity: 0.95 },
            { transform: `translate(${(i % 2 ? 1 : -1) * 6}px, ${-rise}px)`, opacity: 0 },
          ],
          { duration: 700 + i * 90, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" },
        ).finished.finally(() => b.remove());
      }
    };

    // A puff of pixel particles (sand or ink) from a point: they burst out, then settle.
    const puff = (x: number, y: number, colors: string[], count: number, spread: number) => {
      for (let i = 0; i < count; i++) {
        const p = document.createElement("span");
        const size = 4 + (i % 3) * 2;
        Object.assign(p.style, {
          position: "fixed",
          left: `${x - size / 2}px`,
          top: `${y - size / 2}px`,
          width: `${size}px`,
          height: `${size}px`,
          zIndex: "60",
          pointerEvents: "none",
          background: colors[i % colors.length],
        });
        document.body.appendChild(p);
        const a = (i / count) * Math.PI - Math.PI; // the upper half: up and out
        const dx = Math.cos(a) * spread * (0.6 + ((i * 37) % 10) / 20);
        const dy = Math.sin(a) * spread * 0.7;
        p.animate(
          [
            { transform: "translate(0, 0)", opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px)`, opacity: 0.9, offset: 0.45 },
            { transform: `translate(${dx * 1.2}px, ${dy * 0.3}px)`, opacity: 0 },
          ],
          { duration: 900 + (i % 4) * 120, easing: "steps(10, jump-none)" },
        ).finished.finally(() => p.remove());
      }
    };

    // Bottom dwellers don't flee the screen: they move along the floor and settle somewhere new.
    const react = (fish: HTMLElement) => {
      const kind = fish.dataset.react;
      const sprite = fish.querySelector<HTMLElement>(".sprite");
      const r = fish.getBoundingClientRect();
      const done = () => delete fish.dataset.fleeing;

      if (kind === "clamp") {
        // The oyster snaps shut: a hard shake in place.
        fish
          .animate(
            [0, -3, 3, -3, 3, -2, 2, 0].map((x) => ({ transform: `translate3d(${(Number(fish.dataset.ox) || 0) + x}px, 0, 0)` })),
            { duration: 420, easing: "steps(8, jump-none)" },
          )
          .finished.finally(done);
        return;
      }

      const jet = kind === "jet";
      const ox = Number(fish.dataset.ox) || 0;
      let dir = fish.dataset.dir === "left" ? -1 : 1;
      const dist = (jet ? 180 : 100) + Math.random() * (jet ? 80 : 60);
      // Stay on the floor: turn around rather than leave it.
      const floor = fish.closest("[data-seabed]")?.getBoundingClientRect();
      if (floor && (r.left + dir * dist < floor.left + 8 || r.right + dir * dist > floor.right - 8)) {
        dir = -dir;
        fish.dataset.dir = dir < 0 ? "left" : "right";
        sprite?.classList.toggle("-scale-x-100", dir < 0);
      }
      // Settle somewhere clear: not on top of another resident (it would hide it from taps).
      const others = [...(fish.closest("[data-seabed]")?.querySelectorAll<HTMLElement>("[data-react]") ?? [])]
        .filter((o) => o !== fish && o.offsetParent)
        .map((o) => o.getBoundingClientRect());
      const clear = (d: number) =>
        r.left + d >= (floor?.left ?? 0) + 8 &&
        r.right + d <= (floor?.right ?? innerWidth) - 8 &&
        others.every((o) => r.right + d < o.left + 6 || r.left + d > o.right - 6);
      let step = dir * dist;
      if (!clear(step)) {
        const tries = [1.4, 0.6, 1.8, -1, -1.4, -0.6, -1.8].map((k) => dir * dist * k);
        step = tries.find(clear) ?? step;
        if (Math.sign(step) !== dir) {
          dir = -dir;
          fish.dataset.dir = dir < 0 ? "left" : "right";
          sprite?.classList.toggle("-scale-x-100", dir < 0);
        }
      }
      const nx = ox + step;

      // Kick up sand (or ink) where it was lying.
      puff(r.left + r.width / 2, r.bottom - r.height * 0.3, jet ? ["#2a2530", "#3b3442", "#4a4155"] : ["#c9b07a", "#a68d5c", "#e0cd9b"], jet ? 14 : 10, jet ? 70 : 46);

      // Fins (or arms) going flat out while it moves, then still again.
      const wasStill = sprite && !sprite.classList.contains("sprite-swim");
      sprite?.classList.add("sprite-swim");
      sprite?.style.setProperty("--sprite-dur", jet ? "260ms" : "180ms");
      const lift = jet ? 34 : 10;
      const move = fish.animate(
        [
          { transform: `translate3d(${ox}px, 0, 0)` },
          { transform: `translate3d(${ox + step * 0.55}px, ${-lift}px, 0)`, offset: 0.45 },
          { transform: `translate3d(${nx}px, 0, 0)` },
        ],
        { duration: jet ? 900 : 760, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
      );
      move.finished.then(() => {
        fish.style.transform = `translate3d(${nx}px, 0, 0)`;
        fish.dataset.ox = String(nx);
        if (wasStill) sprite?.classList.remove("sprite-swim");
        sprite?.style.removeProperty("--sprite-dur");
        // Settling: a small puff where it lands.
        const e = fish.getBoundingClientRect();
        if (!jet) puff(e.left + e.width / 2, e.bottom - e.height * 0.3, ["#c9b07a", "#a68d5c"], 6, 24);
        done();
      });
    };

    let taps = 0;
    let goal = nextGoal();

    const onDown = (e: PointerEvent) => {
      const fish = (e.target as Element | null)?.closest<HTMLElement>("[data-fish]");
      if (!fish || fish.dataset.fleeing) return;
      fish.dataset.fleeing = "1";
      burst(e.clientX, e.clientY);

      taps += 1;
      if (taps >= goal) {
        taps = 0;
        goal = nextGoal();
        window.dispatchEvent(new CustomEvent(GO_FISHING_EVENT));
      }

      if (fish.dataset.react) {
        react(fish);
        return;
      }

      const dir = fish.dataset.dir === "left" ? -1 : 1;
      const sprite = fish.querySelector<HTMLElement>(".sprite");
      sprite?.style.setProperty("--sprite-dur", "220ms"); // fins going flat out
      const away = (window.innerWidth + fish.getBoundingClientRect().width) * 1.1;
      const dart = fish.animate(
        [
          { transform: "translate3d(0, 0, 0)" },
          { transform: `translate3d(${-dir * 10}px, -4px, 0)`, offset: 0.12 }, // flinch
          { transform: `translate3d(${dir * away}px, -24px, 0)` },
        ],
        { duration: 1000, easing: "cubic-bezier(0.55, 0, 0.85, 0.35)", fill: "forwards" },
      );
      dart.finished.then(() => {
        fish.style.opacity = "0";
        window.setTimeout(() => {
          dart.cancel();
          sprite?.style.removeProperty("--sprite-dur");
          fish.style.opacity = "";
          fish.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: "ease-out" });
          delete fish.dataset.fleeing;
        }, 4500);
      });
    };

    document.addEventListener("pointerdown", onDown, { passive: true });
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  return null;
}
