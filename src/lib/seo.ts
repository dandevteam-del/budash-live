export interface Dispensary {
  id: string;
  name: string;
  slug?: string;
  address_1?: string;
  city?: string;
  state?: string;
  zip?: string;
  phone?: string;
  website?: string;
  description?: string;
  rating?: number;
  review_count?: number;
  lat?: number;
  lng?: number;
  hours_json?: Record<string, { open: string; close: string }>;
  recreational_available?: boolean;
  medical_available?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category?: string;
  brand?: string;
  price?: number;
  description?: string;
  image_url?: string;
  slug?: string;
}

export function generateLocalBusinessSchema(dispensary: Dispensary): object {
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: dispensary.name,
    description: dispensary.description || `Cannabis dispensary in ${dispensary.city}, ${dispensary.state}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: dispensary.address_1,
      addressLocality: dispensary.city,
      addressRegion: dispensary.state,
      postalCode: dispensary.zip,
      addressCountry: "US",
    },
    aggregateRating: dispensary.rating && dispensary.review_count
      ? {
          "@type": "AggregateRating",
          ratingValue: dispensary.rating,
          reviewCount: dispensary.review_count,
          bestRating: 5,
          worstRating: 1,
        }
      : undefined,
  };

  if (dispensary.phone) schema.telephone = dispensary.phone;
  if (dispensary.website) schema.url = dispensary.website;
  if (dispensary.lat && dispensary.lng) {
    schema.geo = {
      "@type": "GeoCoordinates",
      latitude: dispensary.lat,
      longitude: dispensary.lng,
    };
  }

  // Remove undefined values
  return JSON.parse(JSON.stringify(schema));
}

export function generateItemListSchema(
  items: Product[],
  city: string,
  listName?: string
): object {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listName || `Cannabis Products in ${city}`,
    numberOfItems: items.length,
    itemListElement: items.slice(0, 20).map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      description: item.description,
      url: `https://buddash.ai/products/${item.slug || item.id}`,
      image: item.image_url,
      offers: item.price
        ? {
            "@type": "Offer",
            price: item.price,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
          }
        : undefined,
    })),
  };
}

export function generateBreadcrumbSchema(
  crumbs: { name: string; url: string }[]
): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: crumb.url.startsWith("http")
        ? crumb.url
        : `https://buddash.ai${crumb.url}`,
    })),
  };
}

export function generateFAQSchema(
  faqs: { question: string; answer: string }[]
): object {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildPageMetaTags(
  title: string,
  description: string,
  canonical: string
): { title: string; description: string; canonical: string; og: Record<string, string> } {
  const fullCanonical = canonical.startsWith("http")
    ? canonical
    : `https://buddash.ai${canonical}`;

  return {
    title: title.includes("Buddash") ? title : `${title} | Buddash.ai`,
    description: description.slice(0, 160),
    canonical: fullCanonical,
    og: {
      title,
      description: description.slice(0, 160),
      url: fullCanonical,
      type: "website",
      site_name: "Buddash.ai",
      image: "https://buddash.ai/og-image.jpg",
    },
  };
}
