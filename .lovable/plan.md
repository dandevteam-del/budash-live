

# BudDash: Regional Cannabis Marketplace Platform -- Architecture & Implementation Plan

## PHASE 1 -- CURRENT-STATE AUDIT

### Asset Inventory

**Branding: 93Petro (P93)**
- `Logo.tsx` -- SVG "NINETY THREE / 93 / PETRO" monogram
- `AgeGate.tsx` -- 21+ age verification gate
- Dark theme with Oswald/Inter typography, olive-gold primary (`hsl(80,15%,65%)`)
- Hero video crossfade, category images, product photos, Zeus avatar assets (20 static/video assets)

**Pages (4 routes)**
| Route | Purpose | Status |
|-------|---------|--------|
| `/` | 93Petro consumer homepage (age gate, hero, collections, categories, about) | Keep -- becomes P93 brand landing |
| `/menu` | Product menu from Supabase `products` table, filterable by category/search/strain | Keep -- becomes single-dispensary menu view |
| `/delivery` | Dispensary directory from static `dispensaries.ts` (15 entries with products) | Keep -- refactor to use DB |
| `/*` | 404 | Keep |

**Components (19 custom + full shadcn/ui)**
- Homepage sections: `HeroSection`, `HeirloomCollection`, `ShopCollection`, `MixNMatch`, `CategoryGrid`, `HighTAC`, `BestDispensary`, `AboutSection`
- Layout: `Navbar`, `Footer`, `Logo`, `SocialIcons`, `NavLink`, `ScrollReveal`, `MobileOrderButton`
- AI: `BudtenderChat`, `ZeusAvatar` (10-state interactive avatar)
- Full shadcn/ui library installed

**Backend**
- Supabase Cloud with 1 table: `products` (20 seed rows, public SELECT RLS)
- 1 Edge Function: `budtender` (Zeus AI chat via Gemini 3 Flash streaming)
- `budtender-stream.ts` client-side SSE reader

**Static Data**
- `dispensaries.ts`: 15 dispensaries with inline products, hours, ratings, delivery info -- hardcoded

**Design System**
- CSS variables for dark theme, Zeus widget tokens
- Tailwind extended with sidebar/zeus color tokens
- Oswald (display) + Inter (body) font system

### Classification

| Asset | Action |
|-------|--------|
| `Logo.tsx`, `AgeGate.tsx` | **A. Keep** -- 93Petro brand identity |
| All homepage sections | **B. Refactor** -- become reusable page-section components |
| `Navbar.tsx` | **B. Refactor** -- add marketplace nav mode |
| `Footer.tsx` | **B. Refactor** -- parameterize for brand/marketplace |
| `Menu.tsx` | **B. Refactor** -- connect to new `products` schema with dispensary_id |
| `Delivery.tsx` | **B. Refactor** -- read from DB instead of static file |
| `dispensaries.ts` | **C. Wrap** -- migrate data to DB, keep as seed reference then deprecate |
| `BudtenderChat` + `ZeusAvatar` | **A. Keep** -- Zeus becomes platform-wide assistant |
| `budtender` edge function | **B. Refactor** -- expand system prompt for marketplace context |
| `products` table | **B. Refactor** -- add `dispensary_id` FK, expand columns |
| shadcn/ui, ScrollReveal | **A. Keep** |
| Design tokens / theme | **A. Keep** -- extend for marketplace pages |

### Conflicts & Constraints

1. **Lovable runs React+Vite SPA only** -- no Next.js, no SSR/SSG/ISR. All SEO must use client-side meta tags + prerender services.
2. **Backend is Supabase Cloud only** -- no separate Node/Python workers, no Redis, no Elasticsearch. Use Supabase full-text search + Edge Functions.
3. **No monorepo** -- single Vite app with Supabase functions. No `apps/` or `packages/` structure.
4. **Auth** -- Supabase Auth for merchant/admin login. Consumer browsing is anonymous.

---

## PHASE 2 -- TARGET ARCHITECTURE

### System Architecture (within Lovable constraints)

