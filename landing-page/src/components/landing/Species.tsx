import type React from "react";
import { cn } from "@/lib/cn";
import { TIERS, type Tier } from "@/content/species";

export const swatch: Record<Tier, string> = {
  common: "bg-tier-common",
  uncommon: "bg-tier-uncommon",
  rare: "bg-tier-rare",
  veryrare: "bg-tier-veryrare",
  epic: "bg-tier-epic",
  legendary: "bg-tier-legendary",
};

export const tierLabel = (t: Tier) => TIERS.find((x) => x.id === t)!.label;

/** Rarity as the app shows it: a coloured square keyed to the tier, then its name. */
export function TierChip({ tier, tone = "light", className }: { tier: Tier; tone?: "light" | "dark"; className?: string }) {
  return (
    <span
      className={cn(
        "caption-4 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5",
        tone === "dark" ? "border-cream/15 text-cream-mid" : "border-ink/15 text-ink-mid dark:border-cream/15 dark:text-cream-mid",
        className,
      )}
    >
      <span className={cn("h-2 w-2 rounded-[2px]", swatch[tier])} aria-hidden="true" />
      {tierLabel(tier)}
    </span>
  );
}

/**
 * A pixel sprite from the app's art set: 64x32, eight swim frames.
 * `play`: "always" swims, "hover" swims while its `.group` ancestor is hovered or focused.
 */
export function Sprite({
  slug,
  sheet = "swim",
  src,
  ratio,
  dur,
  label,
  play = "hover",
  facing = "right",
  className,
  style,
}: {
  slug: string;
  sheet?: "swim" | "walk";
  /** Any 8-frame sheet instead of a species (seabed props). */
  src?: string;
  /** Frame width / height when it isn't 2:1. */
  ratio?: number;
  /** Loop length in ms (default 800). */
  dur?: number;
  label?: string;
  play?: "always" | "hover" | "never";
  facing?: "right" | "left";
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "sprite block",
        play === "always" && "sprite-swim",
        play === "hover" && "sprite-hover",
        facing === "left" && "-scale-x-100",
        className,
      )}
      style={{
        backgroundImage: `url(${src ?? `/sprites/${slug}_${sheet}.png`})`,
        ...(ratio ? { aspectRatio: String(ratio) } : null),
        ...(dur ? { ["--sprite-dur" as string]: `${dur}ms` } : null),
        ...style,
      }}
    />
  );
}
