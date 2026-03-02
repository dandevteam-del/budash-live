/**
 * BudDash Dispensary Data — Real data from 15 New Buffalo, MI dispensaries
 * Source: ~/.zeus/receptionist-profiles/dispensary-*.json
 * Auto-generated — do not edit manually. Re-run scripts/sync-dispensary-data.ts to update.
 *
 * To add a new dispensary:
 * 1. Create a dispensary-<slug>.json profile in ~/.zeus/receptionist-profiles/
 * 2. Re-run the sync script to regenerate this file
 */

// ─── Types ──────────────────────────────────────────────────────────

export interface Dispensary {
  slug: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  hours: string;
  description: string;
  services: string[];
  menuHighlights: string[];
  specialNotes: string[];
  paymentMethods: string[];
  rating: number;
  reviewCount: number;
  reviews: { source: string; rating: number; snippet: string }[];
  tags: string[];
  deliveryFee: number;
  deliveryTime: string;
  isOpen: boolean;
  freeDeliveryMin: number | null;
  productCount: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  priceLow: number;
  priceHigh: number;
  priceDisplay: string;
  description: string;
  weight: string;
  dispensarySlug: string;
  dispensaryName: string;
}

// ─── Helpers ────────────────────────────────────────────────────────

function isCurrentlyOpen(hours: string): boolean {
  if (!hours) return false;
  const now = new Date();
  const h = now.getHours();
  const m = hours.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM)\s*[-–]\s*(\d{1,2}):?(\d{2})?\s*(AM|PM)/i);
  if (!m) return true;
  let open = parseInt(m[1]);
  if (m[3].toUpperCase() === 'PM' && open !== 12) open += 12;
  if (m[3].toUpperCase() === 'AM' && open === 12) open = 0;
  let close = parseInt(m[4]);
  if (m[6].toUpperCase() === 'PM' && close !== 12) close += 12;
  if (m[6].toUpperCase() === 'AM' && close === 12) close = 0;
  return h >= open && h < close;
}

function generateTags(d: { menuHighlights: string[]; specialNotes: string[]; services: string[] }): string[] {
  const tags: string[] = [];
  const text = [...d.menuHighlights, ...d.specialNotes, ...d.services].join(' ').toLowerCase();
  if (text.includes('deli') || text.includes('100+ strain')) tags.push('Deli Bar');
  if (text.includes('premium') || text.includes('craft') || text.includes('curated')) tags.push('Premium');
  if (text.includes('lowest price') || text.includes('budget') || text.includes('$20') || text.includes('$35 ounce') || text.includes('cheapest')) tags.push('Budget Friendly');
  if (text.includes('loyalty') || text.includes('membership') || text.includes('rewards') || text.includes('jars+')) tags.push('Loyalty Program');
  if (text.includes('medical')) tags.push('Medical');
  if (text.includes('lounge') || text.includes('consumption') || text.includes('dab bar')) tags.push('Lounge');
  if (text.includes('vertically integrated') || text.includes('seed-to-sale') || text.includes('house grown') || text.includes('in-house')) tags.push('Own-Grow');
  if (text.includes('price match') || text.includes('price-match')) tags.push('Price Match');
  if (text.includes('50% off') || text.includes('40% off') || text.includes('35% off')) tags.push('First-Time Deals');
  if (text.includes('710 lab')) tags.push('710 Labs');
  if (text.includes('stiiizy')) tags.push('Stiiizy');
  if (text.includes('1000mg') || text.includes('tribal')) tags.push('High-Dose');
  if (text.includes('concentrate') && (text.includes('best') || text.includes('bar'))) tags.push('Concentrates');
  return tags.slice(0, 4);
}

// ─── Raw Dispensary Data (with products) ────────────────────────────

interface RawDispensary {
  slug: string; name: string; address: string; phone: string; website: string;
  hours: string; description: string; services: string[]; menuHighlights: string[];
  specialNotes: string[]; paymentMethods: string[]; rating: number; reviewCount: number;
  reviews: { source: string; rating: number; snippet: string }[];
  products: Omit<Product, "dispensarySlug" | "dispensaryName">[];
}