```text
┌─────────────────────────────────────────────┐
│              React SPA (Vite)               │
│                                             │
│  Consumer Routes    Merchant Dashboard      │
│  /                  /dashboard/*            │
│  /dispensaries/:city                        │
│  /dispensary/:slug                          │
│  /menu              /admin/*                │
│  /deals/:city                               │
│  /strains/:slug                             │
│  /category/:cat/:city                       │
│  /compare/:city                             │
│  /delivery                                  │
├─────────────────────────────────────────────┤
│           Supabase Cloud Backend            │
│                                             │
│  Tables: dispensaries, products, categories, │
│  strains, brands, deals, reviews, users,    │
│  merchant_accounts, leads, seo_pages,       │
│  price_snapshots, menu_sync_logs,           │
│  onboarding_pipeline, user_roles            │
│                                             │
│  Edge Functions:                            │
│  - budtender (Zeus AI chat)                 │
│  - menu-sync (fetch & normalize menus)      │
│  - seo-generate (build page payloads)       │
│  - zeus-ops (growth automation tasks)       │
│  - merchant-api (dashboard CRUD)            │
│                                             │
│  Auth: email/password for merchants         │
│  Storage: logos, product images             │
│  Full-text search via PostgreSQL tsvector   │
└─────────────────────────────────────────────┘
```

### SEO Strategy (SPA-compatible)

Since we cannot use SSR, the SEO approach will be:
1. **React Helmet / document.title** for dynamic meta tags per route
2. **Pre-rendered sitemaps** generated via edge function and served from storage
3. **Structured data (JSON-LD)** injected per page component
4. **`seo_pages` table** stores pre-computed page payloads (title, description, schema JSON, content blocks) that page components fetch and render
5. **Prerender.io or similar** service integration for search engine crawling (configured externally)

---

## PHASE 3 -- DATABASE SCHEMA & MIGRATIONS

### New Tables (executed as Supabase migrations)

**Migration 1: Core marketplace tables**

Tables to create:
- `dispensaries` (full profile: slug, name, address, geo, hours_json, license, verification, pickup/delivery/med/rec flags, SEO fields, status, logo_url, hero_image_url)
- `categories` (id, name, slug, parent_id, description, icon, sort_order)
- `brands` (id, name, slug, description, website, logo_url)
- `strains` (id, name, slug, type, thc_avg, cbd_avg, description, effects_json, flavors_json, lineage_json, aliases_json)

**Migration 2: Extend products + add relationships**

- Add columns to `products`: `dispensary_id` (FK to dispensaries), `external_source_id`, `slug`, `normalized_name`, `category_id` (FK), `brand_id` (FK), `strain_id` (FK), `sale_price`, `compare_at_price`, `effects_json`, `tags_json`, `last_synced_at`
- Add full-text search index on products (name, description, brand)

**Migration 3: Deals, reviews, leads**

- `deals` (dispensary_id FK, title, slug, deal_type, discount, dates, active, featured, image_url)
- `reviews` (user_id FK, dispensary_id FK, product_id nullable FK, rating, title, text, moderation_status)
- `leads` (source, campaign, dispensary_id nullable, email, phone, payload_json, status)

**Migration 4: Merchant & ops tables**

- `merchant_accounts` (dispensary_id FK, owner_user_id FK, subscription_plan, billing_status, permissions_json)
- `onboarding_pipeline` (dispensary_id nullable, prospect_name, market, outreach_status, contact_status, notes, assigned_agent, next_action_at)
- `price_snapshots` (product_id FK, dispensary_id FK, price, sale_price, captured_at)
- `menu_sync_logs` (dispensary_id FK, source_type, sync_status, records_processed, errors_json, synced_at)
- `seo_pages` (page_type, slug, city, state, target_keyword, title, meta_description, schema_json, page_payload_json, canonical_url, index_status, last_generated_at)
- `user_roles` table per security requirements (app_role enum + has_role function)

**Migration 5: RLS policies**

- Public SELECT on: dispensaries, products, categories, brands, strains, deals, seo_pages (where status = published)
- Authenticated INSERT on reviews, leads
- Merchant-scoped UPDATE/INSERT on own dispensary's products, deals via has_role check
- Admin full access via has_role('admin')

**Migration 6: Seed data**

- Migrate `dispensaries.ts` 15 dispensaries into `dispensaries` table
- Link existing 20 products to a default dispensary
- Seed categories: Flower, Vapes, Edibles, Concentrates, Pre-Rolls, Topicals, Tinctures
- Seed initial strains from existing product data

---

## PHASE 4 -- ROUTE TREE & FRONTEND

### Route Map

