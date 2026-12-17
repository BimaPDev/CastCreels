import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/cn";
import { LogoMark, LogoLockup } from "./icons/Wordmark";
import ThemeToggle from "./ThemeToggle";
import { DownloadButton } from "./Pixel";

// Hash links point at sections of the landing page; route links get a current-page state.
const links: { href: string; label: string; route?: boolean }[] = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#hookbook", label: "HookBook" },
  { href: "/#faq", label: "FAQ" },
  { href: "/support", label: "Support", route: true },
];

const linkBase =
  "rounded-md transition-colors duration-200 ease-base text-ink-mid hover:text-ink dark:text-cream-mid dark:hover:text-cream";
const currentRoute =
  "aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-amber-strong aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8 dark:aria-[current=page]:text-cream";

/** Two strokes that turn into an X instead of swapping icons. */
function MenuGlyph({ open }: { open: boolean }) {
  const line = "absolute left-0 h-0.5 w-5 rounded-full bg-current transition-transform duration-500 ease-base";
  return (
    <span className="relative block h-5 w-5" aria-hidden="true">
      <span className={cn(line, "top-1/2", open ? "-translate-y-1/2 rotate-45" : "-translate-y-1")} />
      <span className={cn(line, "top-1/2", open ? "-translate-y-1/2 -rotate-45" : "translate-y-1")} />
    </span>
  );
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation and on Escape; stop the page scrolling behind it.
  useEffect(() => setOpen(false), [location.pathname, location.hash]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-[background-color,border-color] duration-300 ease-base",
        scrolled || open
          ? "border-ink/10 bg-paper/85 backdrop-blur-md dark:border-cream/10 dark:bg-bgdark/85"
          : "border-transparent",
      )}
    >
      <nav
        className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-5 py-3 sm:px-8"
        aria-label="Primary"
      >
        <Link to="/" className="rounded-md" aria-label="CastCreel home">
          <LogoLockup className="hidden h-8 w-auto sm:block" />
          <LogoMark className="block h-8 w-auto sm:hidden" />
        </Link>

        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <li key={l.href}>
              {l.route ? (
                <NavLink to={l.href} className={cn("title-4", linkBase, currentRoute)}>
                  {l.label}
                </NavLink>
              ) : (
                <Link to={l.href} className={cn("title-4", linkBase)}>
                  {l.label}
                </Link>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <DownloadButton size="sm" className="mr-2 hidden sm:inline-block" />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ink/15 bg-card text-ink transition-colors duration-300 ease-base hover:bg-paper-deep active:scale-[0.98] lg:hidden dark:border-cream/15 dark:bg-carddark dark:text-cream"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <MenuGlyph open={open} />
          </button>
        </div>
      </nav>

      {/* Full-height mobile menu. */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-0 bg-paper/95 px-6 pt-24 backdrop-blur-xl transition-[opacity,visibility] duration-500 ease-base lg:hidden dark:bg-bgdark/95",
          // `invisible` also takes the closed menu's links out of the tab order.
          open ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
        )}
      >
        <ul className="flex flex-col gap-2">
          {[...links, { href: "/#get-the-app", label: "Get the app" }].map((l, i) => (
            <li
              key={l.href}
              className={cn(
                "transition-[opacity,transform] duration-500 ease-base",
                open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0",
              )}
              style={{ transitionDelay: open ? `${Math.min(i * 60, 400)}ms` : "0ms" }}
            >
              {"route" in l && l.route ? (
                <NavLink to={l.href} className={cn("heading-3 block py-2", linkBase, currentRoute)}>
                  {l.label}
                </NavLink>
              ) : (
                <Link to={l.href} className={cn("heading-3 block py-2", linkBase)}>
                  {l.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
