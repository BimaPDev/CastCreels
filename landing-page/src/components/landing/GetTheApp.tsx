import { cn } from "@/lib/cn";
import { useEffect, useId, useRef, useState } from "react";
import { GO_FISHING_EVENT } from "../FishEasterEgg";
import Angler from "./Angler";
import { DownloadButton } from "../Pixel";
import { Swells } from "../Water";
import { Sprite } from "./Species";

/** A 70s surf-poster sun: a warm disc cut by widening horizontal bars as it sets. */
function StripedSun({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const bars = [
    { y: 132, h: 3 },
    { y: 150, h: 5 },
    { y: 168, h: 7 },
    { y: 186, h: 9 },
    { y: 204, h: 11 },
  ];
  return (
    <svg viewBox="0 0 400 240" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--sun-haze)" }} />
          <stop offset="0.5" style={{ stopColor: "var(--sun-light)" }} />
          <stop offset="1" style={{ stopColor: "var(--sun)" }} />
        </linearGradient>
        <mask id={`${id}m`}>
          <rect width="400" height="240" fill="white" />
          {bars.map((b) => (
            <rect key={b.y} y={b.y} width="400" height={b.h} fill="black" />
          ))}
        </mask>
      </defs>
      <circle cx="200" cy="220" r="176" fill={`url(#${id}g)`} mask={`url(#${id}m)`} />
    </svg>
  );
}

/**
 * The sailfish leaping out of the sea: it breaks the surface with an 8-bit splash, arcs
 * through the air shedding droplets, dives back in with a second splash, then rests below.
 * The stage's bottom edge is the waterline: anything below it is clipped, and the front
 * swells (drawn after) cover the seam.
 */
function Leap({ className }: { className?: string }) {
  // Art px are drawn at --s screen px: the fish sheet is 64x32, the splash 70x64, the spray 42x38.
  const splash = "lane-anim pointer-events-none absolute bottom-0 bg-no-repeat [background-size:800%_100%] [image-rendering:pixelated]";
  return (
    <div
      className={cn(
        "pointer-events-none absolute [clip-path:inset(-100vh_-100vw_0_-100vw)] [--s:3px] sm:[--s:4px]",
        "[--fw:calc(64*var(--s))] [--dx:calc(40*var(--s))] [--lh:calc(46*var(--s))] sm:[--dx:calc(72*var(--s))]",
        className,
      )}
      style={{ width: "calc(var(--dx) + var(--fw))", height: "calc(var(--lh) + var(--fw))" }}
      aria-hidden="true"
    >
      {/* Splash where it breaks the surface. */}
      <div
        className={splash}
        style={{
          left: "calc(var(--fw) / 2 - 35 * var(--s))",
          width: "calc(70 * var(--s))",
          height: "calc(64 * var(--s))",
          backgroundImage: "url(/seabed/splash.png)",
          opacity: 0,
          animation: "leap-splash-out 4.2s step-end infinite",
        }}
      />
      {/* Splash where it dives back in. */}
      <div
        className={splash}
        style={{
          left: "calc(var(--dx) + var(--fw) / 2 - 35 * var(--s))",
          width: "calc(70 * var(--s))",
          height: "calc(64 * var(--s))",
          backgroundImage: "url(/seabed/splash.png)",
          opacity: 0,
          animation: "leap-splash-in 4.2s step-end infinite",
        }}
      />

      {/* The fish: x (linear) > y (thrown arc) > rotation (follows the arc). Rest pose = top of the arc. */}
      <div
        className="lane-anim absolute bottom-0 left-0"
        style={{ width: "var(--fw)", transform: "translate3d(calc(var(--dx) / 2), 0, 0)", animation: "leap-x 4.2s linear infinite" }}
      >
        <div
          className="lane-anim"
          style={{ transform: "translate3d(0, calc(-1 * var(--lh)), 0)", animation: "leap-y 4.2s infinite" }}
        >
          {/* Droplets shed while airborne; they don't rotate with the fish, so they fall straight down. */}
          <div
            className="sprite sprite-swim lane-anim absolute"
            style={{
              left: "calc(4 * var(--s))",
              top: "calc(14 * var(--s))",
              width: "calc(42 * var(--s))",
              aspectRatio: "42 / 38",
              backgroundImage: "url(/seabed/spray.png)",
              opacity: 0,
              animation: "sprite-swim 664ms steps(8, jump-none) infinite, leap-spray 4.2s step-end infinite",
            }}
          />
          <div className="lane-anim origin-center" style={{ animation: "leap-r 4.2s linear infinite" }}>
            <Sprite
              slug="sailfish"
              label="Pixel sprite of a sailfish leaping out of the sea, one of the legendary species"
              play="always"
              className="w-full drop-shadow-[0_10px_0_rgba(34,34,31,0.18)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GetTheApp() {
  // Easter egg: startle 5 to 8 fish anywhere on the page and an angler rows out here.
  // If the sunset isn't on screen yet, she waits until it is, so nobody misses her.
  const [trip, setTrip] = useState(0);
  const out = useRef(false);
  const band = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = band.current;
    if (!el) return;
    let seen = false;
    let pending = false;
    const go = () => {
      pending = false;
      if (out.current) return;
      out.current = true;
      setTrip((t) => t + 1);
    };
    const io = new IntersectionObserver(([e]) => {
      seen = !!e?.isIntersecting;
      if (seen && pending) go();
    }, { threshold: 0.4 });
    io.observe(el);
    const onGo = () => (seen ? go() : (pending = true));
    window.addEventListener(GO_FISHING_EVENT, onGo);
    return () => {
      io.disconnect();
      window.removeEventListener(GO_FISHING_EVENT, onGo);
    };
  }, []);
  return (
    // Full bleed: the sunset sits on the page with rounded top corners; its sea runs on into the footer below.
    <section id="get-the-app" className="mt-8 scroll-mt-16 sm:mt-12">
      <div ref={band} className="relative isolate overflow-hidden rounded-t-[2.5rem] bg-[linear-gradient(100deg,theme(colors.amber.strong)_0%,theme(colors.amber.strong)_38%,#D06A33_66%,theme(colors.sun.DEFAULT)_100%)]">
        {/* Sun setting into the sea, right side, behind everything. */}
        <StripedSun className="absolute bottom-12 right-[-6%] -z-10 w-[min(70%,620px)] opacity-95 sm:bottom-16" />

        {/* The leap, between the sun and the sea; its waterline sits in the middle swell. */}
        <Leap className="bottom-[72px] right-[4%] -z-10 sm:bottom-[84px] lg:right-[8%]" />

        {/* The sea: three swells; the front one continues as the footer's deep water. */}
        <Swells className="absolute inset-x-0 bottom-0 -z-10 h-28 sm:h-32" />

        {/* The angler, out on the swells once someone has startled enough fish. */}
        <Angler trip={trip} onDone={() => (out.current = false)} />

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 pb-[23rem] pt-16 sm:px-8 sm:pb-[26rem] sm:pt-20 lg:grid-cols-12 lg:pb-48 lg:pt-24">
          <div className="min-w-0 lg:col-span-6">
            <h2 className="heading-1 text-card">Start your HookBook.</h2>
            <p className="title-1 mt-5 max-w-md text-card">Free on the App Store. No subscription.</p>
            <DownloadButton className="mt-8" />
          </div>
        </div>
      </div>
    </section>
  );
}