```text
/                           → Consumer homepage (existing, enhanced)
/dispensaries/:city         → City dispensary listing page
/dispensary/:slug           → Dispensary profile page
/menu                       → Global product browser (existing, enhanced)
/menu?dispensary=:slug      → Dispensary-specific menu (existing)
/deals                      → All deals
/deals/:city                → City deals page
/strains/:slug              → Strain detail page
/category/:category/:city   → Category+city page (e.g. /category/flower/new-buffalo)
/compare/:city              → Price comparison page
/delivery                   → Delivery directory (existing, DB-backed)
/search                     → Full search results page
/claim/:slug                → Merchant claim flow
/login                      → Auth login
/signup                     → Auth signup
/dashboard                  → Merchant dashboard shell
/dashboard/listing          → Edit dispensary listing
/dashboard/menu             → Menu management
/dashboard/deals            → Deal management
/dashboard/analytics        → Analytics overview
/dashboard/leads            → Lead visibility
/dashboard/billing          → Subscription management
/admin                      → Platform admin
/admin/dispensaries         → Manage all dispensaries
/admin/onboarding           → CRM pipeline
/admin/seo                  → SEO page management
/admin/sync                 → Menu sync status
```

### Key New Components

**Marketplace**
- `MarketplaceNavbar` -- extended navbar with search, location selector
- `DispensaryCard` -- reusable card for listings
- `ProductCard` -- enhanced with dispensary badge, price comparison
- `DealCard` -- deal display component
- `StrainCard` -- strain info card
- `MapView` -- dispensary map (Mapbox or static initially)
- `PriceComparisonTable` -- side-by-side pricing
- `SearchBar` -- global search with autocomplete
- `SEOHead` -- dynamic meta tags + JSON-LD injector
- `CityHero` -- city-specific hero sections
- `FilterBar` -- reusable filter/sort bar

**Dashboard**
- `DashboardShell` -- sidebar layout
- `ListingEditor` -- dispensary profile form
- `MenuManager` -- product CRUD
- `DealEditor` -- deal creation form
- `AnalyticsCards` -- metrics display
- `SyncStatus` -- menu sync health indicator

**Shared**
- `StarRating` -- rating display/input
- `OpenClosedBadge` -- hours-aware status
- `StructuredData` -- JSON-LD component
- `Breadcrumbs` -- SEO breadcrumb trail

### Existing Component Reuse Map

| Existing | New Role |
|----------|----------|
| `HeroSection` | Homepage hero (keep) |
| `CategoryGrid` | Homepage + city pages category nav |
| `ShopCollection` | Homepage featured products |
| `BestDispensary` | Homepage trust section |
| `BudtenderChat` | Platform-wide Zeus assistant |
| `ScrollReveal` | All animated sections |
| `Navbar` | Base for `MarketplaceNavbar` |
| `Footer` | Parameterized for all pages |

---

## PHASE 5 -- ZEUS GROWTH ENGINE

Zeus modules implemented as Edge Functions + scheduled invocations:

| Module | Purpose | Trigger |
|--------|---------|---------|
| **Zeus SEO Strategist** | Generates/refreshes `seo_pages` payloads from DB data | On product/deal change, daily cron |
| **Zeus Menu Sync Monitor** | Checks staleness of menu data, flags outdated dispensaries | Hourly cron |
| **Zeus Page Generator** | Builds city+category+strain page content from templates | Triggered by SEO Strategist |
| **Zeus Merchant Scorer** | Calculates listing completeness score per dispensary | On listing update |
| **Zeus Prospect Agent** | Manages onboarding_pipeline status transitions | Manual trigger / daily |
| **Zeus QA Agent** | Flags thin pages, missing images, broken data | Daily cron |

Each module reads from and writes to Supabase tables. No external queue system needed -- Edge Functions + Supabase cron (pg_cron via migration) handles scheduling.

---

## PHASE 6 -- PHASED BUILD ORDER

### Sprint 1 (Week 1-2): Foundation
1. Run database migrations 1-5
2. Seed dispensary + category + strain data from existing `dispensaries.ts`
3. Add `react-helmet-async` for SEO meta tags
4. Create `SEOHead` and `StructuredData` components
5. Build `MarketplaceNavbar` extending existing `Navbar`
6. Create auth pages (login/signup) for merchants
7. Set up `user_roles` + `has_role` function

