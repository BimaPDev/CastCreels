/**
 * Every species with an illustration in the app (backend/static/species),
 * ranked as the app ranks it for Maryland waters
 * (backend/db/migrations/084_maryland_species_rarity.sql).
 * Images live in public/species, trimmed and converted to WebP.
 */
export type Tier = "common" | "uncommon" | "rare" | "veryrare" | "epic" | "legendary";

export const TIERS: { id: Tier; label: string }[] = [
  { id: "common", label: "Common" },
  { id: "uncommon", label: "Uncommon" },
  { id: "rare", label: "Rare" },
  { id: "veryrare", label: "Very rare" },
  { id: "epic", label: "Epic" },
  { id: "legendary", label: "Legendary" },
];

export type Species = { slug: string; name: string; tier: Tier };

export const SPECIES: Species[] = [
  { slug: "atlantic-croaker", name: "Atlantic croaker", tier: "common" },
  { slug: "black-crappie", name: "Black crappie", tier: "common" },
  { slug: "bluegill", name: "Bluegill", tier: "common" },
  { slug: "channel-catfish", name: "Channel catfish", tier: "common" },
  { slug: "common-carp", name: "Common carp", tier: "common" },
  { slug: "largemouth-bass", name: "Largemouth bass", tier: "common" },
  { slug: "northern-snakehead", name: "Northern snakehead", tier: "common" },
  { slug: "pumpkinseed", name: "Pumpkinseed", tier: "common" },
  { slug: "spot-croaker", name: "Spot", tier: "common" },
  { slug: "yellow-perch", name: "Yellow perch", tier: "common" },

  { slug: "black-sea-bass", name: "Black sea bass", tier: "uncommon" },
  { slug: "bluefish", name: "Bluefish", tier: "uncommon" },
  { slug: "brown-bullhead", name: "Brown bullhead", tier: "uncommon" },
  { slug: "brown-trout", name: "Brown trout", tier: "uncommon" },
  { slug: "chain-pickerel", name: "Chain pickerel", tier: "uncommon" },
  { slug: "flounder", name: "Summer flounder", tier: "uncommon" },
  { slug: "rainbow-trout", name: "Rainbow trout", tier: "uncommon" },
  { slug: "rock-bass", name: "Rock bass", tier: "uncommon" },
  { slug: "smallmouth-bass", name: "Smallmouth bass", tier: "uncommon" },
  { slug: "spanish-mackerel", name: "Spanish mackerel", tier: "uncommon" },
  { slug: "striped-bass", name: "Striped bass", tier: "uncommon" },
  { slug: "white-crappie", name: "White crappie", tier: "uncommon" },
  { slug: "whiting", name: "Whiting", tier: "uncommon" },

  { slug: "black-drum", name: "Black drum", tier: "rare" },
  { slug: "brook-trout", name: "Brook trout", tier: "rare" },
  { slug: "flathead-catfish", name: "Flathead catfish", tier: "rare" },
  { slug: "golden-trout", name: "Golden trout", tier: "rare" },
  { slug: "longnose-gar", name: "Longnose gar", tier: "rare" },
  { slug: "red-drum", name: "Red drum", tier: "rare" },
  { slug: "sheepshead", name: "Sheepshead", tier: "rare" },
  { slug: "walleye", name: "Walleye", tier: "rare" },

  { slug: "cobia", name: "Cobia", tier: "veryrare" },
  { slug: "florida-pompano", name: "Florida pompano", tier: "veryrare" },
  { slug: "mahi-mahi", name: "Mahi-mahi", tier: "veryrare" },
  { slug: "northern-pike", name: "Northern pike", tier: "veryrare" },
  { slug: "spotted-seatrout", name: "Spotted seatrout", tier: "veryrare" },
  { slug: "warmouth", name: "Warmouth", tier: "veryrare" },
  { slug: "weakfish", name: "Weakfish", tier: "veryrare" },
  { slug: "white-bass", name: "White bass", tier: "veryrare" },

  { slug: "atlantic-cod", name: "Atlantic cod", tier: "epic" },
  { slug: "greater-amberjack", name: "Greater amberjack", tier: "epic" },
  { slug: "muskellunge", name: "Muskellunge", tier: "epic" },
  { slug: "yellowfin-tuna", name: "Yellowfin tuna", tier: "epic" },

  { slug: "longear-sunfish", name: "Longear sunfish", tier: "legendary" },
  { slug: "rainbow-runner", name: "Rainbow runner", tier: "legendary" },
  { slug: "sailfish", name: "Sailfish", tier: "legendary" },
  { slug: "yellowtail-amberjack", name: "Yellowtail amberjack", tier: "legendary" },
];

/** Catch difficulty out of 100, per tier, from the same migration (0.15 to 0.98). */
export const DIFFICULTY: Record<Tier, number> = {
  common: 15,
  uncommon: 30,
  rare: 50,
  veryrare: 70,
  epic: 85,
  legendary: 98,
};

/** The sprite sheet for a species (public/sprites/<slug>_swim.png). */
export const spriteSlug = (slug: string) => (slug === "flounder" ? "summer-flounder" : slug);
