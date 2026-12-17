import { SITE } from './site';

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    legalName: SITE.legalName,
    address: { '@type': 'PostalAddress', addressRegion: 'MD', addressCountry: 'US' },
    url: SITE.url,
    logo: `${SITE.url}/favicon.svg`,
    sameAs: [SITE.twitter ? `https://twitter.com/${SITE.twitter.replace('@', '')}` : null].filter(
      Boolean,
    ),
  };
}

export function mobileAppSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: SITE.name,
    operatingSystem: 'iOS, Android',
    applicationCategory: 'LifestyleApplication',
    description: SITE.description,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: SITE.url,
    image: `${SITE.url}${SITE.ogImage}`,
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
}
