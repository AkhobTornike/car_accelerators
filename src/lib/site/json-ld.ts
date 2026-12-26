export interface JsonLdCatalogBattery {
  id: string;
  name: string;
  price: number | null;
  stock: 'in' | 'order' | 'out';
}

export interface JsonLdContact {
  phoneDisplay: string;
  hours: string;
}

const AVAILABILITY = {
  in: 'https://schema.org/InStock',
  order: 'https://schema.org/PreOrder',
  out: 'https://schema.org/OutOfStock',
} as const;

export function availabilityOf(stock: JsonLdCatalogBattery['stock']): string {
  return AVAILABILITY[stock];
}

const DEFAULT_DESCRIPTION =
  'Car accumulator sales, fitment confirmation, delivery and installation in Tbilisi. Quote by WhatsApp or phone.';

export function buildJsonLd(
  siteUrl: string,
  contact: JsonLdContact,
  products: JsonLdCatalogBattery[],
  opts: { inLanguage?: string; description?: string; faq?: { q: string; a: string }[] } = {},
): Record<string, unknown> {
  const { inLanguage = 'en', description = DEFAULT_DESCRIPTION, faq = [] } = opts;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness',
        name: 'AMPERA.GE',
        url: siteUrl,
        image: `${siteUrl}/og.png`,
        inLanguage,
        description,
        telephone: contact.phoneDisplay,
        address: { '@type': 'PostalAddress', addressLocality: 'Tbilisi', addressCountry: 'GE' },
        areaServed: 'Tbilisi',
        openingHours: contact.hours,
        priceRange: '₾₾',
      },
      ...(faq.length
        ? [
            {
              '@type': 'FAQPage',
              inLanguage,
              mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
            },
          ]
        : []),
      ...products.map((p) => ({
        '@type': 'Product',
        name: p.name,
        sku: p.id,
        ...(p.price === null
          ? {}
          : { offers: { '@type': 'Offer', priceCurrency: 'GEL', price: p.price, availability: availabilityOf(p.stock), url: siteUrl } }),
      })),
    ],
  };
}

export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
