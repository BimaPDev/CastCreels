import { Button } from '@/components/Button';
import { Sprite } from '@/components/landing/Species';
import { SEO } from '@/lib/seo';
import { SITE } from '@/lib/site';

export default function NotFound() {
  return (
    <>
      <SEO title={`Page not found · ${SITE.name}`} description="This page doesn't exist." path="/404" />
      <section className="mx-auto grid min-h-[80svh] w-full max-w-6xl items-center gap-12 px-5 pb-24 pt-28 sm:px-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <p className="font-mono text-sm text-ink-mid dark:text-cream-mid">Error 404</p>
          <h1 className="heading-1 mt-3 text-ink dark:text-cream">This one got away.</h1>
          <p className="title-1 mt-5 max-w-md text-ink-mid dark:text-cream-mid">
            The link may be old, or the page moved. Head back and cast again.
          </p>
          <Button as="a" href="/" size="lg" className="mt-8">
            Back to home
          </Button>
        </div>
        <div className="min-w-0 lg:col-span-6">
          {/* The one that got away: it swims off the page and comes back round. */}
          <div className="relative overflow-hidden">
            <div className="sprite-lane" style={{ ['--dur' as string]: '9s' }}>
              <Sprite slug="longnose-gar" play="always" className="mx-auto w-full max-w-[448px]" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
