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
        font: "700 28px 'Pixelify Sans', monospace",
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
