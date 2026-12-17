import { useEffect, useRef } from "react";
import { CloudSun, Drop, Moon, Waves, Wind, type Icon } from "@phosphor-icons/react";
import { Sprite, TierChip } from "./Species";

const conditions: { icon: Icon; text: string }[] = [
  { icon: CloudSun, text: "Partly cloudy 78°F" },
  { icon: Wind, text: "SW 8 mph" },
  { icon: Drop, text: "Water 71°F" },
  { icon: Waves, text: "Tide incoming" },
  { icon: Moon, text: "Waxing crescent" },
];

/**
 * The hero's subject: one catch record, set in the app's own dark card, with
 * the species illustration breaking out of the top edge like a sticker.
 */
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
 * The hero's subject: one catch record, set in the app's own dark card, with
 * the species illustration breaking out of the top edge like a sticker.
 */
export default function CatchCard() {
  const { stage, card, sheen } = useTilt();
  return (
    <figure ref={stage} className="relative mx-auto w-full max-w-[480px] pt-20 sm:pt-24" aria-label="Example catch record in the CastCreel app">
      <div ref={card} className="relative [transform-style:preserve-3d]">
        <div data-leap="from" className="pointer-events-none absolute inset-x-[-6%] -top-20 z-10 animate-land sm:-top-24" style={{ animationDelay: "520ms" }}>
          <Sprite
            slug="red-drum"
            label="Pixel sprite of a red drum swimming"
            play="always"
            className="w-full drop-shadow-[0_14px_0_rgba(34,34,31,0.22)]"
          />
        </div>

        <div className="relative overflow-hidden rounded-[2rem] bg-night px-6 pb-6 pt-28 text-cream shadow-raised sm:px-8 sm:pb-8 sm:pt-36">
          <div className="night-grain pointer-events-none absolute inset-0" aria-hidden="true" />
          <div
            ref={sheen}
            className="pointer-events-none absolute -inset-1/4 bg-[radial-gradient(closest-side,rgba(234,228,215,0.10),transparent)] opacity-0"
            aria-hidden="true"
          />
          <div className="relative">          <div className="flex items-baseline justify-between gap-4">
            <p className="caption-4 text-amber-light">AI says</p>
            <p className="data text-amber-light">97% match</p>
          </div>
          <p className="heading-3 mt-1 text-cream">Red drum</p>
          <p className="caption-2 italic text-cream-dim">Sciaenops ocellatus</p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="data rounded-full bg-cream/10 px-2.5 py-0.5 text-cream">27.5 in</span>
            <TierChip tier="rare" tone="dark" />
            <span className="caption-4 rounded-full border border-amber/50 px-2.5 py-0.5 text-amber-light">New in your HookBook</span>
          </div>

          <p className="caption-4 mt-6 border-t border-cream/10 pt-4 text-cream-dim">Conditions at the catch</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {conditions.map(({ icon: I, text }) => (
              <li key={text} className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-2.5 py-1">
                <I className="h-3.5 w-3.5 text-cream-dim" aria-hidden="true" />
                <span className="font-mono text-xs text-cream">{text}</span>
              </li>
            ))}
          </ul>
          </div>
        </div>
      </div>
    </figure>
  );
}
