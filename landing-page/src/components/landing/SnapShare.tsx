import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChatCircle, Check, DotsThree, Drop, FacebookLogo, Gauge, Heart, InstagramLogo, Lightning, MapPin, Moon, XLogo, type Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import { PixelPanel } from "../Pixel";
import { Sprite, TierChip } from "./Species";

/*
 * The core loop, played out on a pixel phone: snap a photo, the AI names the fish,
 * and the catch becomes a card to post. It plays on its own while on screen; picking
 * a step stops the loop and replays that step. With reduced motion the flash and the
 * scan are dropped, and the screens settle on their finished frames.
 */

const STEPS: { title: string; body: string; ms: number }[] = [
  { title: "Snap it", body: "Point your camera at the catch. One photo, no forms.", ms: 4000 },
  { title: "Know it", body: "The AI names the species in seconds and measures it.", ms: 5200 },
  { title: "Share it", body: "Your catch becomes a card, ready for Instagram, Facebook, X or anywhere you post.", ms: 5600 },
];

const candidates = [
  { name: "Brook trout", pct: 97 },
  { name: "Brown trout", pct: 2 },
  { name: "Tiger trout", pct: 1 },
];

const conditions: { icon: Icon; text: string }[] = [
  { icon: Drop, text: "Water 52°F" },
  { icon: Gauge, text: "Pressure falling" },
  { icon: Moon, text: "Waning gibbous" },
];

const targets: { icon: Icon; label: string }[] = [
  { icon: InstagramLogo, label: "Instagram" },
  { icon: FacebookLogo, label: "Facebook" },
  { icon: XLogo, label: "X" },
  { icon: DotsThree, label: "More" },
];

/** Fired by FishLeap: true once the hero's trout has landed in the phone, false when it leaves. */
export const PHONE_FISH_EVENT = "castcreel:phone-fish";

