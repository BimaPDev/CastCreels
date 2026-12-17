import { SEO } from '@/lib/seo';
import { faqSchema, mobileAppSchema, organizationSchema } from '@/lib/jsonld';
import { faq } from '@/content/faq';
import { SITE } from '@/lib/site';
import Hero from '@/components/landing/Hero';
import SnapShare from '@/components/landing/SnapShare';
import Tanks from '@/components/landing/Tanks';
import HookBook from '@/components/landing/HookBook';
import Spots from '@/components/landing/Spots';
import Together from '@/components/landing/Together';
import Faq from '@/components/landing/Faq';
import GetTheApp from '@/components/landing/GetTheApp';
import FishLeap from '@/components/landing/FishLeap';

export default function Landing() {
  return (
    <>
      <SEO
        title={`${SITE.name}: ${SITE.tagline}`}
        description={SITE.description}
        path="/"
        jsonLd={[organizationSchema(), mobileAppSchema(), faqSchema(faq)]}
      />
      <Hero />
      <SnapShare />
      <Tanks />
      <HookBook />
      <Spots />
      <Together />
      <Faq />
      <GetTheApp />
      <FishLeap />
    </>
  );
}

export const Head = () => null;