### Sprint 2 (Week 3-4): Consumer Discovery
8. Build `/dispensaries/:city` city listing pages
9. Build `/dispensary/:slug` profile pages
10. Refactor `/delivery` to read from DB
11. Refactor `/menu` to support dispensary_id filter from DB
12. Build `/deals` and `/deals/:city` pages
13. Build `/strains/:slug` pages
14. Build `/category/:cat/:city` pages
15. Build global search with PostgreSQL full-text search

### Sprint 3 (Week 5-6): Merchant Dashboard
16. Build dashboard shell + protected routes
17. Listing editor
18. Menu manager (product CRUD)
19. Deal creation/management
20. Analytics overview (query-based)
21. Merchant claim flow

### Sprint 4 (Week 7-8): Growth & SEO
22. Build `seo_pages` generation edge function
23. Sitemap generation edge function (stored in Supabase Storage)
24. Price comparison pages
25. Zeus Merchant Scorer
26. Zeus QA Agent
27. Onboarding pipeline admin view
28. Internal linking system across all page types

### Sprint 5 (Week 9-10): Polish & Launch
29. Mobile optimization pass
30. Performance optimization
31. Review system implementation
32. Lead capture forms
33. Prerender service configuration guidance
34. Production deployment checklist

### Environment Variables Needed
- Existing: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `LOVABLE_API_KEY`
- New: `MAPBOX_TOKEN` (if map integration added -- via secrets tool)

### Testing Strategy
- Component tests via Vitest + React Testing Library (existing setup)
- Edge Function testing via `invoke-edge-function` tool after each deploy
- Manual E2E via browser tools for critical flows
- RLS policy verification via read-query tool

---

## CRITICAL TECHNICAL DECISIONS

1. **No Next.js** -- Lovable only supports React+Vite SPA. SEO handled via client-side meta + prerender service.
2. **No Elasticsearch** -- PostgreSQL `tsvector` full-text search handles the scale needed for a regional platform.
3. **No Redis/BullMQ** -- Edge Functions + pg_cron for background jobs.
4. **No monorepo** -- single app with `src/` directories for consumer, dashboard, admin, shared.
5. **Dispensary data migration** -- `dispensaries.ts` becomes seed SQL, then deprecated.
6. **All existing components preserved** -- refactored for reuse, never deleted.

---

## FOLDER STRUCTURE (within existing SPA)

```text
src/
├── components/
│   ├── ui/              (shadcn -- keep)
│   ├── marketplace/     (new: DispensaryCard, ProductCard, DealCard, etc.)
│   ├── dashboard/       (new: DashboardShell, ListingEditor, etc.)
│   ├── seo/             (new: SEOHead, StructuredData, Breadcrumbs)
│   ├── search/          (new: SearchBar, FilterBar, SearchResults)
│   ├── (existing)       (Hero, Footer, Navbar, Zeus, etc.)
├── pages/
│   ├── Index.tsx         (keep)
│   ├── Menu.tsx          (refactor)
│   ├── Delivery.tsx      (refactor)
│   ├── dispensaries/     (new: CityPage, DispensaryProfile)
│   ├── deals/            (new: DealsPage, CityDeals)
│   ├── strains/          (new: StrainPage)
│   ├── category/         (new: CategoryCityPage)
│   ├── compare/          (new: PriceComparison)
│   ├── search/           (new: SearchResults)
│   ├── auth/             (new: Login, Signup)
│   ├── dashboard/        (new: all merchant pages)
│   ├── admin/            (new: all admin pages)
│   ├── claim/            (new: MerchantClaim)
├── hooks/
│   ├── useDispensaries.ts (new)
│   ├── useProducts.ts     (new)
│   ├── useSearch.ts       (new)
│   ├── useAuth.ts         (new)
├── lib/
│   ├── budtender-stream.ts (keep)
│   ├── seo.ts              (new: meta tag helpers)
│   ├── search.ts           (new: search query builders)
│   ├── geo.ts              (new: distance/location utils)
supabase/
├── functions/
│   ├── budtender/       (keep, expand)
│   ├── menu-sync/       (new)
│   ├── seo-generate/    (new)
│   ├── zeus-ops/        (new)
├── migrations/          (new migrations added)
```

This plan preserves all existing work, extends it into a regional marketplace platform, and follows a realistic phased approach within Lovable's technical constraints.

