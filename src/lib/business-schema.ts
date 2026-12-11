import { shop } from '../content/site'

/** Add jewellery-store facts to the business entity supplied by the owner's SEO settings. */
export function businessSchema(
  entity: Record<string, unknown>,
  siteUrl: string,
  image: string | null,
): Record<string, unknown> {
  if (!['JewelryStore', 'Store', 'LocalBusiness'].includes(String(entity['@type']))) return entity

  return {
    ...entity,
    '@type': 'JewelryStore',
    ...(siteUrl ? { '@id': `${siteUrl.replace(/\/+$/, '')}/#jeweller` } : {}),
    alternateName: 'GBV Jewels',
    foundingDate: '1953',
    ...(image ? { image } : {}),
    telephone: [shop.phone, shop.secondaryPhone],
    email: shop.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: shop.address.replace(/, Mumbai 400017$/, ''),
      addressLocality: 'Mumbai',
      addressRegion: 'Maharashtra',
      postalCode: '400017',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: shop.latitude,
      longitude: shop.longitude,
    },
    hasMap: shop.businessProfile,
    openingHours: 'Tu-Su 10:30-21:00',
    openingHoursSpecification: [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '10:30',
      closes: '21:00',
    }],
    contactPoint: [shop.phone, shop.secondaryPhone].map((telephone) => ({
      '@type': 'ContactPoint',
      telephone,
      email: shop.email,
      contactType: 'customer service',
    })),
  }
}