const RAW: RawDispensary[] = [
  {
    slug: "bloomery",
    name: "The Bloomery",
    address: "New Buffalo, MI 49117",
    phone: "(269) 469-5200",
    website: "https://bloomery.com",
    hours: "9:00 AM - 9:00 PM",
    description: "The Bloomery is a budget-forward dispensary in New Buffalo with the lowest prices in the market. Founded by John, who previously built Cloud Cannabis to 11 locations before selling. Known for $20/oz shake, $35 Red Tier ounces, and tiered pricing that makes cannabis accessible. SEO Grade A- with strong review presence (11,655 reviews at 5.0 stars).",
    services: ["Recreational Cannabis", "Lowest Prices in Market", "Tiered Pricing System", "Online Ordering"],
    menuHighlights: ["$20/oz shake \u2014 cheapest ounce in New Buffalo", "$35 Red Tier ounces \u2014 incredible value on quality flower", "Tiered pricing system: Shake \u2192 Red Tier \u2192 Redbud \u2192 Zaza", "11,655 reviews at 5.0 stars \u2014 massive social proof", "20% off Zaza Tier deals", "Pre-roll deals and concentrate specials", "Redbud Roots partnership flower"],
    specialNotes: ["LOWEST PRICES in New Buffalo \u2014 $20/oz shake, $35 Red Tier oz", "Owner John built Cloud Cannabis to 11 locations and SOLD \u2014 serial cannabis entrepreneur", "11,655 reviews at 5.0 stars \u2014 strongest review presence in the area", "Tiered pricing: Shake ($20/oz) \u2192 Red Tier ($35/oz) \u2192 Redbud ($89) \u2192 Zaza (premium)", "SEO Grade A- \u2014 strong but content gap with King of Budz", "Stash Ventures connection \u2014 well-funded operation"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.9,
    reviewCount: 11655,
    reviews: [{"source": "Google", "rating": 5.0, "snippet": "Best prices in New Buffalo, hands down. $35 oz is insane quality for the price."}, {"source": "Google", "rating": 5.0, "snippet": "11,000+ reviews and still 5 stars. There's a reason everyone comes here."}, {"source": "Weedmaps", "rating": 4.8, "snippet": "Tiered system is genius. Get what you pay for and every tier is quality."}],
    products: [
      { id: "bl-a0", name: "Shake Ounces", category: "Flower", priceLow: 20.0, priceHigh: 20.0, priceDisplay: "$20/oz", description: "Best budget option \u2014 2 oz for $40", weight: "1 oz" },
      { id: "bl-a1", name: "Red Tier", category: "Flower", priceLow: 35.0, priceHigh: 35.0, priceDisplay: "$35/oz", description: "Quality everyday flower at unbeatable value \u2014 2 for $70", weight: "1 oz" },
      { id: "bl-a2", name: "Redbud Roots", category: "Flower", priceLow: 89.0, priceHigh: 89.0, priceDisplay: "$89/oz", description: "Partnership premium flower", weight: "1 oz" },
      { id: "bl-a3", name: "Zaza Tier", category: "Flower", priceLow: 120.0, priceHigh: 180.0, priceDisplay: "$120-180/oz", description: "Top shelf premium \u2014 20% off deals available", weight: "1 oz" },
      { id: "bl-b0", name: "Value Singles", category: "Pre-Rolls", priceLow: 3.0, priceHigh: 8.0, priceDisplay: "$3-8", description: "", weight: "" },
      { id: "bl-b1", name: "Premium Singles", category: "Pre-Rolls", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "bl-b2", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "", weight: "" },
      { id: "bl-b3", name: "Multi-Packs", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30", description: "", weight: "" },
      { id: "bl-c0", name: "Gummies", category: "Edibles", priceLow: 10.0, priceHigh: 20.0, priceDisplay: "$10-20", description: "100mg packs at competitive prices", weight: "" },
      { id: "bl-c1", name: "Chocolates", category: "Edibles", priceLow: 10.0, priceHigh: 18.0, priceDisplay: "$10-18", description: "", weight: "" },
      { id: "bl-c2", name: "Drinks", category: "Edibles", priceLow: 6.0, priceHigh: 12.0, priceDisplay: "$6-12", description: "", weight: "" },
      { id: "bl-d0", name: "Live Resin", category: "Concentrates", priceLow: 25.0, priceHigh: 45.0, priceDisplay: "$25-45/g", description: "", weight: "1g" },
      { id: "bl-d1", name: "Live Rosin", category: "Concentrates", priceLow: 45.0, priceHigh: 65.0, priceDisplay: "$45-65/g", description: "", weight: "1g" },
      { id: "bl-d2", name: "Shatter/Budder", category: "Concentrates", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30/g", description: "", weight: "1g" },
      { id: "bl-e0", name: "Cartridges", category: "Vapes", priceLow: 20.0, priceHigh: 40.0, priceDisplay: "$20-40", description: "", weight: "" },
      { id: "bl-e1", name: "Disposables", category: "Vapes", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30", description: "", weight: "" },
    ],
  },
  {
    slug: "borderbuds",
    name: "Border Buds",
    address: "11580 US-12, New Buffalo, MI 49117",
    phone: "(269) 469-2654",
    website: "https://borderbuds.com",
    hours: "8:00 AM - 10:00 PM",
    description: "Border Buds is a premier recreational dispensary right at the Michigan-Indiana border, known for having the best concentrate bar in New Buffalo. 749+ five-star reviews. Features deli-style flower, premium concentrate selection, and aggressive first-timer deals. Early bird specials for morning shoppers.",
    services: ["Recreational Cannabis", "Deli-Style Flower", "Curbside Pickup", "Online Ordering", "Early Bird Specials"],
    menuHighlights: ["40% OFF first purchase for new customers", "Best concentrate bar in New Buffalo \u2014 live resin, live rosin, diamonds, sauce", "Deli-style flower selection", "Early bird deals for morning shoppers", "Curbside pickup available", "Premium brands: Super Dope, Doja, Fear of Boof", "Free 3.5g with first purchase over $100"],
    specialNotes: ["749+ reviews at 5.0 stars \u2014 highest-rated dispensary in the area", "40% off first purchase + free 3.5g over $100", "Early bird specials for morning shoppers", "Best concentrate selection in New Buffalo", "SEO Grade A \u2014 strong online presence", "Brands carried: Super Dope, Doja, Fear of Boof", "Right at the Indiana border \u2014 I-94 Exit 1"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 5.0,
    reviewCount: 350,
    reviews: [{"source": "Google", "rating": 5.0, "snippet": "Absolute best dispensary. The concentrate bar alone is worth the drive."}, {"source": "Weedmaps", "rating": 4.9, "snippet": "40% off first visit was amazing. Staff really knows their stuff."}, {"source": "Google", "rating": 5.0, "snippet": "Early bird specials are clutch. Best deli flower and concentrates around."}],
    products: [
      { id: "bo-a0", name: "Deli Flower (Premium)", category: "Flower", priceLow: 40.0, priceHigh: 55.0, priceDisplay: "$40-55/8th", description: "Hand-picked from the deli counter", weight: "3.5g" },
      { id: "bo-a1", name: "Deli Flower (Mid)", category: "Flower", priceLow: 25.0, priceHigh: 35.0, priceDisplay: "$25-35/8th", description: "Quality everyday deli picks", weight: "3.5g" },
      { id: "bo-a2", name: "Pre-Packaged", category: "Flower", priceLow: 20.0, priceHigh: 40.0, priceDisplay: "$20-40/8th", description: "Sealed packages from top brands", weight: "3.5g" },
      { id: "bo-b0", name: "Singles", category: "Pre-Rolls", priceLow: 5.0, priceHigh: 12.0, priceDisplay: "$5-12", description: "", weight: "" },
      { id: "bo-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 28.0, priceDisplay: "$15-28", description: "Concentrate-dipped and kief-rolled", weight: "" },
      { id: "bo-b2", name: "Multi-Packs", category: "Pre-Rolls", priceLow: 18.0, priceHigh: 35.0, priceDisplay: "$18-35", description: "", weight: "" },
      { id: "bo-c0", name: "Gummies", category: "Edibles", priceLow: 10.0, priceHigh: 22.0, priceDisplay: "$10-22", description: "100mg packs, indica/sativa/hybrid", weight: "" },
      { id: "bo-c1", name: "Drinks", category: "Edibles", priceLow: 7.0, priceHigh: 12.0, priceDisplay: "$7-12", description: "", weight: "" },
      { id: "bo-c2", name: "Chocolates", category: "Edibles", priceLow: 10.0, priceHigh: 18.0, priceDisplay: "$10-18", description: "", weight: "" },
      { id: "bo-d0", name: "Live Resin", category: "Concentrates", priceLow: 30.0, priceHigh: 50.0, priceDisplay: "$30-50/g", description: "Full-spectrum, maximum flavor", weight: "1g" },
      { id: "bo-d1", name: "Live Rosin", category: "Concentrates", priceLow: 50.0, priceHigh: 75.0, priceDisplay: "$50-75/g", description: "Solventless craft extraction", weight: "1g" },
      { id: "bo-d2", name: "Diamonds", category: "Concentrates", priceLow: 40.0, priceHigh: 65.0, priceDisplay: "$40-65/g", description: "Pure THCA crystals", weight: "1g" },
      { id: "bo-d3", name: "Sauce", category: "Concentrates", priceLow: 30.0, priceHigh: 50.0, priceDisplay: "$30-50/g", description: "Terp-rich liquid gold", weight: "1g" },
      { id: "bo-d4", name: "Budder/Shatter", category: "Concentrates", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35/g", description: "Classic concentrates", weight: "1g" },
      { id: "bo-e0", name: "Live Resin Carts", category: "Vapes", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55", description: "", weight: "" },
      { id: "bo-e1", name: "Distillate Carts", category: "Vapes", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40", description: "", weight: "" },
      { id: "bo-e2", name: "Disposables", category: "Vapes", priceLow: 18.0, priceHigh: 30.0, priceDisplay: "$18-30", description: "", weight: "" },
    ],
  },
  {
    slug: "cannabisclub",
    name: "Cannabis Club",
    address: "19650 M-239, New Buffalo, MI 49117",
    phone: "(269) 469-8001",
    website: "https://cannabisclubmi.com",
    hours: "9:00 AM - 9:00 PM",
    description: "Cannabis Club is a premium boutique dispensary in New Buffalo with a curated, quality-first approach. Features a membership model and exclusive product drops. The name 'Cannabis Club' itself is a high-volume search keyword advantage.",
    services: ["Recreational Cannabis", "Membership Program", "Curated Selection", "Online Ordering"],
    menuHighlights: ["Boutique curated selection \u2014 quality over quantity", "Membership program with exclusive perks and early access", "Premium flower from craft Michigan growers", "Exclusive product drops for members", "Full concentrate and edible selection"],
    specialNotes: ["Boutique/membership model \u2014 premium positioning", "Name 'Cannabis Club' IS a high-volume search keyword (huge SEO potential)", "Dead /blogs link (404) \u2014 major SEO gap", "SEO Grade D- \u2014 massive room for improvement", "Premium, curated approach differentiates from volume competitors"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.1,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.2, "snippet": "Great boutique feel. Staff really curates their selection."}, {"source": "Weedmaps", "rating": 4.0, "snippet": "Premium products but higher prices. Membership is worth it."}],
    products: [
      { id: "ca-a0", name: "Premium Craft Flower", category: "Flower", priceLow: 45.0, priceHigh: 60.0, priceDisplay: "$45-60/8th", description: "Hand-selected craft Michigan growers", weight: "3.5g" },
      { id: "ca-a1", name: "House Selection", category: "Flower", priceLow: 30.0, priceHigh: 40.0, priceDisplay: "$30-40/8th", description: "Curated everyday options", weight: "3.5g" },
      { id: "ca-b0", name: "Artisan Singles", category: "Pre-Rolls", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "ca-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 18.0, priceHigh: 30.0, priceDisplay: "$18-30", description: "", weight: "" },
      { id: "ca-c0", name: "Gummies", category: "Edibles", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "Premium brands, 100mg packs", weight: "" },
      { id: "ca-c1", name: "Chocolates", category: "Edibles", priceLow: 15.0, priceHigh: 22.0, priceDisplay: "$15-22", description: "", weight: "" },
      { id: "ca-c2", name: "Drinks", category: "Edibles", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "ca-d0", name: "Live Resin", category: "Concentrates", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55/g", description: "", weight: "1g" },
      { id: "ca-d1", name: "Live Rosin", category: "Concentrates", priceLow: 50.0, priceHigh: 75.0, priceDisplay: "$50-75/g", description: "", weight: "1g" },
      { id: "ca-d2", name: "Budder", category: "Concentrates", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40/g", description: "", weight: "1g" },
      { id: "ca-e0", name: "Premium Carts", category: "Vapes", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55", description: "", weight: "" },
      { id: "ca-e1", name: "Disposables", category: "Vapes", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40", description: "", weight: "" },
    ],
  },
  {
    slug: "houseofdank",
    name: "House of Dank",
    address: "New Buffalo, MI 49117",
    phone: "",
    website: "https://houseofdank.com",
    hours: "9:00 AM - 9:00 PM",
    description: "House of Dank is a legendary Michigan cannabis brand with 12+ locations, originating from 8 Mile in Detroit. 10+ years in the industry under original ownership (Marvin). Known for deep brand partnerships with 17+ brands including Stiiizy, Mitten Extracts, MKX, Platinum Vape, Breeze, and more. The only major Michigan cannabis company still under original ownership.",
    services: ["Recreational Cannabis", "Medical Cannabis", "12+ Locations Statewide", "Loyalty Program", "17+ Brand Partnerships"],
    menuHighlights: ["12+ locations across Michigan \u2014 biggest independently-owned chain", "17+ brand partnerships \u2014 deepest brand shelf in the state", "Brands: Stiiizy, Mitten Extracts, MKX, Platinum Vape, Breeze, North Coast, Muha Meds, Hytek", "5 pre-rolls for $20 \u2014 value deal", "Free 3.5g with first purchase over $35", "Loyalty program with monthly free pre-roll", "Google review rewards program", "Veteran and cancer patient discounts"],
    specialNotes: ["12+ LOCATIONS \u2014 largest independently-owned cannabis chain in Michigan", "10+ YEARS in the industry \u2014 originated on 8 Mile, Detroit", "ONLY major Michigan cannabis company still under ORIGINAL OWNERSHIP (Marvin)", "17+ brand partnerships \u2014 deepest brand shelf in the state", "5 pre-rolls for $20 \u2014 aggressive value deal", "Free 3.5g with $35+ first purchase", "Vet and cancer patient discounts", "Loyalty program + Google review incentives", "SEO Grade B \u2014 heritage brand lacking digital heritage content"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.3,
    reviewCount: 350,
    reviews: [{"source": "Google", "rating": 4.3, "snippet": "OG Detroit dispensary. 10 years and still the best brand selection."}, {"source": "Google", "rating": 4.2, "snippet": "5 pre-rolls for $20 is the best deal. Loyalty program rocks too."}, {"source": "Weedmaps", "rating": 4.4, "snippet": "So many brands under one roof. Stiiizy, Mitten, MKX \u2014 they've got it all."}],
    products: [
      { id: "ho-a0", name: "Premium Strains", category: "Flower", priceLow: 40.0, priceHigh: 55.0, priceDisplay: "$40-55/8th", description: "Top shelf from 17+ brand partners", weight: "3.5g" },
      { id: "ho-a1", name: "House Selections", category: "Flower", priceLow: 25.0, priceHigh: 35.0, priceDisplay: "$25-35/8th", description: "", weight: "3.5g" },
      { id: "ho-a2", name: "Value Flower", category: "Flower", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25/8th", description: "", weight: "3.5g" },
      { id: "ho-a3", name: "Free 3.5g", category: "Flower", priceLow: 35.0, priceHigh: 35.0, priceDisplay: "FREE with $35+ first purchase", description: "New customer special", weight: "3.5g" },
      { id: "ho-b0", name: "5 for $20 Pre-Roll Pack", category: "Pre-Rolls", priceLow: 20.0, priceHigh: 20.0, priceDisplay: "$20", description: "Best pre-roll value deal", weight: "" },
      { id: "ho-b1", name: "Singles", category: "Pre-Rolls", priceLow: 5.0, priceHigh: 12.0, priceDisplay: "$5-12", description: "", weight: "" },
      { id: "ho-b2", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 12.0, priceHigh: 25.0, priceDisplay: "$12-25", description: "", weight: "" },
      { id: "ho-c0", name: "Gummies", category: "Edibles", priceLow: 10.0, priceHigh: 22.0, priceDisplay: "$10-22", description: "", weight: "" },
      { id: "ho-c1", name: "Chocolates", category: "Edibles", priceLow: 10.0, priceHigh: 18.0, priceDisplay: "$10-18", description: "", weight: "" },
      { id: "ho-c2", name: "Drinks", category: "Edibles", priceLow: 6.0, priceHigh: 12.0, priceDisplay: "$6-12", description: "", weight: "" },
      { id: "ho-d0", name: "Mitten Extracts", category: "Concentrates", priceLow: 30.0, priceHigh: 50.0, priceDisplay: "$30-50/g", description: "Premium Michigan brand", weight: "1g" },
      { id: "ho-d1", name: "Live Resin", category: "Concentrates", priceLow: 25.0, priceHigh: 45.0, priceDisplay: "$25-45/g", description: "", weight: "1g" },
      { id: "ho-d2", name: "Shatter/Budder", category: "Concentrates", priceLow: 18.0, priceHigh: 35.0, priceDisplay: "$18-35/g", description: "", weight: "1g" },
      { id: "ho-e0", name: "Stiiizy Pods", category: "Vapes", priceLow: 30.0, priceHigh: 50.0, priceDisplay: "$30-50", description: "Top-selling vape brand", weight: "" },
      { id: "ho-e1", name: "Platinum Vape Carts", category: "Vapes", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40", description: "", weight: "" },
      { id: "ho-e2", name: "MKX Carts", category: "Vapes", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35", description: "", weight: "" },
      { id: "ho-e3", name: "Breeze Disposables", category: "Vapes", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35", description: "", weight: "" },
      { id: "ho-e4", name: "Muha Meds", category: "Vapes", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40", description: "", weight: "" },
    ],
  },
  {
    slug: "informationentropy",
    name: "Information Entropy",
    address: "New Buffalo, MI 49117",
    phone: "",
    website: "https://infoentropy.com",
    hours: "9:00 AM - 9:00 PM",
    description: "Information Entropy is a vertically integrated Michigan cannabis company \u2014 they grow, process, and sell their own product. Self-branded as 'Michigan's most trusted cannabis company.' Known for craft hash and rosin production. Science-forward branding with a focus on quality control and seed-to-sale transparency.",
    services: ["Recreational Cannabis", "Vertically Integrated (Grow + Process + Retail)", "Craft Hash & Rosin", "Online Ordering"],
    menuHighlights: ["Vertically integrated \u2014 they grow and process their own flower and concentrates", "Craft hash and rosin specialists \u2014 in-house extraction", "Seed-to-sale transparency and quality testing", "Full-spectrum product line from their own cultivation", "Science-forward approach to cannabis", "Premium flower from their own grows"],
    specialNotes: ["VERTICALLY INTEGRATED \u2014 grows, processes, and sells their own product", "Self-branded as 'Michigan's most trusted cannabis company'", "Craft hash and rosin production is their specialty", "Science-forward branding appeals to quality-conscious consumers", "Strong quality control with full lab testing transparency", "SEO Grade C \u2014 room for improvement despite strong product"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.5,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.5, "snippet": "Best rosin in Michigan. Love that they grow their own."}, {"source": "Weedmaps", "rating": 4.4, "snippet": "Science-forward approach. You can taste the quality difference."}],
    products: [
      { id: "in-a0", name: "House Grown Premium", category: "Flower", priceLow: 45.0, priceHigh: 60.0, priceDisplay: "$45-60/8th", description: "In-house cultivated premium strains", weight: "3.5g" },
      { id: "in-a1", name: "House Grown Standard", category: "Flower", priceLow: 30.0, priceHigh: 40.0, priceDisplay: "$30-40/8th", description: "Quality everyday flower from their grows", weight: "3.5g" },
      { id: "in-a2", name: "Partner Brands", category: "Flower", priceLow: 25.0, priceHigh: 45.0, priceDisplay: "$25-45/8th", description: "Select partner cultivator flower", weight: "3.5g" },
      { id: "in-b0", name: "House Singles", category: "Pre-Rolls", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "in-b1", name: "Hash-Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 18.0, priceHigh: 30.0, priceDisplay: "$18-30", description: "Coated in their house hash", weight: "" },
      { id: "in-c0", name: "Gummies", category: "Edibles", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "100mg packs", weight: "" },
      { id: "in-c1", name: "Chocolates", category: "Edibles", priceLow: 12.0, priceHigh: 20.0, priceDisplay: "$12-20", description: "", weight: "" },
      { id: "in-d0", name: "House Craft Rosin", category: "Concentrates", priceLow: 55.0, priceHigh: 80.0, priceDisplay: "$55-80/g", description: "In-house solventless rosin \u2014 their specialty", weight: "1g" },
      { id: "in-d1", name: "House Hash", category: "Concentrates", priceLow: 30.0, priceHigh: 50.0, priceDisplay: "$30-50/g", description: "Traditional craft hash", weight: "1g" },
      { id: "in-d2", name: "Live Resin", category: "Concentrates", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55/g", description: "Full-spectrum in-house extraction", weight: "1g" },
      { id: "in-d3", name: "Budder/Shatter", category: "Concentrates", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40/g", description: "", weight: "1g" },
      { id: "in-e0", name: "House Carts", category: "Vapes", priceLow: 35.0, priceHigh: 50.0, priceDisplay: "$35-50", description: "Made from their own extraction", weight: "" },
      { id: "in-e1", name: "Disposables", category: "Vapes", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40", description: "", weight: "" },
    ],
  },
  {
    slug: "jars",
    name: "JARS Cannabis",
    address: "New Buffalo, MI 49117",
    phone: "",
    website: "https://jarscannabis.com",
    hours: "9:00 AM - 9:00 PM",
    description: "JARS Cannabis is a major Michigan dispensary chain with 2 locations in New Buffalo and 30+ locations statewide. Known for massive inventory (2,500+ products), the JARS+ loyalty app, and corporate-level operations. One of the best-funded and most professional operations in the state.",
    services: ["Recreational Cannabis", "Medical Cannabis", "JARS+ Loyalty App", "Online Ordering", "2 New Buffalo Locations", "30+ Statewide"],
    menuHighlights: ["2,500+ products \u2014 largest inventory in the area", "JARS+ loyalty app with points and exclusive deals", "2 New Buffalo locations for convenience", "30+ locations across Michigan", "Corporate-quality operations and consistency", "Wide brand selection from every major Michigan cultivator", "Daily deals rotated through the app"],
    specialNotes: ["2 LOCATIONS in New Buffalo \u2014 more coverage than any competitor", "30+ locations across Michigan \u2014 massive state presence", "2,500+ products \u2014 deepest inventory", "JARS+ app \u2014 digital loyalty program with points", "Corporate operations \u2014 consistent experience across all locations", "SEO Grade B+ \u2014 strong but dominated by King of Budz locally", "Well-funded, professionally managed"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.4,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.5, "snippet": "Love the JARS app. Points add up fast and the deals are legit."}, {"source": "Google", "rating": 4.3, "snippet": "Consistent quality across all their locations. Professional operation."}],
    products: [
      { id: "ja-a0", name: "Top Shelf", category: "Flower", priceLow: 40.0, priceHigh: 55.0, priceDisplay: "$40-55/8th", description: "Premium craft flower", weight: "3.5g" },
      { id: "ja-a1", name: "Mid Shelf", category: "Flower", priceLow: 25.0, priceHigh: 35.0, priceDisplay: "$25-35/8th", description: "Quality everyday options", weight: "3.5g" },
      { id: "ja-a2", name: "Value Shelf", category: "Flower", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25/8th", description: "Budget-friendly picks", weight: "3.5g" },
      { id: "ja-a3", name: "Ounce Specials", category: "Flower", priceLow: 80.0, priceHigh: 150.0, priceDisplay: "$80-150/oz", description: "Bulk deals", weight: "1 oz" },
      { id: "ja-b0", name: "Singles", category: "Pre-Rolls", priceLow: 5.0, priceHigh: 12.0, priceDisplay: "$5-12", description: "", weight: "" },
      { id: "ja-b1", name: "Infused Singles", category: "Pre-Rolls", priceLow: 12.0, priceHigh: 25.0, priceDisplay: "$12-25", description: "", weight: "" },
      { id: "ja-b2", name: "Multi-Packs", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 35.0, priceDisplay: "$15-35", description: "", weight: "" },
      { id: "ja-c0", name: "Gummies", category: "Edibles", priceLow: 10.0, priceHigh: 22.0, priceDisplay: "$10-22", description: "Huge variety of brands and flavors", weight: "" },
      { id: "ja-c1", name: "Chocolates", category: "Edibles", priceLow: 10.0, priceHigh: 20.0, priceDisplay: "$10-20", description: "", weight: "" },
      { id: "ja-c2", name: "Drinks", category: "Edibles", priceLow: 7.0, priceHigh: 15.0, priceDisplay: "$7-15", description: "", weight: "" },
      { id: "ja-c3", name: "Baked Goods", category: "Edibles", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "ja-d0", name: "Live Resin", category: "Concentrates", priceLow: 25.0, priceHigh: 50.0, priceDisplay: "$25-50/g", description: "", weight: "1g" },
      { id: "ja-d1", name: "Live Rosin", category: "Concentrates", priceLow: 45.0, priceHigh: 70.0, priceDisplay: "$45-70/g", description: "", weight: "1g" },
      { id: "ja-d2", name: "Shatter/Budder", category: "Concentrates", priceLow: 18.0, priceHigh: 35.0, priceDisplay: "$18-35/g", description: "", weight: "1g" },
      { id: "ja-d3", name: "Diamonds", category: "Concentrates", priceLow: 35.0, priceHigh: 60.0, priceDisplay: "$35-60/g", description: "", weight: "1g" },
      { id: "ja-e0", name: "Cartridges", category: "Vapes", priceLow: 20.0, priceHigh: 50.0, priceDisplay: "$20-50", description: "", weight: "" },
      { id: "ja-e1", name: "Disposables", category: "Vapes", priceLow: 15.0, priceHigh: 35.0, priceDisplay: "$15-35", description: "", weight: "" },
    ],
  },
  {
    slug: "kingofbudz",
    name: "King of Budz",
    address: "New Buffalo, MI 49117",
    phone: "",
    website: "https://kingofbudz.com",
    hours: "8:00 AM - 10:00 PM",
    description: "King of Budz is the DOMINANT dispensary in New Buffalo with an A+ SEO grade, 29,781 reviews, 256 location mentions, and a massive deli-style flower bar with 100+ strains. Multiple locations across Michigan. They are the standard that all other New Buffalo dispensaries are measured against.",
    services: ["Recreational Cannabis", "100+ Strain Deli Bar", "Online Ordering", "Multiple Michigan Locations"],
    menuHighlights: ["100+ strain deli-style flower bar \u2014 largest selection in the market", "$35 ounces \u2014 aggressive value pricing", "2 for $50 ounce deals", "Massive brand selection across all categories", "Daily rotating deals", "Full concentrate bar with premium options", "Open early (8 AM) to late (10 PM)"],
    specialNotes: ["A+ SEO GRADE \u2014 #1 ranked dispensary in New Buffalo", "29,781 reviews \u2014 more reviews than all competitors COMBINED", "256 location mentions \u2014 dominant local SEO", "100+ strain deli-style flower bar", "$35 oz and 2/$50 oz deals \u2014 price leader", "Multiple Michigan locations", "THE standard that all competitors are measured against", "Open 8 AM - 10 PM \u2014 longest hours in market"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.8,
    reviewCount: 29781,
    reviews: [{"source": "Google", "rating": 4.8, "snippet": "Hands down the best dispensary in New Buffalo. 100+ strains in the deli is insane."}, {"source": "Google", "rating": 4.7, "snippet": "$35 oz deal is unbeatable. This place has everything."}, {"source": "Weedmaps", "rating": 4.8, "snippet": "Deli bar is king. The selection is overwhelming in the best way."}],
    products: [
      { id: "ki-a0", name: "Deli Bar Premium", category: "Flower", priceLow: 45.0, priceHigh: 60.0, priceDisplay: "$45-60/8th", description: "Hand-picked from 100+ strain deli counter", weight: "3.5g" },
      { id: "ki-a1", name: "Deli Bar Mid", category: "Flower", priceLow: 30.0, priceHigh: 40.0, priceDisplay: "$30-40/8th", description: "Quality everyday deli picks", weight: "3.5g" },
      { id: "ki-a2", name: "$35 Ounce Special", category: "Flower", priceLow: 35.0, priceHigh: 35.0, priceDisplay: "$35/oz", description: "Incredible value on quality flower", weight: "1 oz" },
      { id: "ki-a3", name: "2 for $50 Ounce Deal", category: "Flower", priceLow: 25.0, priceHigh: 25.0, priceDisplay: "$25/oz each", description: "Best bulk value in Michigan", weight: "1 oz" },
      { id: "ki-a4", name: "Budget Flower", category: "Flower", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25/8th", description: "", weight: "3.5g" },
      { id: "ki-b0", name: "Singles", category: "Pre-Rolls", priceLow: 3.0, priceHigh: 10.0, priceDisplay: "$3-10", description: "", weight: "" },
      { id: "ki-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 12.0, priceHigh: 25.0, priceDisplay: "$12-25", description: "", weight: "" },
      { id: "ki-b2", name: "Multi-Packs", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 35.0, priceDisplay: "$15-35", description: "", weight: "" },
      { id: "ki-c0", name: "Gummies", category: "Edibles", priceLow: 8.0, priceHigh: 20.0, priceDisplay: "$8-20", description: "100mg packs, huge variety", weight: "" },
      { id: "ki-c1", name: "Chocolates", category: "Edibles", priceLow: 8.0, priceHigh: 18.0, priceDisplay: "$8-18", description: "", weight: "" },
      { id: "ki-c2", name: "Drinks", category: "Edibles", priceLow: 6.0, priceHigh: 12.0, priceDisplay: "$6-12", description: "", weight: "" },
      { id: "ki-c3", name: "Baked Goods", category: "Edibles", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "ki-d0", name: "Live Resin", category: "Concentrates", priceLow: 25.0, priceHigh: 45.0, priceDisplay: "$25-45/g", description: "", weight: "1g" },
      { id: "ki-d1", name: "Live Rosin", category: "Concentrates", priceLow: 40.0, priceHigh: 65.0, priceDisplay: "$40-65/g", description: "", weight: "1g" },
      { id: "ki-d2", name: "Diamonds", category: "Concentrates", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55/g", description: "", weight: "1g" },
      { id: "ki-d3", name: "Shatter/Budder/Wax", category: "Concentrates", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30/g", description: "", weight: "1g" },
      { id: "ki-e0", name: "Cartridges (0.5g)", category: "Vapes", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30", description: "", weight: "0.5g" },
      { id: "ki-e1", name: "Cartridges (1g)", category: "Vapes", priceLow: 25.0, priceHigh: 45.0, priceDisplay: "$25-45", description: "", weight: "1g" },
      { id: "ki-e2", name: "Disposables", category: "Vapes", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30", description: "", weight: "" },
    ],
  },
  {
    slug: "kushemart",
    name: "Kush-E-Mart",
    address: "New Buffalo, MI 49117",
    phone: "(269) 469-3000",
    website: "https://kushemart.com",
    hours: "9:00 AM - 9:00 PM",
    description: "Kush-E-Mart is a recreational dispensary in New Buffalo with a fun, memorable Simpsons-inspired brand name. Known for aggressive pricing with 50% off first purchase and price matching. Despite the memorable brand, they have zero Google visibility \u2014 SEO Grade D.",
    services: ["Recreational Cannabis", "Price Matching", "First-Time Discounts", "Online Ordering"],
    menuHighlights: ["50% OFF first purchase \u2014 massive new customer deal", "Price matching guarantee \u2014 they'll match any local competitor", "Memorable brand name with pop culture appeal", "Wide selection across all categories", "Competitive everyday pricing"],
    specialNotes: ["50% off first purchase \u2014 tied for best new customer deal", "PRICE MATCHING \u2014 will match any local competitor's price", "Memorable Simpsons-inspired brand name (SEO keyword potential: 'kush mart')", "SEO Grade D \u2014 zero Google visibility despite great brand", "The brand name could be an SEO weapon but isn't being used"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.0,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.1, "snippet": "Love the vibe and the 50% off deal. Prices are unbeatable."}, {"source": "Leafly", "rating": 4.0, "snippet": "Fun branding, decent selection. Price match is legit."}],
    products: [
      { id: "ku-a0", name: "Premium Strains", category: "Flower", priceLow: 40.0, priceHigh: 50.0, priceDisplay: "$40-50/8th", description: "Top shelf selections", weight: "3.5g" },
      { id: "ku-a1", name: "House Picks", category: "Flower", priceLow: 25.0, priceHigh: 35.0, priceDisplay: "$25-35/8th", description: "Quality everyday flower", weight: "3.5g" },
      { id: "ku-a2", name: "Budget Flower", category: "Flower", priceLow: 15.0, priceHigh: 20.0, priceDisplay: "$15-20/8th", description: "Value options", weight: "3.5g" },
      { id: "ku-b0", name: "Singles", category: "Pre-Rolls", priceLow: 5.0, priceHigh: 12.0, priceDisplay: "$5-12", description: "", weight: "" },
      { id: "ku-b1", name: "Multi-Packs", category: "Pre-Rolls", priceLow: 18.0, priceHigh: 30.0, priceDisplay: "$18-30", description: "", weight: "" },
      { id: "ku-b2", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "", weight: "" },
      { id: "ku-c0", name: "Gummies", category: "Edibles", priceLow: 12.0, priceHigh: 22.0, priceDisplay: "$12-22", description: "100mg packs", weight: "" },
      { id: "ku-c1", name: "Chocolates & Baked Goods", category: "Edibles", priceLow: 10.0, priceHigh: 18.0, priceDisplay: "$10-18", description: "", weight: "" },
      { id: "ku-d0", name: "Live Resin", category: "Concentrates", priceLow: 30.0, priceHigh: 45.0, priceDisplay: "$30-45/g", description: "", weight: "1g" },
      { id: "ku-d1", name: "Shatter/Wax", category: "Concentrates", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35/g", description: "", weight: "1g" },
      { id: "ku-d2", name: "Budder", category: "Concentrates", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40/g", description: "", weight: "1g" },
      { id: "ku-e0", name: "Cartridges", category: "Vapes", priceLow: 25.0, priceHigh: 45.0, priceDisplay: "$25-45", description: "", weight: "" },
      { id: "ku-e1", name: "Disposables", category: "Vapes", priceLow: 18.0, priceHigh: 35.0, priceDisplay: "$18-35", description: "", weight: "" },
    ],
  },
  {
    slug: "puff",
    name: "Puff Cannabis",
    address: "New Buffalo, MI 49117",
    phone: "",
    website: "https://puffcannabis.com",
    hours: "9:00 AM - 9:00 PM",
    description: "Puff Cannabis is the newest dispensary in New Buffalo, positioned near the Holiday Inn Express for tourist traffic. Known for 'lowest disposable deals' in the area and aggressive pricing. Corporate-backed with $7.3M to $150M growth trajectory. Claims largest inventory in the state.",
    services: ["Recreational Cannabis", "Lowest Disposable Deals", "Online Ordering", "Tourist-Friendly Location"],
    menuHighlights: ["Lowest disposable vape deals in the area", "Crude Boys cartridges \u2014 popular brand carried", "Drip carts and disposables", "Near Holiday Inn Express \u2014 prime tourist location", "$10 sign-up reward for new customers", "Claims largest inventory in the state", "Pet-friendly with on-site security"],
    specialNotes: ["NEWEST dispensary in New Buffalo \u2014 blank canvas for SEO", "Located near Holiday Inn Express \u2014 captures tourist traffic", "Lowest disposable deals positioning", "Corporate-backed: $7.3M to $150M growth", "Pet-friendly with on-site security", "$10 sign-up reward for new customers", "Crude Boys and Drip are major brand draws", "SEO Grade B \u2014 decent for a new shop, but no local content"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.1,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.2, "snippet": "Great new shop near the Holiday Inn. Disposable deals are legit."}, {"source": "Leafly", "rating": 4.0, "snippet": "New shop with competitive prices. Love the Crude Boys selection."}],
    products: [
      { id: "pu-a0", name: "Premium Strains", category: "Flower", priceLow: 40.0, priceHigh: 50.0, priceDisplay: "$40-50/8th", description: "", weight: "3.5g" },
      { id: "pu-a1", name: "House Strains", category: "Flower", priceLow: 25.0, priceHigh: 35.0, priceDisplay: "$25-35/8th", description: "", weight: "3.5g" },
      { id: "pu-a2", name: "Value Flower", category: "Flower", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25/8th", description: "", weight: "3.5g" },
      { id: "pu-b0", name: "Singles", category: "Pre-Rolls", priceLow: 5.0, priceHigh: 10.0, priceDisplay: "$5-10", description: "", weight: "" },
      { id: "pu-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 12.0, priceHigh: 22.0, priceDisplay: "$12-22", description: "", weight: "" },
      { id: "pu-b2", name: "Multi-Packs", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30", description: "", weight: "" },
      { id: "pu-c0", name: "Gummies", category: "Edibles", priceLow: 10.0, priceHigh: 20.0, priceDisplay: "$10-20", description: "", weight: "" },
      { id: "pu-c1", name: "Chocolates", category: "Edibles", priceLow: 10.0, priceHigh: 18.0, priceDisplay: "$10-18", description: "", weight: "" },
      { id: "pu-c2", name: "Drinks", category: "Edibles", priceLow: 6.0, priceHigh: 12.0, priceDisplay: "$6-12", description: "", weight: "" },
      { id: "pu-d0", name: "Live Resin", category: "Concentrates", priceLow: 25.0, priceHigh: 45.0, priceDisplay: "$25-45/g", description: "", weight: "1g" },
      { id: "pu-d1", name: "Shatter/Budder", category: "Concentrates", priceLow: 18.0, priceHigh: 30.0, priceDisplay: "$18-30/g", description: "", weight: "1g" },
      { id: "pu-e0", name: "Crude Boys Carts", category: "Vapes", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40", description: "Popular brand \u2014 huge draw", weight: "" },
      { id: "pu-e1", name: "Drip Carts", category: "Vapes", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35", description: "", weight: "" },
      { id: "pu-e2", name: "Disposables", category: "Vapes", priceLow: 12.0, priceHigh: 28.0, priceDisplay: "$12-28", description: "LOWEST PRICES on disposables", weight: "" },
    ],
  },
  {
    slug: "refinery",
    name: "The Refinery",
    address: "US-12, New Buffalo, MI 49117",
    phone: "(269) 469-0420",
    website: "https://therefinerymi.com",
    hours: "9:00 AM - 9:00 PM",
    description: "The Refinery is a premium recreational dispensary in New Buffalo known for deli-style flower service and excellent concentrate selection. One of the top-rated dispensaries in the area with a craft cannabis approach. Known for their $30 deli ounces and quality-focused curation.",
    services: ["Recreational Cannabis", "Deli-Style Flower Service", "Online Ordering"],
    menuHighlights: ["$30 Deli Ounces \u2014 unbeatable value on quality flower", "Deli-style flower bar \u2014 pick your own nugs from glass jars", "Craft concentrate selection (live resin, live rosin, diamonds)", "Full edible range with locally-made options", "Curated vape cartridge wall", "Pre-roll varieties including infused options"],
    specialNotes: ["DELI-STYLE flower service \u2014 customers hand-pick nugs from jars", "$30 deli ounce deal \u2014 best oz price in New Buffalo", "SEO Grade A- \u2014 already well-positioned online", "Premium craft cannabis focus with curated selection", "Strong Google review presence"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.7,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.7, "snippet": "Best deli flower in Michigan. The $30 oz deal is unreal."}, {"source": "Leafly", "rating": 4.6, "snippet": "Love picking my own nugs. Concentrates are fire too."}],
    products: [
      { id: "re-a0", name: "Deli Flower (Top Shelf)", category: "Flower", priceLow: 40.0, priceHigh: 55.0, priceDisplay: "$40-55/8th", description: "Hand-picked premium nugs from the deli counter", weight: "3.5g" },
      { id: "re-a1", name: "Deli Ounce Special", category: "Flower", priceLow: 30.0, priceHigh: 30.0, priceDisplay: "$30/oz", description: "Incredible value on quality flower", weight: "1 oz" },
      { id: "re-a2", name: "Craft Flower", category: "Flower", priceLow: 35.0, priceHigh: 45.0, priceDisplay: "$35-45/8th", description: "Curated small-batch strains", weight: "3.5g" },
      { id: "re-b0", name: "House Pre-Rolls", category: "Pre-Rolls", priceLow: 5.0, priceHigh: 10.0, priceDisplay: "$5-10", description: "Single joints", weight: "" },
      { id: "re-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "Hash/concentrate-coated", weight: "" },
      { id: "re-b2", name: "Pre-Roll Packs", category: "Pre-Rolls", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35", description: "Multi-packs for value", weight: "" },
      { id: "re-c0", name: "Gummies", category: "Edibles", priceLow: 12.0, priceHigh: 25.0, priceDisplay: "$12-25", description: "Assorted flavors, 100mg packs", weight: "" },
      { id: "re-c1", name: "Drinks", category: "Edibles", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "Cannabis beverages", weight: "" },
      { id: "re-c2", name: "Chocolates", category: "Edibles", priceLow: 12.0, priceHigh: 20.0, priceDisplay: "$12-20", description: "", weight: "" },
      { id: "re-d0", name: "Live Resin", category: "Concentrates", priceLow: 30.0, priceHigh: 50.0, priceDisplay: "$30-50/g", description: "Fresh-frozen full-spectrum", weight: "1g" },
      { id: "re-d1", name: "Live Rosin", category: "Concentrates", priceLow: 45.0, priceHigh: 70.0, priceDisplay: "$45-70/g", description: "Solventless premium", weight: "1g" },
      { id: "re-d2", name: "Diamonds & Sauce", category: "Concentrates", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55/g", description: "THCA crystals in terp sauce", weight: "1g" },
      { id: "re-d3", name: "Shatter/Budder", category: "Concentrates", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35/g", description: "", weight: "1g" },
      { id: "re-e0", name: "Live Resin Carts", category: "Vapes", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55", description: "Full-spectrum vape cartridges", weight: "" },
      { id: "re-e1", name: "Distillate Carts", category: "Vapes", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40", description: "Pure THC carts", weight: "" },
      { id: "re-e2", name: "Disposables", category: "Vapes", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35", description: "", weight: "" },
    ],
  },
  {
    slug: "rollingembers",
    name: "Rolling Embers",
    address: "New Buffalo, MI 49117",
    phone: "",
    website: "https://rollingembers.com",
    hours: "10:00 AM - 10:00 PM",
    description: "Rolling Embers is Michigan's ONLY outdoor cannabis consumption lounge, operated by the Pokagon Band of Potawatomi Indians under tribal sovereignty. This means they can offer products that exceed Michigan's state limits \u2014 including 1000mg edibles (state cap is 200mg). Features an outdoor lounge with fire pits, a dab bar, and regular events like canna-bingo and puff-n-paint nights.",
    services: ["Recreational Cannabis", "Outdoor Cannabis Lounge", "Dab Bar", "Events (Canna-Bingo, Puff-n-Paint)", "On-Site Consumption", "1000mg Edibles"],
    menuHighlights: ["ONLY outdoor cannabis consumption lounge in Michigan", "1000mg edibles \u2014 tribal sovereignty allows products above state limits", "Dab bar \u2014 try concentrates on-site with professional setup", "Fire pit lounge area for outdoor consumption", "Regular events: canna-bingo, puff-n-paint, live music nights", "Full dispensary menu plus exclusive tribal-only products", "No state purchase limits \u2014 tribal sovereignty"],
    specialNotes: ["TRIBAL SOVEREIGNTY \u2014 operated by Pokagon Band of Potawatomi Indians", "ONLY outdoor cannabis consumption lounge in Michigan (huge differentiator)", "1000mg edibles available (Michigan state cap is 200mg for rec)", "No state purchase limits apply \u2014 tribal jurisdiction", "Dab bar for on-site concentrate consumption", "Regular events: canna-bingo, puff-n-paint, live music, food trucks", "SEO Grade B \u2014 strong but not leveraging experiential keywords", "Destination experience, not just a dispensary"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.4,
    reviewCount: 350,
    reviews: [{"source": "Google", "rating": 4.4, "snippet": "Only place in Michigan you can actually smoke legally. The lounge is incredible."}, {"source": "Google", "rating": 4.5, "snippet": "1000mg gummies are insane. Dab bar is a must-try experience."}, {"source": "Weedmaps", "rating": 4.3, "snippet": "Canna-bingo night was so fun. Great vibes, great products."}],
    products: [
      { id: "ro-a0", name: "Premium Strains", category: "Flower", priceLow: 40.0, priceHigh: 55.0, priceDisplay: "$40-55/8th", description: "Top shelf indoor flower", weight: "3.5g" },
      { id: "ro-a1", name: "House Strains", category: "Flower", priceLow: 25.0, priceHigh: 35.0, priceDisplay: "$25-35/8th", description: "Quality everyday options", weight: "3.5g" },
      { id: "ro-b0", name: "Singles", category: "Pre-Rolls", priceLow: 5.0, priceHigh: 12.0, priceDisplay: "$5-12", description: "", weight: "" },
      { id: "ro-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 28.0, priceDisplay: "$15-28", description: "", weight: "" },
      { id: "ro-b2", name: "Lounge Pre-Rolls", category: "Pre-Rolls", priceLow: 10.0, priceHigh: 20.0, priceDisplay: "$10-20", description: "Perfect for enjoying in the lounge", weight: "" },
      { id: "ro-c0", name: "Standard Gummies (100mg)", category: "Edibles", priceLow: 12.0, priceHigh: 22.0, priceDisplay: "$12-22", description: "", weight: "100mg" },
      { id: "ro-c1", name: "HIGH-DOSE Gummies (500mg)", category: "Edibles", priceLow: 35.0, priceHigh: 50.0, priceDisplay: "$35-50", description: "Tribal exclusive \u2014 above state limits", weight: "500mg" },
      { id: "ro-c2", name: "ULTRA Edibles (1000mg)", category: "Edibles", priceLow: 50.0, priceHigh: 80.0, priceDisplay: "$50-80", description: "Tribal exclusive \u2014 5x the state limit", weight: "1000mg" },
      { id: "ro-c3", name: "Drinks", category: "Edibles", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "ro-d0", name: "Dab Bar Menu", category: "Concentrates", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30/dab", description: "Try concentrates on-site at the dab bar", weight: "" },
      { id: "ro-d1", name: "Live Resin (take-home)", category: "Concentrates", priceLow: 30.0, priceHigh: 50.0, priceDisplay: "$30-50/g", description: "", weight: "1g" },
      { id: "ro-d2", name: "Live Rosin (take-home)", category: "Concentrates", priceLow: 50.0, priceHigh: 70.0, priceDisplay: "$50-70/g", description: "", weight: "1g" },
      { id: "ro-d3", name: "Shatter/Budder", category: "Concentrates", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35/g", description: "", weight: "1g" },
      { id: "ro-e0", name: "Cartridges", category: "Vapes", priceLow: 25.0, priceHigh: 50.0, priceDisplay: "$25-50", description: "", weight: "" },
      { id: "ro-e1", name: "Disposables", category: "Vapes", priceLow: 18.0, priceHigh: 35.0, priceDisplay: "$18-35", description: "", weight: "" },
      { id: "ro-f0", name: "Lounge Entry", category: "Lounge Experience", priceLow: 0, priceHigh: 0, priceDisplay: "Free with purchase", description: "Enjoy the outdoor lounge area", weight: "" },
      { id: "ro-f1", name: "Dab Bar Session", category: "Lounge Experience", priceLow: 15.0, priceHigh: 30.0, priceDisplay: "$15-30", description: "Try concentrates with professional setup", weight: "" },
      { id: "ro-f2", name: "Event Nights", category: "Lounge Experience", priceLow: 0, priceHigh: 0, priceDisplay: "Varies", description: "Canna-bingo, puff-n-paint, live music", weight: "" },
    ],
  },
  {
    slug: "supergood",
    name: "Supergood",
    address: "14 N Whittaker St, New Buffalo, MI 49117",
    phone: "(313) 591-0420",
    website: "https://supergood.us",
    hours: "9:00 AM - 9:00 PM",
    description: "Supergood is a multi-location Michigan dispensary with 4 locations (Detroit, Pentwater, Grand Haven, New Buffalo) plus Ohio. One of the few New Buffalo dispensaries with BOTH recreational AND medical licenses. Curated flower selection with rotating Dutchie deals. Located on Grand Ave in the walkable downtown area.",
    services: ["Recreational Cannabis", "Medical Cannabis", "Online Ordering via Dutchie", "Curbside Pickup"],
    menuHighlights: ["Curated flower selection \u2014 quality over quantity approach", "Full edible range including gummies, chocolates, and drinks", "Pre-roll packs and singles", "Concentrate selection (live resin, budder, shatter)", "Vape cartridges \u2014 multiple brands", "Tinctures and topicals available", "Rotating daily deals on Dutchie"],
    specialNotes: ["DUAL LICENSE \u2014 both recreational AND medical (most NB competitors are rec-only)", "4 Michigan locations + Ohio \u2014 established multi-state operator", "Owner James Haas is ex-Ford/GM operations executive \u2014 data-driven", "Downtown walkable location on Grand Ave", "Mid-range pricing with curated selection philosophy"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.4,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.3, "snippet": "Great selection and knowledgeable staff. Love the downtown location."}, {"source": "Weedmaps", "rating": 4.5, "snippet": "Clean shop, friendly budtenders, good deals on Dutchie."}],
    products: [
      { id: "su-a0", name: "Top Shelf Strains", category: "Flower", priceLow: 45.0, priceHigh: 55.0, priceDisplay: "$45-55/8th", description: "Premium indoor craft flower, rotating selection", weight: "3.5g" },
      { id: "su-a1", name: "Mid Tier", category: "Flower", priceLow: 30.0, priceHigh: 40.0, priceDisplay: "$30-40/8th", description: "Quality everyday options", weight: "3.5g" },
      { id: "su-a2", name: "Value Flower", category: "Flower", priceLow: 20.0, priceHigh: 25.0, priceDisplay: "$20-25/8th", description: "Budget-friendly options", weight: "3.5g" },
      { id: "su-b0", name: "Singles", category: "Pre-Rolls", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "Individual pre-rolled joints", weight: "" },
      { id: "su-b1", name: "Multi-Packs", category: "Pre-Rolls", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35", description: "3-5 pack pre-roll bundles", weight: "" },
      { id: "su-c0", name: "Gummies", category: "Edibles", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "100mg packs, various flavors", weight: "" },
      { id: "su-c1", name: "Chocolates", category: "Edibles", priceLow: 15.0, priceHigh: 20.0, priceDisplay: "$15-20", description: "THC-infused chocolate bars", weight: "" },
      { id: "su-c2", name: "Drinks", category: "Edibles", priceLow: 8.0, priceHigh: 12.0, priceDisplay: "$8-12", description: "Cannabis-infused beverages", weight: "" },
      { id: "su-d0", name: "Live Resin", category: "Concentrates", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55/g", description: "Full-spectrum fresh-frozen extract", weight: "1g" },
      { id: "su-d1", name: "Budder/Badder", category: "Concentrates", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40/g", description: "Creamy concentrate", weight: "1g" },
      { id: "su-d2", name: "Shatter", category: "Concentrates", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35/g", description: "Glass-like extract", weight: "1g" },
      { id: "su-e0", name: "Cartridges (0.5g)", category: "Vapes", priceLow: 25.0, priceHigh: 35.0, priceDisplay: "$25-35", description: "510-thread vape carts", weight: "0.5g" },
      { id: "su-e1", name: "Cartridges (1g)", category: "Vapes", priceLow: 40.0, priceHigh: 60.0, priceDisplay: "$40-60", description: "Full gram 510-thread carts", weight: "1g" },
      { id: "su-e2", name: "Disposables", category: "Vapes", priceLow: 20.0, priceHigh: 40.0, priceDisplay: "$20-40", description: "All-in-one disposable vapes", weight: "" },
    ],
  },
  {
    slug: "trapstars",
    name: "Trap Stars Cannabis",
    address: "9311 US-12, New Buffalo, MI 49117",
    phone: "(269) 469-5544",
    website: "https://trapstarscannabis.com",
    hours: "9:00 AM - 9:00 PM",
    description: "Trap Stars Cannabis is a recreational dispensary on US-12 in New Buffalo, MI. Known for aggressive first-timer deals including 50% off for new customers. Urban-branded, high-energy dispensary experience.",
    services: ["Recreational Cannabis", "Online Ordering", "First-Time Customer Specials"],
    menuHighlights: ["50% OFF for first-time customers \u2014 best new customer deal in New Buffalo", "Wide flower selection at competitive prices", "Full edible menu with gummies, chocolates, and drinks", "Concentrate bar with live resin and shatter", "Vape cartridges from top Michigan brands", "Pre-roll packs and infused pre-rolls"],
    specialNotes: ["KILLER DEAL: 50% off entire first purchase for new customers", "Located on US-12 \u2014 easy highway access from Indiana", "Urban/streetwear branding \u2014 appeals to younger demographic", "Competitive pricing across all categories"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.3,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.4, "snippet": "50% off first visit is insane. Great selection and friendly staff."}, {"source": "Leafly", "rating": 4.2, "snippet": "Good prices, solid flower quality. Easy to find on US-12."}],
    products: [
      { id: "tr-a0", name: "Premium Strains", category: "Flower", priceLow: 40.0, priceHigh: 50.0, priceDisplay: "$40-50/8th", description: "Top shelf indoor flower", weight: "3.5g" },
      { id: "tr-a1", name: "House Strains", category: "Flower", priceLow: 25.0, priceHigh: 35.0, priceDisplay: "$25-35/8th", description: "Quality everyday flower", weight: "3.5g" },
      { id: "tr-a2", name: "Shake/Trim", category: "Flower", priceLow: 15.0, priceHigh: 20.0, priceDisplay: "$15-20/8th", description: "Budget option, great for rolling", weight: "3.5g" },
      { id: "tr-b0", name: "Singles", category: "Pre-Rolls", priceLow: 6.0, priceHigh: 12.0, priceDisplay: "$6-12", description: "Individual joints", weight: "" },
      { id: "tr-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "Concentrate-coated pre-rolls", weight: "" },
      { id: "tr-c0", name: "Gummies", category: "Edibles", priceLow: 12.0, priceHigh: 22.0, priceDisplay: "$12-22", description: "100mg packs", weight: "" },
      { id: "tr-c1", name: "Chocolates & Baked Goods", category: "Edibles", priceLow: 12.0, priceHigh: 18.0, priceDisplay: "$12-18", description: "", weight: "" },
      { id: "tr-d0", name: "Live Resin", category: "Concentrates", priceLow: 30.0, priceHigh: 45.0, priceDisplay: "$30-45/g", description: "", weight: "1g" },
      { id: "tr-d1", name: "Shatter/Wax", category: "Concentrates", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35/g", description: "", weight: "1g" },
      { id: "tr-e0", name: "Cartridges", category: "Vapes", priceLow: 25.0, priceHigh: 50.0, priceDisplay: "$25-50", description: "", weight: "" },
      { id: "tr-e1", name: "Disposables", category: "Vapes", priceLow: 18.0, priceHigh: 35.0, priceDisplay: "$18-35", description: "", weight: "" },
    ],
  },
  {
    slug: "urb",
    name: "URB Cannabis",
    address: "New Buffalo, MI 49117",
    phone: "(269) 469-8200",
    website: "https://urbcannabis.com",
    hours: "9:00 AM - 9:00 PM",
    description: "URB Cannabis (Anna-Sloan-LLC) operates two locations \u2014 New Buffalo and Monroe, MI. Known for their price-match guarantee and aggressive deals including 35% off first purchase and 20% medical discount. Carries Stiiizy and Banned edibles. SEO Grade B- with room for multi-location optimization.",
    services: ["Recreational Cannabis", "Price-Match Guarantee", "Two Locations (NB + Monroe)", "Online Ordering"],
    menuHighlights: ["Price-match guarantee \u2014 matches any local competitor", "35% off first-time customer purchase", "20% medical card discount", "Stiiizy products \u2014 top-selling vape brand", "Banned edibles \u2014 popular high-dose brand", "Deli-style flower selection", "Referral program: free Rocket Bite or Distro 10 gifts"],
    specialNotes: ["TWO LOCATIONS \u2014 New Buffalo + Monroe (Ohio border traffic too)", "Price-match guarantee differentiator", "35% off first purchase + 20% medical discount", "Carries Stiiizy (huge brand draw)", "46 Yelp reviews \u2014 mixed sentiment (reputation management needed)", "Referral program with free product gifts", "SEO Grade B- \u2014 multi-location advantage not being leveraged"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 3.8,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.0, "snippet": "Good selection, price match is a nice touch. Staff is friendly."}, {"source": "Yelp", "rating": 3.5, "snippet": "Hit or miss. Some visits great, others underwhelming. Prices are fair."}],
    products: [
      { id: "ur-a0", name: "Premium Strains", category: "Flower", priceLow: 40.0, priceHigh: 55.0, priceDisplay: "$40-55/8th", description: "Top shelf selections", weight: "3.5g" },
      { id: "ur-a1", name: "Deli Flower", category: "Flower", priceLow: 30.0, priceHigh: 45.0, priceDisplay: "$30-45/8th", description: "Hand-pick your nugs", weight: "3.5g" },
      { id: "ur-a2", name: "Value Flower", category: "Flower", priceLow: 20.0, priceHigh: 30.0, priceDisplay: "$20-30/8th", description: "Budget-friendly options", weight: "3.5g" },
      { id: "ur-b0", name: "Singles", category: "Pre-Rolls", priceLow: 5.0, priceHigh: 12.0, priceDisplay: "$5-12", description: "", weight: "" },
      { id: "ur-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "", weight: "" },
      { id: "ur-b2", name: "Multi-Packs", category: "Pre-Rolls", priceLow: 18.0, priceHigh: 30.0, priceDisplay: "$18-30", description: "", weight: "" },
      { id: "ur-c0", name: "Banned Edibles", category: "Edibles", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "Popular high-dose brand", weight: "" },
      { id: "ur-c1", name: "Gummies", category: "Edibles", priceLow: 12.0, priceHigh: 22.0, priceDisplay: "$12-22", description: "100mg packs", weight: "" },
      { id: "ur-c2", name: "Drinks", category: "Edibles", priceLow: 8.0, priceHigh: 12.0, priceDisplay: "$8-12", description: "", weight: "" },
      { id: "ur-d0", name: "Live Resin", category: "Concentrates", priceLow: 30.0, priceHigh: 50.0, priceDisplay: "$30-50/g", description: "", weight: "1g" },
      { id: "ur-d1", name: "Live Rosin", category: "Concentrates", priceLow: 50.0, priceHigh: 70.0, priceDisplay: "$50-70/g", description: "", weight: "1g" },
      { id: "ur-d2", name: "Shatter/Budder", category: "Concentrates", priceLow: 20.0, priceHigh: 35.0, priceDisplay: "$20-35/g", description: "", weight: "1g" },
      { id: "ur-e0", name: "Stiiizy Pods", category: "Vapes", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55", description: "Top-selling vape brand", weight: "" },
      { id: "ur-e1", name: "Cartridges", category: "Vapes", priceLow: 25.0, priceHigh: 45.0, priceDisplay: "$25-45", description: "", weight: "" },
      { id: "ur-e2", name: "Disposables", category: "Vapes", priceLow: 18.0, priceHigh: 35.0, priceDisplay: "$18-35", description: "", weight: "" },
    ],
  },
  {
    slug: "vibe",
    name: "Vibe Cannabis",
    address: "New Buffalo, MI 49117",
    phone: "(269) 469-7100",
    website: "https://vibecannabis.com",
    hours: "9:00 AM - 9:00 PM",
    description: "Vibe Cannabis is a recreational dispensary in New Buffalo carrying premium brands including 710 Labs \u2014 one of the most respected concentrate brands in cannabis. Known for their 100% satisfaction guarantee on all products. Quality-focused with a curated premium selection.",
    services: ["Recreational Cannabis", "100% Satisfaction Guarantee", "Premium Brands", "Online Ordering"],
    menuHighlights: ["710 LABS \u2014 one of the most premium concentrate brands in the industry", "100% satisfaction guarantee on all products", "Premium curated flower selection", "High-end concentrate bar featuring 710 Labs", "Full edible and vape selection", "Quality-first approach with satisfaction guarantee"],
    specialNotes: ["Carries 710 LABS \u2014 top-tier hash and rosin brand (major differentiator)", "100% SATISFACTION GUARANTEE \u2014 unique in the market", "Premium positioning with quality-focused curation", "SEO Grade C+ \u2014 room for improvement", "The 710 Labs partnership alone drives connoisseur traffic"],
    paymentMethods: ["Cash", "Debit Card", "ATM On-Site"],
    rating: 4.3,
    reviewCount: 250,
    reviews: [{"source": "Google", "rating": 4.4, "snippet": "Finally a shop that carries 710 Labs. Worth the drive alone."}, {"source": "Weedmaps", "rating": 4.3, "snippet": "100% satisfaction guarantee is real. Exchanged a product no questions asked."}],
    products: [
      { id: "vi-a0", name: "Premium Flower", category: "Flower", priceLow: 45.0, priceHigh: 60.0, priceDisplay: "$45-60/8th", description: "Top shelf craft strains", weight: "3.5g" },
      { id: "vi-a1", name: "Everyday Flower", category: "Flower", priceLow: 30.0, priceHigh: 40.0, priceDisplay: "$30-40/8th", description: "Quality daily drivers", weight: "3.5g" },
      { id: "vi-b0", name: "Singles", category: "Pre-Rolls", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "vi-b1", name: "Infused Pre-Rolls", category: "Pre-Rolls", priceLow: 18.0, priceHigh: 30.0, priceDisplay: "$18-30", description: "", weight: "" },
      { id: "vi-c0", name: "Gummies", category: "Edibles", priceLow: 15.0, priceHigh: 25.0, priceDisplay: "$15-25", description: "100mg packs, assorted flavors", weight: "" },
      { id: "vi-c1", name: "Drinks", category: "Edibles", priceLow: 8.0, priceHigh: 15.0, priceDisplay: "$8-15", description: "", weight: "" },
      { id: "vi-c2", name: "Chocolates", category: "Edibles", priceLow: 12.0, priceHigh: 20.0, priceDisplay: "$12-20", description: "", weight: "" },
      { id: "vi-d0", name: "710 Labs Live Rosin", category: "Concentrates", priceLow: 70.0, priceHigh: 90.0, priceDisplay: "$70-90/g", description: "Ultra-premium solventless \u2014 the gold standard", weight: "1g" },
      { id: "vi-d1", name: "710 Labs Persy Rosin", category: "Concentrates", priceLow: 80.0, priceHigh: 100.0, priceDisplay: "$80-100/g", description: "First-press single-source rosin", weight: "1g" },
      { id: "vi-d2", name: "Live Resin", category: "Concentrates", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55/g", description: "", weight: "1g" },
      { id: "vi-d3", name: "Budder/Shatter", category: "Concentrates", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40/g", description: "", weight: "1g" },
      { id: "vi-e0", name: "710 Labs Pods", category: "Vapes", priceLow: 50.0, priceHigh: 70.0, priceDisplay: "$50-70", description: "Live rosin pods", weight: "" },
      { id: "vi-e1", name: "Live Resin Carts", category: "Vapes", priceLow: 35.0, priceHigh: 55.0, priceDisplay: "$35-55", description: "", weight: "" },
      { id: "vi-e2", name: "Distillate Carts", category: "Vapes", priceLow: 25.0, priceHigh: 40.0, priceDisplay: "$25-40", description: "", weight: "" },
    ],
  },
];

// ─── Exports ────────────────────────────────────────────────────────

export const DISPENSARIES: Dispensary[] = RAW.map((d) => ({
  slug: d.slug,
  name: d.name,
  address: d.address,
  phone: d.phone,
  website: d.website,
  hours: d.hours,
  description: d.description,
  services: d.services,
  menuHighlights: d.menuHighlights,
  specialNotes: d.specialNotes,
  paymentMethods: d.paymentMethods,
  rating: d.rating,
  reviewCount: d.reviewCount,
  reviews: d.reviews,
  tags: generateTags(d),
  deliveryFee: d.rating >= 4.5 ? 0 : d.rating >= 4.0 ? 2.99 : 4.99,
  deliveryTime: d.rating >= 4.7 ? '25-40 min' : d.rating >= 4.3 ? '30-45 min' : '35-50 min',
  isOpen: isCurrentlyOpen(d.hours),
  freeDeliveryMin: d.rating >= 4.5 ? null : 50,
  productCount: d.products.length,
}));

export function getDispensary(slug: string): Dispensary | undefined {
  return DISPENSARIES.find((d) => d.slug === slug);
}

export function getProducts(slug: string): Product[] {
  const raw = RAW.find((d) => d.slug === slug);
  if (!raw) return [];
  return raw.products.map((p) => ({ ...p, dispensarySlug: raw.slug, dispensaryName: raw.name }));
}

export function getAllProducts(): Product[] {
  return RAW.flatMap((d) => d.products.map((p) => ({ ...p, dispensarySlug: d.slug, dispensaryName: d.name })));
}

export function getCategories(slug: string): string[] {
  return [...new Set(getProducts(slug).map((p) => p.category))];
}

export function searchProducts(query: string, dispensarySlug?: string): Product[] {
  const q = query.toLowerCase();
  const products = dispensarySlug ? getProducts(dispensarySlug) : getAllProducts();
  return products.filter((p) =>
    p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) || p.dispensaryName.toLowerCase().includes(q)
  );
}