/** The "photo": dawn over the river, the fish held up to the lens. */
function Photo({ live, dim, fishY = 46, empty }: { live?: boolean; dim?: boolean; fishY?: number; empty?: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[linear-gradient(to_bottom,theme(colors.sun.light)_0%,theme(colors.sun.DEFAULT)_34%,theme(colors.sea.light)_34%,theme(colors.sea.DEFAULT)_62%,theme(colors.sea.abyss)_100%)]">
      {/* Glints on the water, in hard pixel dashes. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-[38%] space-y-3 opacity-60">
        {[18, 52, 30, 64].map((l, i) => (
          <span key={i} className="block h-1 w-10 bg-sea-foam" style={{ marginLeft: `${l}%` }} />
        ))}
      </div>
      <Sprite
        slug="brook-trout"
        play={live ? "always" : "never"}
        style={{ top: `${fishY}%`, visibility: empty ? "hidden" : undefined }}
        className="absolute left-1/2 w-[112%] -translate-x-1/2 -translate-y-1/2 -rotate-6 drop-shadow-[0_10px_0_rgba(16,44,45,0.45)]"
      />
      {dim && <div aria-hidden="true" className="absolute inset-0 bg-night-deep/55" />}
    </div>
  );
}

/** One corner of the focus box, in chunky amber pixels. */
function Corner({ className }: { className: string }) {
  return <span aria-hidden="true" className={cn("absolute h-6 w-6 border-amber", className)} />;
}

/** `waiting`: the camera is up but there's no fish yet (the hero's trout hasn't jumped in). */
function SnapScreen({ waiting }: { waiting?: boolean }) {
  if (waiting) {
    return (
      <>
        <Photo empty />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-night-deep/60 to-transparent" />
        <div aria-hidden="true" className="absolute inset-0 grid grid-cols-3 grid-rows-3">
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} className="border-b border-r border-cream/15" />
          ))}
        </div>
        <p className="absolute inset-x-0 top-[64%] text-center font-mono text-sm font-semibold text-cream">
          <span className="bg-night-deep/70 px-2 py-1">
            Waiting for a fish<span className="animate-[blink_1s_steps(1)_infinite]">_</span>
          </span>
        </p>
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-9 font-mono text-xs font-semibold text-cream">
          <Lightning weight="fill" className="h-4 w-4" aria-hidden="true" />
          <span className="bg-night-deep/60 px-2 py-0.5">Catch cam</span>
          <span className="w-4" />
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-night-deep/80 pb-6 pt-4">
          <span className="font-mono text-xs font-semibold tracking-widest text-amber-light">PHOTO</span>
          <span className="grid h-16 w-16 place-items-center rounded-full border-4 border-cream/50">
            <span className="block h-11 w-11 rounded-full bg-cream/50" />
          </span>
        </div>
      </>
    );
  }
  return (
    <>
      <Photo live />
      {/* A scrim so the status bar and HUD read against the bright sky. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-night-deep/60 to-transparent" />
      {/* Rule of thirds. */}
      <div aria-hidden="true" className="absolute inset-0 grid grid-cols-3 grid-rows-3">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="border-b border-r border-cream/15" />
        ))}
      </div>
      {/* Focus box snaps onto the fish. */}
      <div className="absolute inset-x-[12%] top-[30%] h-[32%] animate-[focus-lock_480ms_steps(4)_300ms_both]">
        <Corner className="left-0 top-0 border-l-4 border-t-4" />
        <Corner className="right-0 top-0 border-r-4 border-t-4" />
        <Corner className="bottom-0 left-0 border-b-4 border-l-4" />
        <Corner className="bottom-0 right-0 border-b-4 border-r-4" />
      </div>
      <p className="absolute inset-x-0 top-[64%] text-center font-mono text-sm font-semibold text-cream animate-[pop-in_240ms_steps(3)_900ms_both]">
        <span className="bg-night-deep/70 px-2 py-1">Fish in frame</span>
      </p>

      {/* Camera HUD. */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-9 font-mono text-xs font-semibold text-cream">
        <Lightning weight="fill" className="h-4 w-4" aria-hidden="true" />
        <span className="bg-night-deep/60 px-2 py-0.5">Catch cam</span>
        <span className="w-4" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 bg-night-deep/80 pb-6 pt-4">
        <span className="font-mono text-xs font-semibold tracking-widest text-amber-light">PHOTO</span>
        <span className="grid h-16 w-16 place-items-center rounded-full border-4 border-cream">
          <span className="block h-11 w-11 rounded-full bg-cream animate-[shutter_300ms_ease-out_2600ms_both]" />
        </span>
      </div>
      {/* The shot. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white opacity-0 animate-[snap-flash_500ms_ease-out_2750ms_both] motion-reduce:hidden" />
    </>
  );
}

function KnowScreen() {
  return (
    <>
      <Photo dim fishY={30} />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-night-deep/60 to-transparent" />

      {/* The scan: one amber line sweeping the frozen frame. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-[8%] h-[44%] animate-[scan_1100ms_steps(18)_2_both] motion-reduce:hidden">
        <span className="block h-1 w-full bg-amber shadow-[0_0_0_2px_rgba(232,93,51,0.35)]" />
      </div>

      {/* What it reads off the photo, tagged as it finds each one. */}
      {[
        { text: "Spots", at: "left-[6%] top-[11%]", delay: 400 },
        { text: "Fin edges", at: "right-[6%] top-[11%]", delay: 800 },
      ].map((t) => (
        <span
          key={t.text}
          className={cn("absolute flex items-center gap-1.5 bg-night-deep/80 px-2 py-1 font-mono text-[11px] font-semibold text-cream animate-[pop-in_200ms_steps(2)_both]", t.at)}
          style={{ animationDelay: `${t.delay}ms` }}
        >
          <Check weight="bold" className="h-3 w-3 text-amber-light" aria-hidden="true" />
          {t.text}
        </span>
      ))}

      {/* The measure: a ruler drawn nose to tail. */}
      <div className="absolute inset-x-[6%] top-[47%]" aria-hidden="true">
        <div className="flex h-3 items-center border-x-[3px] border-amber animate-[bar-fill_700ms_steps(10)_1200ms_both] origin-left">
          <span className="block h-[3px] w-full bg-[repeating-linear-gradient(to_right,theme(colors.amber.DEFAULT)_0_8px,transparent_8px_12px)]" />
        </div>
        <p className="mt-1 text-center animate-[pop-in_200ms_steps(2)_1900ms_both]">
          <span className="bg-amber px-2 py-0.5 font-mono text-xs font-bold text-ink">11.4 in</span>
        </p>
      </div>

      {/* The readout: a game-style HUD window over the photo. */}
      <div className="absolute inset-x-3 bottom-3 animate-[sheet-up_420ms_cubic-bezier(0.22,1,0.36,1)_both]">
        <div className="px-frame px-frame-dark relative text-cream">
          {/* While it thinks: the candidates race, then the winner locks in. */}
          <div className="absolute inset-0 animate-[fade-out_200ms_linear_2300ms_both] motion-reduce:hidden">
            <p className="flex items-center gap-2 font-mono text-sm font-semibold text-amber-light">
              <span className="h-2.5 w-2.5 bg-amber animate-[blink_0.5s_steps(1)_infinite]" aria-hidden="true" />
              Identifying
            </p>
            <ul className="mt-3 space-y-2.5">
              {candidates.map((c, i) => (
                <li key={c.name}>
                  <div className="flex justify-between font-mono text-xs">
                    <span>{c.name}</span>
                    <span className="tabular-nums text-cream-mid">{c.pct}%</span>
                  </div>
                  <div className="mt-1 h-2 bg-cream/10">
                    <span
                      className="block h-full origin-left bg-amber animate-[bar-fill_1500ms_steps(12)_both]"
                      style={{ width: `${Math.max(c.pct, 4)}%`, animationDelay: `${200 + i * 120}ms` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative animate-[pop-in_300ms_steps(3)_2400ms_both]">
            <div className="flex items-baseline justify-between gap-3">
              <p className="caption-4 text-amber-light">AI says</p>
              <p className="data text-amber-light">97% match</p>
            </div>
            <p className="heading-4 mt-0.5 text-cream">Brook trout</p>
            <p className="caption-2 italic text-cream-dim">Salvelinus fontinalis</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="data bg-cream/10 px-2 py-0.5">11.4 in</span>
              <TierChip tier="rare" tone="dark" />
            </div>
            <ul className="mt-2 flex flex-wrap gap-1.5 border-t border-cream/10 pt-2">
              {conditions.map(({ icon: I, text }, i) => (
                <li
                  key={text}
                  className="inline-flex items-center gap-1 border border-cream/15 px-1.5 py-0.5 animate-[pop-in_200ms_steps(2)_both]"
                  style={{ animationDelay: `${2700 + i * 120}ms` }}
                >
                  <I className="h-3 w-3 text-cream-dim" aria-hidden="true" />
                  <span className="font-mono text-[11px]">{text}</span>
                </li>
              ))}
            </ul>
            <span className="mt-2.5 inline-block bg-amber px-2 py-1 font-mono text-xs font-bold text-ink animate-[pop-in_240ms_steps(3)_3200ms_both]">
              +120 XP · New in your HookBook
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

function ShareScreen() {
  return (
    <div className="absolute inset-0 bg-night-deep px-5 pt-10">
      {/* The share card itself. */}
      <div className="animate-[card-rise_600ms_cubic-bezier(0.34,1.56,0.64,1)_both]">
        <div className="px-frame px-frame-light -rotate-2 text-ink">
          <div className="relative h-28 overflow-hidden bg-[linear-gradient(to_bottom,theme(colors.sun.light),theme(colors.sun.DEFAULT)_45%,theme(colors.sea.DEFAULT)_45%)]">
            <Sprite slug="brook-trout" play="always" className="absolute left-1/2 top-1/2 w-[92%] -translate-x-1/2 -translate-y-1/2" />
          </div>
          <div className="px-1 pt-2">
            <p className="heading-4 leading-none">Brook trout</p>
            <div className="mt-1.5 flex items-center justify-between font-mono text-xs">
              <span className="font-bold text-amber-deep">11.4 in</span>
              <span className="text-ink-mid">Dec 17 · 6:42 am</span>
            </div>
            <p className="mt-1.5 flex items-center gap-1 font-mono text-[11px] text-ink-mid">
              <MapPin weight="fill" className="h-3 w-3" aria-hidden="true" />
              Centennial Lake area
            </p>
            <div className="mt-2 flex items-center gap-1.5 border-t border-ink/10 pt-1.5">
              <img src="/brand/castcreel-mark.svg" alt="" className="h-3.5 w-3.5" />
              <span className="font-mono text-[11px] font-semibold">CastCreel</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sent. */}
      <p className="mt-4 text-center animate-[pop-in_240ms_steps(3)_2600ms_both]">
        <span className="inline-block bg-amber px-3 py-1.5 font-mono text-sm font-bold text-ink shadow-[3px_3px_0_rgba(0,0,0,0.35)]">Shared to Instagram</span>
      </p>

      {/* The payoff: the post starts getting love. */}
      <div className="mt-4 flex items-center justify-center gap-5 font-mono text-sm font-semibold text-cream">
        <span className="inline-flex items-center gap-1.5 animate-[pop-in_240ms_steps(3)_3300ms_both]">
          <Heart weight="fill" className="h-4 w-4 text-amber" aria-hidden="true" />
          48
        </span>
        <span className="inline-flex items-center gap-1.5 animate-[pop-in_240ms_steps(3)_3600ms_both]">
          <ChatCircle weight="fill" className="h-4 w-4 text-cream-mid" aria-hidden="true" />
          6
        </span>
      </div>

      {/* The share sheet. */}
      <div className="absolute inset-x-3 bottom-3 animate-[sheet-up_420ms_cubic-bezier(0.22,1,0.36,1)_900ms_both]">
        <div className="px-frame px-frame-dark text-cream">
        <p className="font-mono text-sm font-semibold text-amber-light">Share catch</p>
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {targets.map(({ icon: I, label }) => (
            <li key={label} className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "grid h-11 w-11 place-items-center bg-cream/10 text-cream shadow-[3px_3px_0_rgba(0,0,0,0.35)]",
                  label === "Instagram" && "animate-[tap_360ms_steps(2)_2300ms_both] motion-reduce:bg-amber motion-reduce:text-ink",
                )}
              >
                <I weight="bold" className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-mono text-[11px] text-cream-mid">{label}</span>
            </li>
          ))}
        </ul>
        </div>
      </div>

    </div>
  );
}

const SCREENS: ((p: { waiting?: boolean }) => ReactNode)[] = [SnapScreen, KnowScreen, ShareScreen];

export default function SnapShare() {
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0); // bumps to replay a step's animations
  const [auto, setAuto] = useState(true);
  const [visible, setVisible] = useState(false);
  // The trout from the hero jumps into this phone (FishLeap). Until it lands, the camera waits.
  const [fishIn, setFishIn] = useState(false);
  const phone = useRef<HTMLDivElement>(null);

  const autoRef = useRef(auto);
  autoRef.current = auto;

  useEffect(() => {
    const on = (e: Event) => {
      // Once someone has picked a step, the phone is theirs: the leap no longer drives it.
      if (!autoRef.current) return;
      const inPhone = Boolean((e as CustomEvent<boolean>).detail);
      setFishIn(inPhone);
      // Start the story over from the snap each time the fish arrives or leaves.
      setStep(0);
      setRun((r) => r + 1);
    };
    window.addEventListener(PHONE_FISH_EVENT, on);
    return () => window.removeEventListener(PHONE_FISH_EVENT, on);
  }, []);

  // Only play while the phone is on screen, and restart the step when it comes back.
  useEffect(() => {
    const el = phone.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting) setRun((r) => r + 1);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || !visible || !fishIn) return;
    const id = window.setTimeout(() => {
      setStep((s) => (s + 1) % STEPS.length);
      setRun((r) => r + 1);
    }, STEPS[step].ms);
    return () => window.clearTimeout(id);
  }, [auto, visible, fishIn, step, run]);

  const pick = (i: number) => {
    setAuto(false);
    setFishIn(true); // picking a step shows it with the fish, wherever the leap is
    setStep(i);
    setRun((r) => r + 1);
  };

  const Screen = SCREENS[step];

  return (
    <section id="snap" className="mx-auto grid w-full max-w-6xl scroll-mt-24 gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-8 lg:gap-y-10">
      {/* Small screens read intro, phone, steps; large screens put the phone beside both. */}
      <div className="min-w-0 lg:col-span-6 lg:self-end">
        <h2 className="heading-2 text-ink dark:text-cream">From the water to your feed.</h2>
        <p className="title-1 mt-5 max-w-md text-ink-mid dark:text-cream-mid">
          Take one photo. CastCreel tells you what you caught, logs it, and turns it into a card worth bragging about.
        </p>
      </div>

      {/* The phone. */}
      <div ref={phone} className="min-w-0 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-center">
        <PixelPanel tone="dark" className="mx-auto w-full max-w-[340px]">
          <div data-leap="phone" className="relative aspect-[9/16] overflow-hidden bg-night-deep">
            <div key={`${step}-${run}`} className="absolute inset-0 animate-[screen-in_180ms_steps(2)_both]">
              <Screen waiting={!fishIn} />
            </div>
            {/* Status bar. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 pt-2 font-mono text-[11px] font-semibold text-cream">
              <span>6:42</span>
              <span className="h-4 w-16 rounded-full bg-black" />
              <span>87%</span>
            </div>
          </div>
        </PixelPanel>
        <p className="sr-only" aria-live="polite">
          {["Step 1: the camera frames a brook trout and takes the photo.",
            "Step 2: the AI reads the spots and fins, measures 11.4 inches, and identifies a brook trout, 97% match, rare.",
            "Step 3: a share card is made and shared to Instagram, Facebook, X or anywhere else."][step]}
        </p>
      </div>
      <div className="min-w-0 lg:col-span-6 lg:row-start-2">
        <ol className="space-y-3" aria-label="How a catch goes from photo to share">
          {STEPS.map((s, i) => {
            const on = i === step;
            return (
              <li key={s.title}>
                <button
                  type="button"
                  aria-current={on ? "step" : undefined}
                  onClick={() => pick(i)}
                  className={cn(
                    "group flex w-full items-start gap-4 px-4 py-3 text-left transition-colors duration-150",
                    on ? "bg-ink/[0.07] dark:bg-cream/10" : "hover:bg-ink/[0.04] dark:hover:bg-cream/5",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-10 w-10 shrink-0 place-items-center font-mono text-lg font-bold transition-colors duration-150",
                      on ? "bg-amber text-ink" : "bg-ink/10 text-ink-mid dark:bg-cream/10 dark:text-cream-mid",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("heading-5 block", on ? "text-ink dark:text-cream" : "text-ink-mid dark:text-cream-mid")}>{s.title}</span>
                    <span className="body-6 mt-0.5 block text-ink-mid dark:text-cream-mid">{s.body}</span>
                    {/* How long until the next step, as a filling bar. */}
                    <span aria-hidden="true" className={cn("mt-3 block h-1.5 bg-ink/10 dark:bg-cream/10", !on && "invisible")}>
                      <span
                        key={`${step}-${run}`}
                        className={cn("block h-full origin-left bg-amber", auto && visible && fishIn && "animate-[bar-fill_linear_both]")}
                        style={{ animationDuration: `${s.ms}ms` }}
                      />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

    </section>
  );
}
