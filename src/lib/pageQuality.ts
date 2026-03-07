export interface PageQualityInput {
  productCount?: number;
  hasDeals?: boolean;
  hasReviews?: boolean;
  menuFreshnessMinutes?: number; // minutes since last sync
  hasImages?: boolean;
  hasDescription?: boolean;
  hasHours?: boolean;
  hasPhone?: boolean;
  hasAddress?: boolean;
}

export interface PageQualityResult {
  indexable: boolean;
  score: number; // 0-100
  grade: "A" | "B" | "C" | "D" | "F";
  reasons: string[];
  suggestions: string[];
}

export function scorePageQuality(input: PageQualityInput): PageQualityResult {
  let score = 0;
  const reasons: string[] = [];
  const suggestions: string[] = [];

  // Product count (max 30 pts)
  const productCount = input.productCount ?? 0;
  if (productCount >= 20) {
    score += 30;
    reasons.push(`Strong menu: ${productCount} products`);
  } else if (productCount >= 10) {
    score += 20;
    reasons.push(`Moderate menu: ${productCount} products`);
    suggestions.push("Add more products to improve ranking (target 20+)");
  } else if (productCount >= 5) {
    score += 10;
    suggestions.push("Thin menu — add more products to improve SEO indexability");
  } else {
    suggestions.push("Menu has fewer than 5 products — not recommended for indexing");
  }

  // Deals (15 pts)
  if (input.hasDeals) {
    score += 15;
    reasons.push("Has active deals");
  } else {
    suggestions.push("Add deals to boost click-through rate from search results");
  }

  // Reviews (15 pts)
  if (input.hasReviews) {
    score += 15;
    reasons.push("Has customer reviews");
  } else {
    suggestions.push("Encourage customer reviews for better search trust signals");
  }

  // Menu freshness (15 pts)
  const freshness = input.menuFreshnessMinutes ?? Infinity;
  if (freshness <= 60) {
    score += 15;
    reasons.push("Menu synced within 1 hour");
  } else if (freshness <= 1440) {
    score += 8;
    reasons.push("Menu synced within 24 hours");
    suggestions.push("Sync menu more frequently for best results");
  } else {
    suggestions.push("Menu is stale (>24h) — enable auto-sync for better SEO");
  }

  // Content completeness (25 pts total)
  if (input.hasImages) {
    score += 5;
    reasons.push("Has product images");
  } else {
    suggestions.push("Add product images to improve engagement");
  }
  if (input.hasDescription) {
    score += 5;
    reasons.push("Has dispensary description");
  } else {
    suggestions.push("Add a dispensary description for better SEO content");
  }
  if (input.hasHours) {
    score += 5;
    reasons.push("Hours listed");
  } else {
    suggestions.push("Add store hours (required for LocalBusiness schema)");
  }
  if (input.hasPhone) {
    score += 5;
    reasons.push("Phone number listed");
  } else {
    suggestions.push("Add phone number for local SEO signals");
  }
  if (input.hasAddress) {
    score += 5;
    reasons.push("Address complete");
  } else {
    suggestions.push("Complete address required for local search ranking");
  }

  const indexable = score >= 40 && productCount >= 5;
  const grade =
    score >= 85 ? "A" :
    score >= 70 ? "B" :
    score >= 55 ? "C" :
    score >= 40 ? "D" : "F";

  if (!indexable) {
    reasons.unshift("Page does not meet minimum indexability threshold");
  }

  return { indexable, score, grade, reasons, suggestions };
}
