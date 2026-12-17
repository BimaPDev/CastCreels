import type { CSSProperties, ReactNode } from "react";
import { DownloadButton } from "../Pixel";
import CatchCard from "./CatchCard";

/** One headline line that rises out of its own mask. */
function Line({ children, delay, className }: { children: ReactNode; delay: number; className?: string }) {
  return (
    <span className={`-mb-[0.22em] block overflow-hidden pb-[0.22em] pr-[0.08em] ${className ?? ""}`}>
      <span className="block animate-rise" style={{ animationDelay: `${delay}ms` } as CSSProperties}>
        {children}
      </span>
    </span>
  );
}

export default function Hero() {
  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-14 px-5 pb-20 pt-28 sm:px-8 sm:pt-32 lg:min-h-[min(100svh,880px)] lg:grid-cols-12 lg:gap-8 lg:pb-16">
      <div className="min-w-0 lg:col-span-7">
        <h1 className="display-1 text-ink dark:text-cream">
          <Line delay={0}>Snap it.</Line>
          <Line delay={90} className="text-amber-strong dark:text-amber">We log</Line>
          <Line delay={180} className="text-amber-strong dark:text-amber">the rest.</Line>
        </h1>
        <p className="title-1 mt-6 max-w-md text-ink-mid animate-fade-up dark:text-cream-mid" style={{ animationDelay: "380ms" }}>
          Species, size, weather, tide and moon, all from one photo.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 animate-fade-up" style={{ animationDelay: "480ms" }}>
          <DownloadButton />
          <p className="caption-2 text-ink-mid dark:text-cream-mid">Free. No subscription.</p>
        </div>
      </div>

      <div className="min-w-0 animate-fade-up lg:col-span-5" style={{ animationDelay: "220ms" }}>
        <CatchCard />
      </div>
    </section>
  );
}
