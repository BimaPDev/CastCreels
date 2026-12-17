import { Link, useLocation } from 'react-router-dom';
import { LogoLockup } from './icons/Wordmark';
import { Bubbles, DeepSchool, Swells } from './Water';
import Seabed from './Seabed';
import { SITE } from '@/lib/site';

const link = 'rounded transition-colors duration-200 ease-base hover:text-cream';

/**
 * The footer is the deep end of the water. On the home page the sunset band's
 * swells flow straight into it; on every other page it brings its own swells
 * up out of the paper.
 */
export default function Footer() {
  const year = new Date().getFullYear();
  const { pathname } = useLocation();
  const home = pathname === '/';

  return (
    <footer className="relative isolate">
      {!home && <Swells className="relative h-24 sm:h-28" />}

      <div className="relative isolate overflow-hidden bg-[linear-gradient(to_bottom,theme(colors.sea.DEFAULT)_0%,theme(colors.sea.deep)_55%,theme(colors.sea.abyss)_100%)] text-cream">
        <Bubbles className="-z-10" />

        {/* Fish in the deep: a dim mid-water school behind the text. */}
        <DeepSchool layer="mid" />

        <div className="pointer-events-none mx-auto w-full max-w-6xl px-5 pb-2 pt-14 sm:px-8 sm:pt-16 [&_a]:pointer-events-auto">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <LogoLockup className="h-9 w-auto" />
              <p className="body-6 mt-4 max-w-sm text-cream-mid">
                Snap a catch and CastCreel logs the species, size and
                conditions. Fill your HookBook and keep your spots to yourself.
              </p>

            </div>

            <nav aria-label="Product">
              <h3 className="body-4 font-sans text-cream">Product</h3>
              <ul className="body-6 mt-4 space-y-2 text-cream-mid">
                <li><Link to="/#how-it-works" className={link}>How it works</Link></li>
                <li><Link to="/#hookbook" className={link}>HookBook</Link></li>
                <li><Link to="/#faq" className={link}>FAQ</Link></li>
                <li><Link to="/#get-the-app" className={link}>Get the app</Link></li>
              </ul>
            </nav>

            <nav aria-label="Legal and contact">
              <h3 className="body-4 font-sans text-cream">Legal and contact</h3>
              <ul className="body-6 mt-4 space-y-2 text-cream-mid">
                <li><Link to="/privacy" className={link}>Privacy</Link></li>
                <li><Link to="/terms" className={link}>Terms</Link></li>
                <li><Link to="/support" className={link}>Support</Link></li>
                <li><a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a></li>
              </ul>
            </nav>
          </div>

          <div className="caption-5 mt-14 flex flex-col items-start justify-between gap-3 border-t border-sea-foam/15 pt-6 text-cream-mid sm:flex-row sm:items-center">
            <p>© {year} {SITE.legalName}. Made for anglers.</p>
            <p className="heading-6 text-sea-foam">{SITE.name}</p>
          </div>
        </div>

        {/* The bottom of the sea, behind the text: kelp may grow up past the copyright line. */}
        <Seabed className="-z-10" />

        {/* And a brighter reef school weaving through the kelp tops, in front of the plants. */}
        <DeepSchool layer="reef" />
      </div>
    </footer>
  );
}
