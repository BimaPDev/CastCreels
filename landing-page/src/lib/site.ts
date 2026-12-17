/**
 * Single source of truth for site-wide config. Override these for production.
 */
export const SITE = {
  name: "CastCreel",
  // The company behind CastCreel.
  legalName: "TroutVale LLC",
  partner: { name: "Maryland Department of Natural Resources", short: "Maryland DNR", url: "https://dnr.maryland.gov/wildlife/pages/default.aspx" },
  legalState: "Maryland",
  tagline: "Snap it. We log the rest.",
  description:
    "Snap a catch and CastCreel names the species, estimates its size and logs the weather, tide and moon. Fill your HookBook, keep your spots private and fish with friends. Free, no subscription.",
  url: "https://castcreel.com",
  ogImage: "/og-image.png",
  twitter: "@castcreel",
  email: "castcreel@gmail.com",
  appStoreUrl: "https://apps.apple.com/us/app/castcreel/id6763945817",
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.castcreel",
  waitlistEndpoint: "", // Set to your ESP form endpoint to wire up real signup.
} as const;
