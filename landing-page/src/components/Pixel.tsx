import { type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { SITE } from "@/lib/site";

/**
 * An 8-bit window: a notched pixel frame with a bevel (art/ui.px.js) and a hard drop shadow.
 * `tone` picks the frame; "auto" follows the theme (cream by day, charcoal by night).
 */
export function PixelPanel({
  tone = "auto",
  shadow = 6,
  className,
  children,
}: {
  tone?: "auto" | "light" | "dark" | "amber";
  shadow?: number;
  className?: string;
  children: ReactNode;
}) {
  const frame = tone === "auto" ? "px-frame" : `px-frame px-frame-${tone}`;
  return (
    <div className={cn("relative", className)}>
      <div aria-hidden="true" className="px-shadow absolute inset-0" style={{ transform: `translate(${shadow}px, ${shadow}px)` }} />
      <div className={cn("relative h-full", frame)}>{children}</div>
    </div>
  );
}

/** Apple's mark, from the App Store badge. */
function AppleMark({ className }: { className?: string }) {
  return (
    <svg viewBox="13.5 15 19 21" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        d="M28.7 26.4c0-2.7 2.2-4 2.3-4.1-1.3-1.8-3.2-2.1-3.9-2.1-1.6-.2-3.2.9-4 .9-.8 0-2.1-.9-3.5-.9-1.8 0-3.5 1-4.4 2.7-1.9 3.3-.5 8.1 1.4 10.8.9 1.3 2 2.7 3.4 2.7 1.4-.1 1.9-.9 3.5-.9 1.6 0 2.1.9 3.5.9 1.5 0 2.4-1.3 3.3-2.6 1-1.5 1.5-3 1.5-3-.1 0-2.9-1.1-2.9-4.4zM26.1 18.6c.7-.9 1.2-2.1 1.1-3.4-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.2 1.1.1 2.3-.6 3-1.4z"
      />
    </svg>
  );
}

/**
 * The download button: a big amber 8-bit key that presses into its shadow on hover and click.
 * `size="sm"` is the nav version.
 */
export function DownloadButton({ size = "lg", className }: { size?: "lg" | "sm"; className?: string }) {
  const lg = size === "lg";
  const shadow = lg ? 6 : 4;
  return (
    <a
      href={SITE.appStoreUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Download CastCreel free on the App Store"
      className={cn("group relative inline-block select-none rounded-sm focus-visible:outline-offset-8", className)}
    >
      <span aria-hidden="true" className="px-shadow absolute inset-0" style={{ transform: `translate(${shadow}px, ${shadow}px)` }} />
      <span
        className={cn(
          "px-frame px-frame-amber relative flex items-center text-ink transition-transform duration-100 ease-out",
          "group-hover:translate-x-[2px] group-hover:translate-y-[2px] group-active:translate-x-[6px] group-active:translate-y-[6px]",
          lg ? "gap-3 px-3 py-1.5 sm:gap-4 sm:px-5 sm:py-2" : "gap-2 px-1.5 py-0",
        )}
      >
        <AppleMark className={lg ? "h-8 w-8 sm:h-9 sm:w-9" : "h-5 w-5"} />
        {lg ? (
          <span className="flex flex-col leading-none">
            <span className="font-mono text-sm font-medium">Download free on the</span>
            <span className="font-mono text-2xl font-bold sm:text-3xl">App Store</span>
          </span>
        ) : (
          <span className="font-mono text-base font-bold leading-none">Get the app</span>
        )}
      </span>
    </a>
  );
}
