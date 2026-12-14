# Lavish Luster Website — Project Documentation

> Single source of truth for the Lavish Luster website: what it is, how it is built, what every part does, where the contact form sends its data, and how to run, configure and deploy it.
>
> Every statement below was traced to the source code in this repository (branch `redesign/brand-identity`, last commit `245905e`, 2026-11-05). File paths are relative to the repository root. Where something could not be verified, the text says **"Not identified in the source code"**. Where `README.md` or code comments disagree with the code, the code is followed and the difference is listed in [L.4](#l4-known-limitations-inconsistencies-unused-code-and-incomplete-features).

---

## Table of Contents

- [A. Project Overview](#a-project-overview)
- [B. Project Structure](#b-project-structure)
  - [B.1 Folder tree](#b1-folder-tree)
  - [B.2 Entry points](#b2-entry-points)
  - [B.3 Routing structure](#b3-routing-structure)
  - [B.4 Component architecture](#b4-component-architecture)
  - [B.5 State management](#b5-state-management)
- [C. Pages & Sections](#c-pages--sections)
  - [C.1 Page list](#c1-page-list)
  - [C.2 Sections per page](#c2-sections-per-page)
  - [C.3 Shared components](#c3-shared-components)
- [D. Features & Functionality](#d-features--functionality)
- [E. Forms & Email Configuration](#e-forms--email-configuration)
  - [E.1 Form inventory](#e1-form-inventory)
  - [E.2 Contact / Consultation enquiry form](#e2-contact--consultation-enquiry-form)
  - [E.3 Submission flow, step by step](#e3-submission-flow-step-by-step)
  - [E.4 Endpoints without a form, forms without a backend](#e4-endpoints-without-a-form-forms-without-a-backend)
- [F. Backend & API](#f-backend--api)
- [G. Environment Variables & Configuration](#g-environment-variables--configuration)
- [H. SEO & Performance](#h-seo--performance)
- [I. Security](#i-security)
- [J. Dependencies](#j-dependencies)
- [K. Deployment & Hosting](#k-deployment--hosting)
- [L. Maintenance & Troubleshooting](#l-maintenance--troubleshooting)
- [M. External Services & Integrations](#m-external-services--integrations)
- [N. Implementation Status Summary](#n-implementation-status-summary)

---

## A. Project Overview

### A.1 Identity

| Item | Value | Source |
|---|---|---|
| Website name | Lavish Luster | `client/src/data/config/features.js` (`site.name`) |
| Canonical URL | `https://lavishluster.com` | `client/src/data/config/features.js` (`site.url`), `client/scripts/prerender.mjs` (`SITE`) |
| Business type | "Medical techno-beauty and biotechnological dermocosmetics company" | `client/src/data/content/master-brand.json` (`statement`) |
| Industry | Skincare, dermocosmetics and at-home beauty devices | Product data in `client/src/data/products/`, `flashTreatments/`, `devices/` |
| Tagline | "World Leader in Medical Techno-Skincare" | `master-brand.json` (`tagline`) |
| Sub-tagline | "Smart Clinical Unisex Beauty" | `master-brand.json` (`subTagline`) |
| Location | The Galleria, Al Maryah Island, Abu Dhabi, UAE | `client/src/data/content/contact.js` |
| Public contact email | `info@lavishluster.com` | `client/src/data/content/contact.js` |

### A.2 Purpose, audience and objectives

The site is a **catalog and showcase** for 27 products and devices. Its root `package.json` describes it as "premium medical-tech beauty website (catalog/showcase only, no e-commerce)". There are no prices, cart, checkout or payment features; `scripts/verify-content.mjs` fails the build if commerce terms (cart, checkout, price, AED, "buy now", SKU, wishlist, WooCommerce) appear in the built HTML.

- **Target audience.** The copy addresses "sophisticated individuals" seeking clinical efficacy with luxury (`client/src/data/content/home.js`, `philosophy.text`), with a unisex positioning ("Smart Clinical Unisex Beauty"). The old-site copy recorded in `client/src/data/verification/register.js` refers to "discerning consumers in Abu Dhabi and beyond". A formal audience definition is not identified in the source code.
- **Main objectives** (as implemented): present the 27 products with their verbatim Master copy; explain the brand, the science and the LusterScan AI skin-analysis concept; show clinical results; and convert visitors into **enquiries / consultation requests** through the Contact form (every page ends with a "Request a Consultation" call to action).

### A.3 Feature summary

- Prerendered (static HTML) React single-page application with client-side hydration.
- 8 live routes plus 27 prerendered product pages, a 404 page, and an always-on 301 redirect.
- Filterable product catalog (by category and by treatment step) driven by URL query parameters.
- Product detail template with an image gallery, accessible tabs and related products.
- Contact form with shared client/server validation, Cloudflare Turnstile, a honeypot, rate limiting and SMTP delivery.
- Per-page SEO metadata, Open Graph, JSON-LD, sitemap and robots.txt generated at build time.
- Feature flags that keep unapproved sections (clinic, testimonials, before/after, experts, legal pages, social links, LusterScan app link and video, certifications, featured products) built but hidden.
- Build-time content-integrity checks that compare all published copy against the source documents in `content-source/`.

### A.4 Technologies and versions

Resolved versions come from `package-lock.json`.

| Technology | Declared range | Resolved | Role |
|---|---|---|---|
| Node.js | `>=20` (`package.json` `engines`) | n/a | Runtime for the server and build scripts |
| npm workspaces | `client`, `server` | n/a | Monorepo layout (`package.json` `workspaces`) |
| React / React DOM | `^18.3.1` | 18.3.1 | UI library, SSR to string for prerendering, hydration |
| React Router DOM | `^6.28.0` | 6.30.6 (react-router 6.30.6, @remix-run/router 1.23.4) | Client routing, `StaticRouter` for prerendering |
| Vite | `^5.4.11` | 5.4.21 | Dev server and bundler (client build and SSR build) |
| @vitejs/plugin-react | `^4.3.4` | 4.7.0 | JSX / Fast Refresh |
| @fontsource-variable/montserrat | `^5.3.0` | 5.3.0 | Self-hosted Montserrat variable font |
| Express | `^4.21.2` | 4.22.3 | HTTP server: API and static hosting |
| Nodemailer | `^6.9.16` | 6.10.1 | SMTP email delivery |
| Cloudflare Turnstile | n/a (remote script) | n/a | CAPTCHA alternative on the Contact form |

There is no TypeScript, no CSS framework (plain CSS with custom properties) and no database.

---

## B. Project Structure

### B.1 Folder tree

Excluded: `node_modules/`, build output (`client/dist/`, `client/dist-ssr/`), lock-file contents. Folders that exist on disk but are git-ignored are marked *(ignored)*.

```
lavish-luster/
├── package.json                 Root workspace: scripts (dev, build, verify, start, extract), engines node>=20
├── package-lock.json            Resolved dependency tree
├── railway.single.json          Railway build/deploy settings (opt-in config file)
├── .env.example                 Names of the server/build environment variables (no values)
├── .env                         (ignored) Local secrets file — exists on disk, never committed
├── .gitignore                   Ignores node_modules, builds, .env, design-reference/, content-source originals
├── README.md                    Run/deploy guide, content rules, design notes
├── PROJECT_DOCUMENTATION.md     This document
│
├── server/                      Express service (API + static hosting of client/dist)
│   ├── package.json             express, nodemailer; scripts dev (node --watch) and start
│   ├── index.js                 Server entry point: headers, /api router, redirects, static files, 404
│   └── lib/
│       ├── env.js               Loads the project-root .env via process.loadEnvFile (first import)
│       ├── config.js            Reads every server environment variable into one config object
│       ├── mailer.js            Nodemailer transport, startup SMTP verify, enquiry email builder
│       ├── rateLimit.js         In-memory fixed-window rate limiter keyed by IP
│       ├── redirects.js         Always-on /lusterscan → /lusterscan-ai 301; optional legacy WordPress 301s
│       └── turnstile.js         Server-side Cloudflare Turnstile siteverify call
│
├── shared/
│   ├── package.json             { "type": "module" }
│   └── inquiry.js               Enquiry validation used by BOTH the form and POST /api/enquiry
│
├── scripts/                     Root build/content tooling (Node ESM)
│   ├── extract-master.mjs       content-source/master.md → catalog JSON (normalisation + withholding rules)
│   ├── verify-content.mjs       Post-build content-integrity checks (Master text, banned terms, pages, sitemap)
│   ├── verify-website-content.mjs  Post-build page-copy checks against content-source/website-content.md
│   └── fetch-assets.mjs         Downloads assets listed in content-source/asset-manifest.json (manual tool)
│
├── content-source/              Source-of-truth snapshots (not served)
│   ├── LAVISH_LUSTER___MASTER_COMPLETE_PRODUCT_CONTENT.docx  Master product document
│   ├── master.md                Verbatim text extract of the Master (input of extract-master.mjs)
│   ├── website-content.md       Final sitemap, navigation and page copy (sections 1–17)
│   ├── old-site-verified.md     Verified brand text captured from the previous lavishluster.com
│   ├── asset-manifest.json      URLs of verified old-site images (for fetch-assets.mjs)
│   └── brand/, originals/, originals-backup/, wordpress-originals/   (ignored) local originals
│
├── design-reference/            (ignored) Design-tool mockups, reference only
│
└── client/                      React + Vite application
    ├── package.json             react, react-dom, react-router-dom, fontsource; scripts dev/build/preview
    ├── vite.config.js           React plugin, image-sizes plugin, Turnstile site-key injection, /api proxy
    ├── index.html               HTML shell with <!--app-head--> and <!--app-html--> placeholders, favicons
    ├── public/                  Copied verbatim to dist: favicon.ico, favicon-32.png, apple-touch-icon.png,
    │                            icon-192.png, icon-512.png, site.webmanifest
    ├── scripts/
    │   ├── prerender.mjs        Renders every route to HTML, writes 404.html, sitemap.xml, robots.txt
    │   └── image-sizes-plugin.mjs  Vite plugin "virtual:image-sizes": intrinsic image sizes at build time
    └── src/
        ├── entry-client.jsx     Browser entry: hydrate (or render) inside BrowserRouter
        ├── entry-server.jsx     Prerender entry: render(url) with StaticRouter + head collector
        ├── App.jsx              Route table inside Layout, 404 catch-all, Preloader
        ├── routes/index.jsx     Route list (feature-flagged), getPrerenderPaths()
        ├── pages/               One folder per page (JSX + page CSS)
        │   ├── Home/            Home.jsx (composes components/sections/home/*)
        │   ├── About/           About.jsx, About.css
        │   ├── Products/        Products.jsx (catalog + filter bar), Products.css
        │   ├── Product/         Product.jsx (detail template for all 27), Product.css
        │   ├── LusterScan/      LusterScan.jsx, LusterScan.css
        │   ├── Science/         Science.jsx, Science.css
        │   ├── Results/         Results.jsx, Results.css
        │   ├── Contact/         Contact.jsx, InquiryForm.jsx, Contact.css
        │   ├── Clinic/          Clinic.jsx (route disabled by flag)
        │   ├── Legal/           Legal.jsx (privacy/terms; routes disabled by flag)
        │   └── NotFound/        NotFound.jsx
        ├── components/
        │   ├── layout/          Layout.jsx, ScrollManager.jsx, Preloader.jsx/.css
        │   ├── navigation/      Header.jsx, Wordmark.jsx, navItems.js
        │   ├── footer/          Footer.jsx
        │   ├── product/         ProductCard, CatalogGrid, ProductGallery, ProductTabs, DetailBlocks,
        │   │                    LightFunctions, Breadcrumb (product), ProductGrid (+ CSS)
        │   ├── sections/        ConsultationCta, PendingSections, LusterScanSteps (unused),
        │   │   ├── home/        HomeHero, HomeStatement, HomeCollections, HomeSignature, HomeFeatured,
        │   │   │                HomeScience, HomeLusterScan, HomeResults, HomeConsultation, TitleLines (+ CSS)
        │   │   └── about/       AboutHero, AboutIndex (+ CSS)
        │   └── ui/              BrandImage, Breadcrumb, Feature, Icon, Links, PageHero, Placeholder,
        │                        ProductImage, Section, SectionHeader, Seo, Turnstile, nb
        ├── data/                ALL content and configuration (no copy lives in components)
        │   ├── catalog.js       Assembles the 27 products with taxonomy, specs, images, display fragments
        │   ├── taxonomy.js      3 categories and 7 treatment steps
        │   ├── products/facial.json, flashTreatments/flash.json, devices/devices.json
        │   │                    Generated by scripts/extract-master.mjs — do not edit by hand
        │   ├── devices/specs.js Device technology and modes (exact Master substrings)
        │   ├── content/         Page copy: home.js, about.js, products.js, lusterscan.js, science.js,
        │   │                    results.js, contact.js, enquiry.js, legal.js, site.js, master-brand.json
        │   ├── config/          features.js (flags + site), featured.js, integrations.js
        │   ├── clinic/, experts/, testimonials/, results/   Empty data awaiting approved content
        │   └── verification/    register.js, withheld.json, normalizations.json, README.md (dev only)
        ├── assets/
        │   ├── brand/           Brand photography, logo, preloader logo, silk/grain textures, variants/ (29 files)
        │   ├── products/<slug>/ primary.webp (+ gallery-NN.webp) for 19 facial/flash products,
        │   │                    plus a loose "LUSTER SCULPT & LIFT.webp"
        │   ├── devices/<slug>/  primary.webp for all 7 devices (+ 2 gallery images for Centurion)
        │   └── clinic/, results/  Empty (.gitkeep)
        ├── styles/              index.css → tokens.css, base.css, layout.css, components.css, pages.css
        └── utils/               assets.js (image registry), seo.js (meta builder), text.js (copy splitters)
```

### B.2 Entry points

| Layer | Entry | What it does |
|---|---|---|
| Server | `server/index.js` (`npm start` → `npm run start -w server` → `node index.js`) | Imports `./lib/env.js` first, builds the Express app, mounts `/api`, redirects and static hosting, listens on `HOST:PORT` |
| Browser | `client/index.html` → `client/src/entry-client.jsx` | Loads Montserrat and global CSS, sets `history.scrollRestoration = 'manual'`, then `hydrateRoot` when the root already contains prerendered HTML, otherwise `createRoot().render` |
| Prerender | `client/src/entry-server.jsx` (built with `vite build --ssr`) | `render(url)` renders `<App />` in a `StaticRouter` inside `HeadProvider`, returns `{ html, head }`; re-exports `getPrerenderPaths` |
| Build | `client/scripts/prerender.mjs` | Fills the HTML template per route and writes `404.html`, `sitemap.xml`, `robots.txt` |

### B.3 Routing structure

**Client routes** — `client/src/routes/index.jsx`, rendered by `client/src/App.jsx` inside `<Layout>`:

| Path | Component | Status | Prerendered | In sitemap |
|---|---|---|---|---|
| `/` | `pages/Home/Home.jsx` | Live | Yes | Yes |
| `/about` | `pages/About/About.jsx` | Live | Yes | Yes |
| `/products` | `pages/Products/Products.jsx` | Live (query `?category=`, `?step=`) | Yes (unfiltered) | Yes |
| `/products/:slug` | `pages/Product/Product.jsx` | Live, 27 slugs | Yes, each slug | Yes (27) |
| `/lusterscan-ai` | `pages/LusterScan/LusterScan.jsx` | Live | Yes | Yes |
| `/science` | `pages/Science/Science.jsx` | Live | Yes | Yes |
| `/results` | `pages/Results/Results.jsx` | Live | Yes | Yes |
| `/contact` | `pages/Contact/Contact.jsx` | Live | Yes | Yes |
| `/clinic` | `pages/Clinic/Clinic.jsx` | **Off** (`features.clinic = false`) → 404 | No | No |
| `/privacy` | `pages/Legal/Legal.jsx kind="privacy"` | **Off** (`features.legalPages = false`) → 404 | No | No |
| `/terms` | `pages/Legal/Legal.jsx kind="terms"` | **Off** (`features.legalPages = false`) → 404 | No | No |
| `/lusterscan` | `<Navigate to="/lusterscan-ai" replace />` | Client-side redirect | No (`redirect: true`) | No |
| `*` | `pages/NotFound/NotFound.jsx` | Catch-all | As `404.html` | No |

An unknown product slug renders `NotFound` from inside `Product.jsx` (`getProduct(slug)` returns `null`).

**Server routing** — `server/index.js`, in order:

1. Security headers (all requests).
2. `/api` router: `GET /api/health`, `POST /api/enquiry`, JSON 404 for any other `/api/*`.
3. `routeRedirects` (`server/lib/redirects.js`): `GET|HEAD /lusterscan` → **301** `/lusterscan-ai` (query string kept). Always on.
4. `legacyRedirects` (only when `REDIRECTS_ENABLED=true`): `/shop` → `/products`, `/about-us` → `/about`, `/contacts` → `/contact`, `/product/luster-cell-revive-exosome` and `/product/luster-centurion-led-pro-5-0` → their new product pages, any other `/product/*` or `/product-category/*` → `/products`. All 301.
5. When `client/dist` exists: `/assets/*` static (immutable, 1 year, `fallthrough: false`), other static files (1 hour, no directory index), then `GET *` resolves `client/dist/<path>/index.html` (clean URLs, `Cache-Control: no-cache`) or returns **404** with `client/dist/404.html`.
6. When `client/dist` does not exist: a console warning; only the API is served.

### B.4 Component architecture

```
<StrictMode>
 └─ <BrowserRouter>                      (entry-client.jsx; StaticRouter + HeadProvider in entry-server.jsx)
     └─ <App>
         ├─ <Routes>
         │   └─ <Layout>                 skip link, ScrollManager, Header, <main id="main">, Footer
         │       ├─ ScrollManager
         │       ├─ Header ── Wordmark, NavLink × navItems, mobile menu
         │       ├─ <Outlet> → page
         │       │   ├─ Home ── Seo, HomeHero, HomeStatement, HomeCollections, HomeSignature,
         │       │   │          HomeFeatured*, HomeScience, HomeLusterScan, HomeResults,
         │       │   │          BeforeAfterGallery*, Testimonials*, ClinicTeaser*, HomeConsultation → ConsultationCta
         │       │   ├─ About ── Seo, AboutHero, AboutIndex, (Welcome, Our Story, Mission & Vision, Core Values), Experts*
         │       │   ├─ Products ── Seo, BrandImage, Breadcrumb, TitleLines, FilterBar, WorldHead, CatalogGrid → ProductCard → ProductImage
         │       │   ├─ Product ── Seo, ProductGallery, product/Breadcrumb, EvidenceStrip, ProductTabs
         │       │   │             (Benefits, ApplicationSecret, Ingredients, Evidence, Technology, LightFunctions, Modes),
         │       │   │             CatalogGrid (related), ConsultationCta
         │       │   ├─ LusterScan ── Seo, TitleLines, Breadcrumb, Feature(lusterscanIntegration)*, BrandImage,
         │       │   │                Feature(lusterscanVideo)* → Section, ConsultationCta
         │       │   ├─ Science ── Seo, BrandImage, Breadcrumb, TitleLines, Row, IngredientProduct, TextLink, ConsultationCta
         │       │   ├─ Results ── Seo, BrandImage, Breadcrumb, TitleLines, BeforeAfterGallery*, ResultCard/ResultRow/ResultCell,
         │       │   │             Testimonials*, ConsultationCta
         │       │   ├─ Contact ── Seo, BrandImage, Breadcrumb, InquiryForm → Turnstile
         │       │   ├─ Clinic* ── Seo, PageHero, Section, Experts*, ConsultationCta
         │       │   ├─ Legal* ── Seo, PageHero
         │       │   └─ NotFound ── Seo, PageHero, ButtonLink, TextLink
         │       └─ Footer ── Wordmark, Link × (Home + navItems [+ legal] [+ social])
         └─ <Preloader>                  outside the routes: shown on full page loads only
 (* = rendered only when its feature flag is on and its data is non-empty)
```

### B.5 State management

There is **no global state library** and no React context other than the SEO head collector (`HeadProvider` in `client/src/components/ui/Seo.jsx`, used only during prerendering).

- **Content** is static ES modules and JSON in `client/src/data/`, imported at build time.
- **URL state:** catalog filters live in the query string (`useSearchParams` in `Products.jsx`); the selected product tab lives in the URL hash (`ProductTabs.jsx`); the Contact form's enquiry type can be preset with `?type=consultation`.
- **Local component state** (`useState`/`useRef`): header scroll/menu state, About index stuck/active state, product gallery index, product tab selection, form values/errors/status/Turnstile token, preloader phase.
- **Media query state:** `useCompact()` in `client/src/components/ui/nb.jsx` (`useSyncExternalStore` on `(max-width: 1023px)`; always `false` during prerender and hydration).

---

## C. Pages & Sections

### C.1 Page list

| # | Page | Route | Purpose | File |
|---|---|---|---|---|
| 1 | Home | `/` | Brand introduction and entry to every area | `client/src/pages/Home/Home.jsx` |
| 2 | About | `/about` | Welcome, story, mission, vision, core values | `client/src/pages/About/About.jsx` |
| 3 | Products | `/products` | Filterable catalog of all 27 items | `client/src/pages/Products/Products.jsx` |
| 4 | Product detail | `/products/:slug` (×27) | One template for every product and device | `client/src/pages/Product/Product.jsx` |
| 5 | LusterScan AI | `/lusterscan-ai` | Explains the AI skin-analysis concept | `client/src/pages/LusterScan/LusterScan.jsx` |
| 6 | The Science | `/science` | Formulations, ingredients, evidence, device technology | `client/src/pages/Science/Science.jsx` |
| 7 | Results | `/results` | Every product's Scientific Evidence | `client/src/pages/Results/Results.jsx` |
| 8 | Contact | `/contact` | Contact details and the enquiry form | `client/src/pages/Contact/Contact.jsx` |
| 9 | Not found | any unknown path; `404.html` | Error page with links to Products and Home | `client/src/pages/NotFound/NotFound.jsx` |
| — | Clinic (off) | `/clinic` | Clinic location and treatments | `client/src/pages/Clinic/Clinic.jsx` |
| — | Privacy / Terms (off) | `/privacy`, `/terms` | Legal text | `client/src/pages/Legal/Legal.jsx` |

**The 27 product slugs** (`client/src/data/products/facial.json`, `flashTreatments/flash.json`, `devices/devices.json`, in Master order):

| Category | Step (Master key → display) | Slugs |
|---|---|---|
| Facial Treatment (15) | 0 Cleanse | `luster-purify-and-glow` |
| | 1 Nourish & Repair — Serums | `luster-cell-revive-exosome`, `luster-brighten-3-0`, `luster-line-eraser`, `luster-deep-hydra-soothe`, `luster-sculpt-and-lift`, `luster-refine-and-renew` |
| | 2 Correct — Eye & Lip | `luster-dual-focus-revive` |
| | 3 Moisturize & Prevent — Creams | `luster-balance-and-age-defy`, `luster-72h-intense-moisture`, `luster-night-illumination` |
| | 4 Protect | `luster-shield-and-glow-spf-50` |
| | 5 Intensive Rejuvenation | `luster-overnight-retinol-sculpt` |
| | 6 Corporal Treatment | `luster-contour-slim-x4`, `luster-body-brighten` |
| Flash Treatment (5) | none | `luster-instant-glow-shot`, `luster-30-day-renewal-miracle`, `luster-collagen-eye-revive`, `luster-plump-and-pout-lip-mask`, `luster-exosome-bio-shield` |
| Beauty Devices (7) | none | `luster-centurion-led-pro-5-0`, `luster-hair-growth-omega-5-0`, `luster-korean-mask`, `luster-led-neck-and-chin-mask`, `luster-tech-eye-mask`, `luster-thermo-sonic-2-0`, `luster-tech-body-slim-x4` |

Step URL slugs (`client/src/data/taxonomy.js`): `cleanse`, `nourish-repair`, `correct`, `moisturize-prevent`, `protect`, `intensive-rejuvenation`, `corporal-treatment`.

### C.2 Sections per page

"Data" names the file the section reads. Every page sets its metadata with `<Seo>` first (see [H.1](#h1-titles-and-descriptions)).

#### Home — `/`

| # | Section | Component | Content and behaviour | Data |
|---|---|---|---|---|
| 1 | Hero (noir) | `components/sections/home/HomeHero.jsx` | Eyebrow, two-line H1 "Where Science Meets Luxury", brand statement, "Explore Products" button → `/products`, "Discover LusterScan AI" link → `/lusterscan-ai`, four brand pillars, vertical label, cut-out figure `brand/model.webp` (eager, `fetchpriority="high"`, responsive `srcset`) | `data/content/home.js` (`hero`) |
| 2 | Brand Philosophy (pearl) | `HomeStatement.jsx` | Eyebrow, two-line title, welcome paragraph, label "Smart Clinical Unisex Beauty", link "About Lavish Luster" → `/about`, image `brand/philosophy` | `home.js` (`philosophy`) |
| 3 | Product Worlds (noir) | `HomeCollections.jsx` | Total product count (27, computed), "Explore Products" link, three expanding image panels (Facial / Flash / Devices), each linking to `/products?category=<slug>`; cover images taken from three products' primary images | `home.js` (`productWorlds`), `data/catalog.js` |
| 4 | Signature (white) | `HomeSignature.jsx` | The product `luster-cell-revive-exosome`: step label, name, subtitle, description, its first evidence figure, "View Product" button; image `brand/signature` | `data/catalog.js` |
| 5 | Featured products | `HomeFeatured.jsx` | **Hidden** — `features.featuredProducts = false` and `config/featured.js` is empty | `data/config/featured.js` |
| 6 | The Science (pearl) | `HomeScience.jsx` | Eyebrow, two-line title, teaser, "Discover The Science" link → `/science`, seven technologies numbered 01–07 | `home.js` (`science`) |
| 7 | LusterScan AI (noir) | `HomeLusterScan.jsx` | Image `brand/lusterscan-cinematic` (lazy), three-line title, text, "Explore LusterScan AI" link, note, four numbered steps | `home.js` (`lusterscan`) |
| 8 | Results (white) | `HomeResults.jsx` | Image `brand/results-couple`, eyebrow, two-line title, paragraph, "Explore Results" link → `/results` | `home.js` (`results`) |
| 9 | Before & After | `PendingSections.jsx` `BeforeAfterGallery` | **Hidden** (`beforeAfter` flag off, data empty) | `data/results/beforeAfter.js` |
| 10 | Testimonials | `PendingSections.jsx` `Testimonials` | **Hidden** (flag off, data empty) | `data/testimonials/index.js` |
| 11 | Clinic teaser | `PendingSections.jsx` `ClinicTeaser` | **Hidden** (flag off, `clinic.intro` null) | `data/clinic/index.js` |
| 12 | Consultation (pearl) | `HomeConsultation.jsx` → `ConsultationCta` | Gold line, two-line title "Not sure which treatment is right for you?", "Request a Consultation" button → `/contact` | `home.js` (`consultation`) |

The Home page also emits Organization JSON-LD (`Home.jsx`, `orgJsonLd`).

#### About — `/about`

| # | Section | Component | Content and behaviour | Data |
|---|---|---|---|---|
| 1 | Hero (noir) | `components/sections/about/AboutHero.jsx` | Eyebrow "About Us", H1 "Where Science Meets Luxury" split around a portrait (`brand/gallery-2`, eager), breadcrumb "Home — About" | `data/content/about.js` (`hero`) |
| 2 | Chapter index | `components/sections/about/AboutIndex.jsx` | Sticky "On this page" navigation (01 Welcome, 02 Our Story, 03 Our Mission · Our Vision, 04 Our Core Values) with active-section highlighting | `about.js` |
| 3 | Welcome (pearl) | inline in `About.jsx` | "01", title, paragraph, two-image collage (`brand/lavish-luster-1-1`, `brand/lavish-luster-3`) with hover zoom | `about.js` (`welcome`) |
| 4 | Our Story (noir) | inline | "02", title, paragraph, in-page links to Vision, Mission, Core Values; image `brand/story` | `about.js` (`story`) |
| 5 | Mission & Vision (white) | inline (`renderMvColumn`) | "03", Mission column, portrait `brand/gallery-6`, Vision column | `about.js` (`mission`, `vision`) |
| 6 | Our Core Values (pearl) | inline | "04", title, portrait (`brand/Whisk_598b…dr copy`), six numbered values, "Explore Products" button with arrow icon | `about.js` (`values`, `cta`) |
| 7 | Our Experts | `PendingSections.jsx` `Experts` | **Hidden** (flag off, data empty) | `data/experts/index.js` |

#### Products — `/products`

| # | Section | Content and behaviour | Data |
|---|---|---|---|
| 1 | Hero (pearl) | Full-bleed `brand/catalog` image, breadcrumb, H1 "Discover Lavish Luster", brand statement, sub-tagline | `data/content/products.js`, `master-brand.json` |
| 2 | Filter bar (sticky) | Tabs: All (27), Facial Treatment, Flash Treatment, Beauty Devices with counts; when Facial is selected, a second row: All steps + 7 step filters. Links set `?category=` / `?step=` | `data/catalog.js` (`categoriesWithCounts`, `stepsWithCounts`, `catalogHref`) |
| 3 | 01 Facial Treatment (pearl) | Header (number, count label, title, description) and product cards ordered by step, with the step shown on each card | `catalog.js` |
| 4 | 02 Flash Treatment (white) | Same header and cards | `catalog.js` |
| 5 | 03 Beauty Devices (pearl) | Same header (no description) and device cards | `catalog.js` |

Filtering hides the other worlds; the `.catalog` wrapper is re-keyed so the cross-fade animation replays. A `?step=` value forces the Facial category. Unknown values are ignored. The first render is always unfiltered (the prerendered HTML has no query string); the filter applies in a layout effect before first paint, avoiding a hydration mismatch.

#### Product detail — `/products/:slug`

| # | Section | Content and behaviour | Data |
|---|---|---|---|
| 1 | Hero (`<header class="pdp-hero">`) | `ProductGallery` (main image, thumbnails, arrows, swipe, ← / → keys when there is more than one image), breadcrumb Products — category — step, step label, name, subtitle as H1, short description, `EvidenceStrip` (first figure + claims), "Request a consultation" → `/contact?type=consultation#inquiry` | `catalog.js` product record, `utils/assets.js` |
| 2 | Details tabs | `ProductTabs`: tabs and panels for Benefits, Application ("How to use"), Ingredients, Evidence, Technology, light functions (Centurion only), Modes; Certifications only when `features.certifications` (off). Blocks without data are omitted | `catalog.js`, `data/devices/specs.js` |
| 3 | Related products (pearl) | Up to 4 products: same step first, then same category (`getRelated`). Title "Related products" or "More beauty devices" | `catalog.js` |
| 4 | Consultation (white) | `ConsultationCta` with secondary link "Explore more products" → `/products` | `home.js` |

Product JSON-LD is emitted per page.

#### LusterScan AI — `/lusterscan-ai`

| # | Section | Content and behaviour | Data |
|---|---|---|---|
| 1 | Hero (noir) | Eyebrow with pulsing dot, H1 "Your Personal Skin Advisor", breadcrumb, scan-screen frame with `brand/lusterscan` and an animated scan line. "Start LusterScan AI" button **hidden** (`lusterscanIntegration` off, `appUrl` null) | `data/content/lusterscan.js`, `data/config/integrations.js` |
| 2 | 01 What is LusterScan AI (white) | Title, statement, four steps as a progress row | `lusterscan.js` (`what`, `steps`) |
| 3 | 02 What it analyzes (noir) | Decorative scan image `brand/luster-scan`, eight numbered items (six analyses + two features), disclaimer note | `lusterscan.js` (`analyzes`, `features`, `disclaimer`) |
| 4 | Welcome video | **Hidden** (`lusterscanVideo` off, `videoUrl` null); would render an `<iframe>` | `integrations.js` |
| 5 | Consultation | "Request a Consultation" → `/contact` | `lusterscan.js` (`cta`) |

#### The Science — `/science`

| # | Section | Content and behaviour | Data |
|---|---|---|---|
| 1 | Hero (pearl) | `brand/science-hero` full-bleed, breadcrumb, H1 "The Science Behind Beautiful Skin", sub-text | `data/content/science.js` (`sciencePage.hero`) |
| 2 | 01–02 rows (white) | "Pharmaceutical-Grade Formulations" and "Biotechnology", each with a Core Value paragraph | `science.js`, `about.js` (`values`) |
| 3 | 03 Active Ingredients (noir) | Decorative 0–5 % concentration scale, then every product that lists ingredients, each with its ingredients and concentrations (alphabetical, linked to the product) | `catalog.js` (`ingredientIndex`) |
| 4 | 04 Clinical Evidence (white) | Title, Results paragraph, "Explore Results" link | `results.js` |
| 5 | 05 Beauty Technology (noir) | Eight technologies (LED, NIR, LLLT, EMS, RF, Thermal, Sonic, Slim), each listing devices with the exact Master phrase; link "View all 7 beauty devices" → `/products?category=beauty-devices` | `science.js` (`technologies`) |
| 6 | 06 AI Technology (white) | Image `brand/lavish-luster-2-1`, LusterScan text, "Explore LusterScan AI" link | `lusterscan.js` |
| 7 | Consultation | Default band | `home.js` |

#### Results — `/results`

| # | Section | Content and behaviour | Data |
|---|---|---|---|
| 1 | Hero (noir) | `brand/results-hero.jpg` behind hero and strip, breadcrumb, H1 "Real Results. Scientific Evidence.", paragraph | `data/content/results.js` |
| 2 | Stats strip (noir) | Three highlight figures read from `luster-night-illumination`, `luster-brighten-3-0`, `luster-tech-eye-mask` | `catalog.js` |
| 3 | Before & After | **Hidden** (flag off) | `beforeAfter.js` |
| 4 | 01 Facial Treatment (pearl) | One card per product: name (link), type, headline result, remaining stats and claims | `catalog.js` |
| 5 | 02 Flash Treatment (white) | One compact row per product | `catalog.js` |
| 6 | 03 Beauty Devices (noir) | One cell per device | `catalog.js` |
| 7 | Testimonials | **Hidden** (flag off) | `testimonials/index.js` |
| 8 | Consultation | With secondary link "Explore Products" | `home.js` |

#### Contact — `/contact`

| # | Section | Content and behaviour | Data |
|---|---|---|---|
| 1 | Hero (pearl) | `brand/contact` full-bleed, breadcrumb, H1 "Contact" | — |
| 2 | Contact Information (white), `id="details"` | Numbered rows: Email (`mailto:`), Location (address + "Open in Google Maps" link, new tab). Phone and Opening hours rows render only when set (both `null`) | `data/content/contact.js` |
| 3 | Send an enquiry (pearl), `id="inquiry"` | `InquiryForm` — see [section E](#e-forms--email-configuration) | `data/content/enquiry.js` |

#### Not found

`PageHero` with the `brand/silk` image, H1 "Page not found", intro text, "Explore products" button and "Go to home page" link. Metadata sets `noindex`.

#### Clinic (disabled) and Legal (disabled)

- **Clinic** (`Clinic.jsx`): `PageHero` "Clinic", optional "Aesthetic Treatments" list, Experts, Location (map link), Consultation. Route and nav entry exist only when `features.clinic` is `true`.
- **Legal** (`Legal.jsx`): `PageHero` with "Privacy Policy" or "Terms & Conditions" and the text from `data/content/legal.js` split into paragraphs. Both texts are `null`, so even with the flag on the page renders `NotFound`.

### C.3 Shared components

| Component | File | Purpose | Used by |
|---|---|---|---|
| Layout | `components/layout/Layout.jsx` | Skip link, ScrollManager, Header, `<main id="main">` (re-keyed per path for the fade), Footer | `App.jsx` |
| ScrollManager | `components/layout/ScrollManager.jsx` | Scroll to top on page change, to `#hash` targets, top on reload | `Layout` |
| Preloader | `components/layout/Preloader.jsx` | Full-screen logo veil on full page loads | `App.jsx` |
| Header | `components/navigation/Header.jsx` | Desktop 3 + logo + 3 nav; mobile menu | `Layout` |
| Wordmark | `components/navigation/Wordmark.jsx` | Logo (CSS mask of `brand/logo.png`) linking home | Header, Footer |
| navItems | `components/navigation/navItems.js` | Nav list, `homeItem`, `NAV_SPLIT = 3` | Header, Footer, `ui/Breadcrumb` |
| Footer | `components/footer/Footer.jsx` | Logo, tagline, nav, address (map link), email, ©, sub-tagline | `Layout` |
| ConsultationCta | `components/sections/ConsultationCta.jsx` | Shared consultation band | Home, Product, LusterScan, Science, Results, Clinic |
| PendingSections | `components/sections/PendingSections.jsx` | `FeaturedProducts`, `BeforeAfterGallery`, `Testimonials`, `Experts`, `ClinicTeaser` (flag-gated) | Home, About, Results, Clinic |
| TitleLines | `components/sections/home/TitleLines.jsx` | Heading on fixed lines | Home sections, About, LusterScan, Products, Results, Science |
| Seo | `components/ui/Seo.jsx` | Head metadata (prerender + client updates) | Every page |
| Breadcrumb (page) | `components/ui/Breadcrumb.jsx` | "Home — <page>" | About, Products, LusterScan, Science, Results, Contact |
| Breadcrumb (product) | `components/product/Breadcrumb.jsx` | Products — category — step | Product |
| BrandImage | `components/ui/BrandImage.jsx` | Brand image with optional `srcset`, placeholder fallback | Most pages |
| ProductImage | `components/ui/ProductImage.jsx` | 4:5 product image or placeholder | ProductCard, ProductGallery |
| Placeholder | `components/ui/Placeholder.jsx` | Silk texture plate with name | BrandImage, ProductImage, HomeCollections |
| Links | `components/ui/Links.jsx` | `ButtonLink`, `TextLink` | Throughout |
| Feature | `components/ui/Feature.jsx` | Renders children only if the flag is on and data is non-empty | PendingSections, HomeFeatured, LusterScan |
| Section / SectionHeader | `components/ui/Section.jsx`, `SectionHeader.jsx` | Generic section band | PendingSections, Clinic, LusterScan (video) |
| PageHero | `components/ui/PageHero.jsx` | Inner-page hero band | NotFound, Clinic, Legal |
| Icon | `components/ui/Icon.jsx` | Thin SVG icons (only `arrow` is used) | About |
| Turnstile | `components/ui/Turnstile.jsx` | Cloudflare Turnstile widget | InquiryForm |
| nb / useCompact | `components/ui/nb.jsx` | Keeps hyphenated words unbroken below 1024px; compact media hook | Throughout |
| ProductCard | `components/product/ProductCard.jsx` | The one product card | CatalogGrid, ProductGrid |
| CatalogGrid | `components/product/CatalogGrid.jsx` | Grid variants five / devices / four | Products, Product (related) |
| ProductGrid | `components/product/ProductGrid.jsx` | Simple grid | HomeFeatured, FeaturedProducts (both hidden) |
| ProductGallery, ProductTabs, DetailBlocks, LightFunctions | `components/product/*` | Product detail parts | Product |

**Helpers and utilities**

| Helper | File | Used by |
|---|---|---|
| `getProductImages`, `getBrandImage`, `getBrandSrcSet` | `client/src/utils/assets.js` | `catalog.js`, BrandImage, AboutHero, HomeHero, HomeLusterScan, Preloader, Wordmark, PageHero |
| `absoluteUrl`, `buildMeta`, `renderHead` | `client/src/utils/seo.js` | Seo, `entry-server.jsx`, Product |
| `splitBenefits`, `splitIngredients`, `splitEvidence`, `evidenceHighlight` | `client/src/utils/text.js` | `catalog.js`, DetailBlocks, `scripts/verify-content.mjs` |
| `products`, `getProduct`, `productsInCategory`, `productsInStep`, `categoriesWithCounts`, `stepsWithCounts`, `catalogHref`, `getRelated`, `featuredProducts`, `ingredientIndex` | `client/src/data/catalog.js` | Pages and sections |
| `steps`, `categories`, `getCategory`, `getStepByNumber`, `getStepBySlug` | `client/src/data/taxonomy.js` | `catalog.js`, Products, Results |
| `validateInquiry`, `requiredValid`, `LIMITS`, `INQUIRY_TYPES` | `shared/inquiry.js` | InquiryForm, `server/index.js` |
| `virtual:image-sizes` | `client/scripts/image-sizes-plugin.mjs` | `utils/assets.js` |

---

## D. Features & Functionality

| Feature | Status | Implementation |
|---|---|---|
| **Desktop navigation** | Implemented | `Header.jsx`: from 1024px, About / Products / LusterScan AI — logo — The Science / Results / Contact. `NavLink` marks the active page. Transparent over the dark hero on `/`, `/about`, `/lusterscan-ai`, `/results` until scrolled more than 24px; solid elsewhere |
| **Mobile navigation** | Implemented | Below 1024px: "Menu"/"Close" toggle (`aria-expanded`, `aria-controls`), full-screen menu with Home + six links, focus moved to the first link, focus trap (Tab / Shift+Tab), Escape closes and returns focus, closes on route change, `html.menu-open` class. On the four dark-hero pages an `IntersectionObserver` switches the bar between transparent, translucent noir and pearl |
| **Footer navigation** | Implemented | `Footer.jsx`: Home + nav items; legal and social links join only when their flags are on (both off) |
| **Scroll management** | Implemented | `ScrollManager.jsx`: instant jump to top on page change, jump to `#hash` target (including product tab hashes via `data-hash-targets`), reload always starts at top; query-only changes keep position |
| **Catalog filters** | Implemented | `Products.jsx` (`?category=`, `?step=`), counts derived from data |
| **Search** | Not implemented | No search feature exists |
| **Product gallery** | Implemented | `ProductGallery.jsx`: thumbnails, arrows, swipe (40px threshold), ← / → keys, live "Image n of m" status, 0.3s cross-fade. Only `luster-refine-and-renew` (2 images) and `luster-centurion-led-pro-5-0` (3 images) have more than one image; others show a single image |
| **Product tabs** | Implemented | `ProductTabs.jsx`: WAI-ARIA tabs (manual activation, roving tabindex, Arrow/Home/End), hash sync, stable panel height on desktop, animated height and sticky bar on compact screens |
| **Related products** | Implemented | `getRelated()` in `catalog.js` |
| **Contact form** | Implemented | See [section E](#e-forms--email-configuration). Requires runtime and build-time configuration |
| **Consent checkbox** | Not implemented (prepared) | Renders only when `integrations.inquiry.consentText` is set (it is `null`); never sent to the server |
| **Authentication / user accounts** | Not implemented | No login, sessions, users or admin area exist |
| **E-commerce** | Not implemented (by design) | Explicitly excluded; build fails on commerce terms |
| **LusterScan AI app / analysis** | Not implemented | Informational page only. "Start LusterScan AI" button gated by `lusterscanIntegration` (off) and `integrations.lusterscan.appUrl` (null) |
| **LusterScan welcome video** | Not implemented (prepared) | Gated by `lusterscanVideo` (off), `videoUrl` null |
| **Featured products, Before & After, Testimonials, Experts, Clinic, Legal pages, Social links, Certifications** | Not implemented (prepared, hidden) | Components exist; flags in `data/config/features.js` are `false` and the data files are empty |
| **Google Maps** | Partially implemented | Outbound link only ("Open in Google Maps", footer address). No embedded map, although the CSP allows Google frames |
| **Analytics / tracking** | Not implemented | No analytics or tracking script exists |
| **Image placeholders** | Implemented | Missing product or brand images fall back to `Placeholder` (silk texture) |
| **Preloader** | Implemented | `Preloader.jsx`: logo veil on full loads; fades after `pageshow`, removed 1.5s later, hard cap 6s; not shown on in-app navigation; hidden entirely under reduced motion |
| **Legacy URL redirects** | Partially implemented | `/lusterscan` 301 always on; WordPress redirects implemented but off until `REDIRECTS_ENABLED=true` |
| **Internationalisation** | Not implemented | English only (`<html lang="en">`) |

### D.1 Animations and interactive behaviour

| Behaviour | Where | Reduced-motion handling |
|---|---|---|
| Page fade-in (`@keyframes fade-in` on `.page`) | `client/src/styles/base.css` | Global rule shortens all animations/transitions to 0.01ms |
| Preloader fade (`preloader-fade-out`, `preloader-clear`) | `components/layout/Preloader.css` | Preloader not displayed |
| Catalog cross-fade (`catalog-in`) | `pages/Products/Products.css` | Disabled |
| Product panel entrance (`pdp-panel-in`), panel height transition | `pages/Product/Product.css`, `ProductTabs.jsx` | Disabled / skipped in JS |
| Gallery cross-fade | `components/product/ProductGallery.css` | Disabled |
| LusterScan pulse dot (`ls-pulse`) and scan line (`ls-scan`, `ls-scan-inner`) | `pages/LusterScan/LusterScan.css` | Disabled |
| Product Worlds expanding panels (hover/focus, `flex-basis` over 0.6s) | `components/sections/home/HomeCollections.css` | No transitions |
| Image hover zoom (`scale(1.035)`) | `styles/components.css` (product cards), `pages/About/About.css`, `pages/Science/Science.css` | Handled by global and page rules |
| Header background/colour transitions, mobile menu fade | `styles/components.css` | Disabled below 1024px |
| About index smooth scrolling and active-chapter highlight | `AboutIndex.jsx` | `behavior: 'auto'` under reduced motion |
| Tab bar / About index horizontal auto-scroll | `ProductTabs.jsx`, `AboutIndex.jsx` | `behavior: 'auto'` under reduced motion |

### D.2 Accessibility features

- Skip link "Skip to content" → `<main id="main" tabIndex={-1}>` (`Layout.jsx`).
- Landmarks and labels: `aria-label` on every `<nav>` (Main, Main (mobile), Footer, Breadcrumb, On this page, filter rows); `aria-labelledby` on sections.
- `aria-current` on active nav, filter, breadcrumb, chapter and thumbnail items.
- Mobile menu focus trap and Escape handling (`Header.jsx`).
- WAI-ARIA tabs with keyboard support (`ProductTabs.jsx`); gallery as `role="group"` with `aria-roledescription="carousel"` and a live region.
- Form: `<label for>`, `aria-invalid` and `aria-describedby` on invalid fields, `role="status"` `aria-live="polite"` status line, `aria-busy` on the button, focus moved to the first invalid field, a hidden `<legend>`, radio group with `aria-label`.
- Decorative images use `alt=""` and/or `aria-hidden`; content images have descriptive `alt` text.
- `prefers-reduced-motion` respected throughout (see D.1).
- Keyboard-only focus styling on form labels (`data-modality` on the form, `InquiryForm.jsx`).

A formal WCAG audit result is not identified in the source code.

---

## E. Forms & Email Configuration

### E.1 Form inventory

A search of `client/src` for `<form` finds **one form**: the enquiry form.

| Form | Page | Component | Backend |
|---|---|---|---|
| Contact / Consultation enquiry | `/contact` (section `#inquiry`) | `client/src/pages/Contact/InquiryForm.jsx` | `POST /api/enquiry` → SMTP email |

No newsletter, search, login, booking or other form exists.

### E.2 Contact / Consultation enquiry form

**Purpose.** Lets a visitor send a general enquiry or request a consultation. The submission is emailed to the business; nothing is stored.

**Live status.** `LIVE = (features.inquirySubmission && enquiryCopy.approved) || VITE_ENQUIRY_PREVIEW === 'true'`. Both `features.inquirySubmission` (`client/src/data/config/features.js`) and `enquiryCopy.approved` (`client/src/data/content/enquiry.js`) are `true`, so the form is **live**. If `LIVE` were false, the form would show "Online enquiries are not open yet. You can reach us at info@lavishluster.com." with the button disabled.

**Entry points.** The product page button links to `/contact?type=consultation#inquiry`, which preselects "Request a consultation". All `ConsultationCta` buttons link to `/contact` without the parameter, so the form opens on "General enquiry".

#### Fields

| Field (`name`) | Label | Type | Required | Sent to server |
|---|---|---|---|---|
| `type` | "General enquiry" / "Request a consultation" | radio | Yes (defaults to `general`) | Yes |
| `name` | Name | text, `autocomplete="name"` | Yes | Yes |
| `email` | Email | email, `autocomplete="email"` | Yes | Yes |
| `phone` | Phone (optional) | tel, `autocomplete="tel"` | No | Yes (may be empty) |
| `subject` | Subject | text | No (but not labelled "optional") | Yes (may be empty) |
| `message` | Message | textarea, 6 rows | Yes | Yes |
| `consent` | value of `integrations.inquiry.consentText` | checkbox | No — **not rendered** (`consentText` is `null`) | No (never sent) |
| `website` | Website (hidden honeypot, `tabIndex=-1`, `aria-hidden`) | text | Must stay empty | Yes |
| `turnstileToken` | — (Cloudflare Turnstile widget) | token | Yes | Yes |

The form uses `noValidate`; browser validation is off and the shared rules apply.

#### Validation rules (client AND server)

Both sides call `validateInquiry()` from `shared/inquiry.js`, so the rules are identical. Values are trimmed; CR/LF are replaced with a space in `name`, `email`, `phone`, `subject`; all whitespace is removed from `email`. `type` other than `general`/`consultation` becomes `general`.

| Field | Rule | Error code | Message shown (`client/src/data/content/enquiry.js`) |
|---|---|---|---|
| name | empty | `required` | Please enter your name. |
| name | length outside 2–100 | `length` | Your name should be 2 to 100 characters. |
| email | empty | `required` | Please enter your email address. |
| email | longer than 254, or not matching `^[^\s@]+@[^\s@]+\.[^\s@]{2,}$` | `invalid` | Please enter a valid email address. |
| phone | longer than 30 | `too_long` | Keep the phone number under 30 characters. |
| phone | characters other than digits, space, `+ - ( )` | `invalid` | Use digits, spaces and + - ( ) only. |
| subject | longer than 150 | `too_long` | Keep the subject under 150 characters. |
| message | empty | `required` | Please write your message. |
| message | shorter than 10 | `too_short` | Please write at least 10 characters. |
| message | longer than 5,000 | `too_long` | Please keep your message under 5,000 characters. |

**Client behaviour.** An error appears after the field loses focus or after a submit attempt. The submit button is enabled only when `LIVE`, a site key exists, a Turnstile token exists, name/email/message are valid (`requiredValid`) and no request is in flight. If phone or subject is invalid, clicking submit shows the errors and focuses the first invalid field. Server field errors (HTTP 400) are mapped to the same messages and cleared when the field is edited.

**Server behaviour.** On failure the server returns `400 { ok:false, code:"invalid", errors: { <field>: <code> } }`. The server does not return sentences; the client translates codes.

#### Submission

| Item | Value |
|---|---|
| Method | `fetch` `POST`, `Content-Type: application/json` |
| Endpoint | `/api/enquiry` (relative; `integrations.inquiry.endpoint` in `client/src/data/config/integrations.js`) |
| Request body | `{ type, name, email, phone, subject, message, website, turnstileToken }` |
| Development | Vite proxies `/api` to `http://localhost:${PORT || 3001}` (`client/vite.config.js`) |
| Production | Same origin: `server/index.js` serves the site and the API |

#### Storage

**Nowhere.** The server does not write submissions to a database, file or third-party CRM. The only log line is `[enquiry] sent: General Enquiry` / `Consultation Request` (no personal data). On failure it logs the SMTP error code and message only.

#### Email configuration (`server/lib/mailer.js`, `server/lib/config.js`)

| Item | Value |
|---|---|
| Library | Nodemailer 6.10.1, SMTP transport |
| Provider | Any SMTP server — set by `EMAIL_HOST`. The specific provider is **not identified in the source code** |
| Port / TLS | `EMAIL_PORT` (default `587`); `secure` = `EMAIL_SECURE === 'true'`; `requireTLS: true` always (STARTTLS required) |
| Authentication | `EMAIL_USER` / `EMAIL_PASS` |
| From | `"Lavish Luster Website" <EMAIL_USER>` (the authenticated account) |
| To | `EMAIL_TO` (passed verbatim to Nodemailer's `to`) |
| Reply-To | The visitor's email (single line) |
| CC / BCC | None configured |
| Subject | `[Lavish Luster] General Enquiry — {name}` or `[Lavish Luster] Consultation Request — {name}` |
| Startup check | `verifyMailer()` after `listen`: logs `SMTP ready`, or `SMTP error: <code> — <message>`, or a warning that SMTP is not configured |

**Email content** (`buildEnquiryMessage`). Both a plain-text and an HTML part are sent.

Plain text:

```
Type: General Enquiry | Consultation Request
Name: <name>
Email: <email>
Phone: <phone or —>
Subject: <subject or —>
Date/time: <e.g. full date, short time> (Asia/Dubai)
Page: <Referer URL if it starts with http(s), else —>

Message:
<message>
```

HTML: inline-styled Arial 14px document; heading "**<Type>** from the Lavish Luster website"; a two-column table with the same seven rows; "Message" label and the message in a `white-space: pre-wrap` paragraph. Every value is HTML-escaped (`& < > " '`).

**Confirmation email to the visitor:** **Not sent.** Only the business receives an email.

#### Spam and abuse protection

| Protection | Where | Behaviour |
|---|---|---|
| Body size limit | `express.json({ limit: '20kb' })` | Larger body → 413 `too_large` |
| Rate limit | `server/lib/rateLimit.js` | 5 requests per 15 minutes per `req.ip` (in memory). Headers `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`, `Retry-After` on 429 |
| Honeypot | `website` field | Non-empty → **200 `{ok:true}`** and nothing is sent (the bot sees success) |
| CAPTCHA | Cloudflare Turnstile | Widget (`theme: light`, compact under 300px) on the client; server-side `siteverify` with the visitor IP, 8-second timeout; any failure counts as not verified |
| Header-injection guard | `shared/inquiry.js`, `mailer.js` | CR/LF stripped from single-line fields; HTML escaped |

#### Responses the user can see

| Server response | Condition | Message shown under the form |
|---|---|---|
| 200 `{ok:true}` | Sent (or honeypot filled) | "Thank you. Your message has been sent, and we will reply by email." — fields cleared, type kept |
| 400 `{ok:false, code:"invalid", errors}` | Validation failed | Per-field messages (table above); no status line |
| 400 `{ok:false, code:"invalid_json"}` | Body is not JSON | Generic error (below) |
| 403 `{ok:false, code:"verification_failed"}` | Turnstile token missing/invalid | "The security check could not be completed. Please try it again and resend." |
| 413 `{ok:false, code:"too_large"}` | Body over 20kb | Generic error |
| 429 `{ok:false, code:"rate_limited"}` | More than 5 in 15 min | "Too many attempts. Please wait a few minutes and try again." |
| 500 `{ok:false}` | SMTP send failed | Generic error |
| 503 `{ok:false, code:"unavailable"}` | SMTP or Turnstile secret not configured | Generic error |
| Network failure | `fetch` throws | Generic error |

Generic error: "Your message could not be sent. Please try again, or write to us at info@lavishluster.com." (the address is a `mailto:` link).

While sending, the button reads "Sending…". After every attempt the Turnstile widget is reset (tokens are single-use), so the button is disabled until a new token arrives.

#### Related environment variables

`EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_TO`, `TURNSTILE_SECRET_KEY` (server, runtime), `TURNSTILE_SITE_KEY` (build time, public), `TRUST_PROXY` (correct visitor IP for rate limit and Turnstile), `VITE_ENQUIRY_PREVIEW` (local testing only). See [section G](#g-environment-variables--configuration).

### E.3 Submission flow, step by step

```
Visitor clicks "Send enquiry" / "Send consultation request"
│
├─[C1] onSubmit: preventDefault. If not LIVE or already sending → stop.
├─[C2] validateInquiry(values). Invalid → show field errors, focus first invalid field, STOP (no request).
├─[C3] No Turnstile token → STOP (button is normally disabled in this state).
├─[C4] status = "sending"; POST /api/enquiry (JSON)
│        │  network error ─────────────────────────────► generic error message
│        ▼
│   SERVER (server/index.js)
│   [S0] Security headers set
│   [S1] express.json, limit 20kb ── too large ─► 413 too_large ── bad JSON ─► 400 invalid_json
│   [S2] rateLimit (5 / 15 min / IP) ── exceeded ─► 429 rate_limited
│   [S3] mailerConfigured() && TURNSTILE_SECRET_KEY ── missing ─► 503 unavailable
│   [S4] Honeypot `website` filled ─► 200 {ok:true}, nothing sent
│   [S5] verifyTurnstile(token, req.ip) → POST challenges.cloudflare.com/turnstile/v0/siteverify
│        ── not success / timeout / network error ─► 403 verification_failed
│   [S6] validateInquiry(body) ── invalid ─► 400 invalid + errors{}
│   [S7] sendEnquiry(): build text + HTML message; transporter.sendMail()
│        (SMTP EMAIL_HOST:EMAIL_PORT, STARTTLS required, auth EMAIL_USER)
│        ── throws ─► log "[enquiry] send failed: <code> <message>" ─► 500 {ok:false}
│   [S8] log "[enquiry] sent: <type>" ─► 200 {ok:true}
│        ▼
├─[C5] 200 + ok → success message, fields cleared
│      400 + errors → field messages; 403 → security-check message; 429 → too-many-attempts message
│      anything else → generic error message
└─[C6] finally: Turnstile widget reset → new token required for the next submit
```

The email is considered handed to the mail server when `transporter.sendMail()` resolves (step S7). Delivery beyond the SMTP server is not tracked.

### E.4 Endpoints without a form, forms without a backend

- **Backend endpoints not used by any form:** `GET /api/health` (used by the Railway health check in `railway.single.json`, not by the UI).
- **Forms that do not reach a backend:** none. The only form posts to an existing endpoint.
- **Prepared but unused:** the consent checkbox (`integrations.inquiry.consentText = null`). If enabled, the checkbox value is not sent and not checked by the server.

---

## F. Backend & API

### F.1 Technology and architecture

- Node.js (ESM) + Express 4, single process, entry `server/index.js`.
- One service serves both the prerendered site (`client/dist`) and the JSON API under `/api`.
- No database and no persistent storage. In-memory state only (rate-limit counters, cached SMTP transporter).
- Configuration from environment variables, optionally loaded from the project-root `.env` by `server/lib/env.js` using `process.loadEnvFile` (variables already set in the environment take precedence).
- Listens on `HOST` (default `0.0.0.0`) and `PORT` (default `3001`).

### F.2 Middleware, in execution order

| # | Middleware | Scope | File |
|---|---|---|---|
| 1 | `app.disable('x-powered-by')`, optional `trust proxy` (`TRUST_PROXY`) | App settings | `server/index.js` |
| 2 | Security headers (see [I.4](#i4-security-headers-and-content-security-policy)) | All requests | `server/index.js` |
| 3 | `express.json({ limit: '20kb' })` | `/api` | `server/index.js` |
| 4 | `rateLimit({ windowMs: 15 min, max: 5 })` | `POST /api/enquiry` only | `server/lib/rateLimit.js` |
| 5 | Route handlers `/health`, `/enquiry` | `/api` | `server/index.js` |
| 6 | JSON 404 `{ok:false, code:"not_found"}` | Other `/api/*` | `server/index.js` |
| 7 | API error handler: 413 `too_large`, 400 `invalid_json`, else next | `/api` | `server/index.js` |
| 8 | `routeRedirects` | All GET/HEAD | `server/lib/redirects.js` |
| 9 | `legacyRedirects` (if `REDIRECTS_ENABLED=true`) | All GET/HEAD | `server/lib/redirects.js` |
| 10 | `express.static` for `/assets` (immutable, 1y, no fallthrough) | If `client/dist` exists | `server/index.js` |
| 11 | `express.static` for `client/dist` (1h, no index, no redirect) | If `client/dist` exists | `server/index.js` |
| 12 | `GET *` clean-URL resolver → `index.html` or 404 page | If `client/dist` exists | `server/index.js` |

### F.3 Endpoints

| Method | Path | Purpose | Request | Responses |
|---|---|---|---|---|
| GET | `/api/health` | Health check | — | `200 { ok: true, enquiry: { mailer: <bool>, turnstile: <bool> } }` |
| POST | `/api/enquiry` | Enquiry email | JSON `{ type, name, email, phone?, subject?, message, website, turnstileToken }` | 200 `{ok:true}`; 400 `{ok:false,code:"invalid",errors}`; 400 `{ok:false,code:"invalid_json"}`; 403 `{ok:false,code:"verification_failed"}`; 413 `{ok:false,code:"too_large"}`; 429 `{ok:false,code:"rate_limited"}`; 500 `{ok:false}`; 503 `{ok:false,code:"unavailable"}` |
| any | `/api/*` (other) | — | — | 404 `{ok:false,code:"not_found"}` |
| GET/HEAD | `/lusterscan` | Retired route | — | 301 → `/lusterscan-ai` (+ query) |
| GET/HEAD | legacy WordPress paths | Old URLs (off by default) | — | 301 (see [B.3](#b3-routing-structure)) |
| GET | `/assets/*` | Hashed build assets | — | 200 with `Cache-Control` max-age 1 year, immutable; 404 if missing |
| GET | `/*` | Prerendered pages | — | 200 `client/dist/<path>/index.html` (`no-cache`) or 404 `client/dist/404.html` |

### F.4 Services and helpers

| Module | Exports | Role |
|---|---|---|
| `server/lib/config.js` | `config` | `port`, `host`, `trustProxy`, `redirects`, `enquiry.bodyLimit` (`20kb`), `enquiry.rateLimit` (15 min / 5), `email.*`, `turnstile.secret` |
| `server/lib/env.js` | side effect | Loads `../../.env` if present and `process.loadEnvFile` exists |
| `server/lib/mailer.js` | `mailerConfigured`, `verifyMailer`, `buildEnquiryMessage`, `sendEnquiry` | Email |
| `server/lib/turnstile.js` | `verifyTurnstile` | CAPTCHA verification |
| `server/lib/rateLimit.js` | `rateLimit` | Rate limiting |
| `server/lib/redirects.js` | `legacyRedirects`, `routeRedirects` | 301s |
| `shared/inquiry.js` | `validateInquiry`, `requiredValid`, `LIMITS`, `INQUIRY_TYPES` | Validation |

**Database / models:** none. **Notifications:** only the enquiry email. **External APIs called by the server:** Cloudflare Turnstile siteverify and the configured SMTP server.

---

## G. Environment Variables & Configuration

### G.1 Variables

Loaded from the project-root `.env` (server: `server/lib/env.js`; build: `client/vite.config.js` `loadEnv`) or from the host's environment, which takes precedence. `.env.example` lists the names.

| Variable | Used in | Purpose | Required | Default | Safe example | In public bundle |
|---|---|---|---|---|---|---|
| `EMAIL_HOST` | `server/lib/config.js` | SMTP host | Yes, for the form (else 503) | none | `smtp.example.com` | No |
| `EMAIL_PORT` | `config.js` | SMTP port | No | `587` | `587` | No |
| `EMAIL_SECURE` | `config.js` | `true` = implicit TLS (e.g. port 465) | No | `false` | `false` | No |
| `EMAIL_USER` | `config.js`, `mailer.js` | SMTP login; also the From address | Yes, for the form | none | `website@example.com` | No |
| `EMAIL_PASS` | `config.js` | SMTP password (secret) | Yes, for the form | none | `<smtp-password>` | No |
| `EMAIL_TO` | `config.js`, `mailer.js` | Recipient of enquiries | Yes, for the form | none | `info@example.com` | No |
| `TURNSTILE_SECRET_KEY` | `config.js`, `turnstile.js` | Turnstile server secret | Yes, for the form | none | `<turnstile-secret>` | No |
| `TURNSTILE_SITE_KEY` | `client/vite.config.js` | Turnstile public site key, compiled into the client as `import.meta.env.VITE_TURNSTILE_SITE_KEY` | Yes, **at build time**, for the form | `''` (widget not rendered, form cannot be sent) | `<turnstile-site-key>` | **Yes** (public by design) |
| `PORT` | `config.js`, `client/vite.config.js` (dev proxy target) | Listen port | No (Railway sets it) | `3001` | `3001` | No |
| `HOST` | `config.js` | Listen address | No | `0.0.0.0` | `0.0.0.0` | No |
| `TRUST_PROXY` | `config.js` | Express `trust proxy` (digits → number) so `req.ip` is the visitor's IP | Recommended behind a proxy | `false` | `1` | No |
| `REDIRECTS_ENABLED` | `config.js` | Enables legacy WordPress 301s | No | `false` | `true` | No |
| `VITE_ENQUIRY_PREVIEW` | `client/src/pages/Contact/InquiryForm.jsx` | Forces the form live for local testing | No (never in production) | unset | `true` | Yes (if set at build) |
| `import.meta.env.DEV` | `InquiryForm.jsx`, `Science.jsx` | Vite built-in; development-only console messages | n/a | n/a | n/a | n/a |

Notes:

- `REDIRECTS_ENABLED` is read by the code but is **not** listed in `.env.example` (it is mentioned in `README.md`).
- `client/vite.config.js` restricts `loadEnv` to the `TURNSTILE_SITE_KEY` prefix, so no secret from `.env` reaches the client bundle.
- `.env` loading uses `process.loadEnvFile`, available from Node 20.12 / 21.7. On older Node 20 releases the file is silently not loaded (environment variables still work).
- `NODE_ENV` is not referenced anywhere in the repository.

### G.2 Configuration files

| File | Controls |
|---|---|
| `package.json` | Workspaces, root scripts, Node engine |
| `client/package.json`, `server/package.json`, `shared/package.json` | Per-workspace dependencies and scripts; `shared` declares ESM |
| `client/vite.config.js` | Plugins (React, image sizes), site-key injection, build options (`cssCodeSplit: false`, `assetsInlineLimit: 0`, `vendor` chunk), dev `/api` proxy |
| `client/index.html` | HTML template, theme colour `#151412`, favicons, manifest |
| `client/public/site.webmanifest` | Name, icons (192/512), theme and background colours |
| `railway.single.json` | Railway build `npm run build`, start `npm start`, health check `/api/health` (timeout 120), restart on failure (max 10) |
| `.env.example` | Variable names |
| `.gitignore` | Excludes builds, `.env`, `server/.env`, design references, content originals |
| `client/src/data/config/features.js` | Feature flags and `site` (name, URL) |
| `client/src/data/config/integrations.js` | Enquiry endpoint, consent text, LusterScan app/video URLs |
| `client/src/data/config/featured.js` | Featured product slugs (empty) |
| `server/lib/config.js` | Server limits (body 20kb, rate 5/15 min) and env mapping |

### G.3 Feature flags (`client/src/data/config/features.js`)

| Flag | Value | Enables |
|---|---|---|
| `clinic` | `false` | `/clinic`, nav/footer entry, Home teaser |
| `featuredProducts` | `false` | Home featured products |
| `beforeAfter` | `false` | Home + Results galleries |
| `testimonials` | `false` | Home + Results testimonials |
| `experts` | `false` | About + Clinic experts |
| `certifications` | `false` | Device certification tab |
| `socialLinks` | `false` | Footer social links |
| `legalPages` | `false` | `/privacy`, `/terms`, footer links |
| `lusterscanIntegration` | `false` | "Start LusterScan AI" button |
| `lusterscanVideo` | `false` | Welcome video |
| `inquirySubmission` | **`true`** | Contact form submission |

---

## H. SEO & Performance

### H.1 Titles and descriptions

Built by `buildMeta()` (`client/src/utils/seo.js`): title `"<Page> | Lavish Luster"`, Home `"Lavish Luster | Where Science Meets Luxury"` (`brandFirst`). Verified against the existing `client/dist` build output.

| Page | `<title>` | Description source |
|---|---|---|
| `/` | Lavish Luster \| Where Science Meets Luxury | `master-brand.json` `statement` |
| `/about` | About \| Lavish Luster | `about.welcome.text` |
| `/products` | Products \| Lavish Luster | Facial + Flash category descriptions |
| `/products/:slug` | `<NAME> — <Subtitle> \| Lavish Luster` | subtitle + short description |
| `/lusterscan-ai` | LusterScan AI \| Lavish Luster | `lusterscanPage.what.text` |
| `/science` | The Science \| Lavish Luster | `sciencePage.hero.text` |
| `/results` | Results \| Lavish Luster | `resultsPage.hero.text` |
| `/contact` | Contact \| Lavish Luster | "<address>. <email>" |
| 404 | Page not found \| Lavish Luster | none; `noindex` |

Each prerendered page also has `<link rel="canonical">` (absolute, `https://lavishluster.com` + path).

### H.2 Open Graph and social cards

`renderHead()` writes `og:site_name`, `og:type` (`website`, or `product` on product pages), `og:title`, `og:description`, `og:url`, `og:image` (product pages only, absolute URL of the primary image), `twitter:card` (`summary_large_image` with an image, else `summary`) and `twitter:title`. Non-product pages have **no `og:image`**. On client navigation `Seo.jsx` updates the same tags.

### H.3 Sitemap and robots.txt

Generated by `client/scripts/prerender.mjs`:

- `sitemap.xml`: every prerendered path (`getPrerenderPaths()`) — 7 static pages + 27 product pages = **34 URLs**, each with `<lastmod>` set to the build date. Checked against `client/dist`: every URL has a matching `index.html`; `/clinic`, `/privacy`, `/terms`, `/lusterscan` are absent.
- `robots.txt`: `User-agent: *`, `Allow: /`, `Sitemap: https://lavishluster.com/sitemap.xml`.

### H.4 Structured data

| Page | Type | Fields | File |
|---|---|---|---|
| Home | `Organization` | name, url, email, description, `PostalAddress` (The Galleria, Al Maryah Island; Abu Dhabi; AE) | `client/src/pages/Home/Home.jsx` |
| Product pages | `Product` | name, description, category, brand, url, image (when present) | `client/src/pages/Product/Product.jsx` |

### H.5 Analytics and tracking

None. No analytics, tag manager, pixel or cookie banner exists in the source code.

### H.6 Performance techniques

| Technique | Where |
|---|---|
| Static prerendering of every page + hydration | `client/scripts/prerender.mjs`, `entry-client.jsx` |
| Framework split into a `vendor` chunk | `client/vite.config.js` `manualChunks` |
| Single CSS file (`cssCodeSplit: false`) | `client/vite.config.js` |
| Images always emitted as hashed files (`assetsInlineLimit: 0`) | `client/vite.config.js` |
| Immutable 1-year caching for `/assets`, 1-hour for other static files, `no-cache` for HTML | `server/index.js` |
| Font preload for the Latin Montserrat file | `prerender.mjs` |
| LCP image preload with `imagesrcset`/`imagesizes` for the Home hero figure | `prerender.mjs` (`heroPreload`) |
| Responsive `srcset` from `brand/variants/<name>-<width>.webp` | `utils/assets.js`, `BrandImage.jsx` |
| WebP for nearly all images | `client/src/assets/` |
| `loading="lazy"` and `decoding="async"` below the fold; `eager` + `fetchpriority="high"` for heroes | Components |
| Intrinsic image aspect ratios read at build time (no layout shift) | `client/scripts/image-sizes-plugin.mjs` |
| Turnstile script loaded on demand only on the Contact page | `components/ui/Turnstile.jsx` |
| Route-level code splitting | **Not implemented** — all pages are statically imported in `routes/index.jsx` |

---

## I. Security

### I.1 Input validation and sanitisation

- Shared validation (`shared/inquiry.js`) on client and server; server is authoritative.
- CR/LF stripped from values that reach email headers (subject, Reply-To); HTML part fully escaped (`mailer.js`).
- Referer included in the email only if it starts with `http(s)://`, CR/LF stripped, truncated to 500 characters.
- Turnstile token length capped at 2048.
- JSON body limited to 20kb.
- Static path resolver normalises the path, strips leading `../` and checks the result stays inside `client/dist`.

### I.2 API protection, rate limiting, CORS

- Rate limit: 5 enquiry requests per 15 minutes per IP, in memory (resets on restart; not shared across instances).
- CAPTCHA: Cloudflare Turnstile verified server-side.
- Honeypot field.
- **CORS:** no CORS middleware. The API is same-origin only; cross-origin JSON requests do not receive CORS headers.
- `form-action 'self'` and `connect-src 'self' https://challenges.cloudflare.com` in the CSP.

### I.3 Authentication and authorization

Not applicable: the site has no accounts, admin area or protected routes.

### I.4 Security headers and Content Security Policy

Set on every response by `server/index.js`:

| Header | Value |
|---|---|
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Frame-Options` | `SAMEORIGIN` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' https://challenges.cloudflare.com; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com; frame-src https://www.google.com https://maps.google.com https://challenges.cloudflare.com; base-uri 'self'; form-action 'self'; frame-ancestors 'self'` |
| `X-Powered-By` | removed |

`Strict-Transport-Security` (HSTS) is not set by the application.

### I.5 Secrets handling

- `.env` and `server/.env` are git-ignored. `git log --all -- .env server/.env` returns no commits: the file has never been committed.
- A local `.env` **exists in the project root** and holds real values for the SMTP credentials, recipient and Turnstile keys. Its values are not reproduced here.
- Only `TURNSTILE_SITE_KEY` (public by design) is compiled into the client.
- Logs never contain credentials or visitor data (`mailer.js`, `server/index.js`).

### I.6 Potential security and privacy concerns

| # | Concern | Detail |
|---|---|---|
| 1 | Rate limit without `TRUST_PROXY` | Behind a reverse proxy, if `TRUST_PROXY` is not set, `req.ip` is the proxy's IP: all visitors share one bucket of 5 requests per 15 minutes, and Turnstile receives the proxy IP |
| 2 | In-memory rate limit | Resets on restart; ineffective across several instances (documented in `rateLimit.js`) |
| 3 | `NODE_ENV` not set | Express's default error handler includes stack traces in error responses when `NODE_ENV` is not `production`. Setting `NODE_ENV=production` on the host is recommended |
| 4 | No HSTS | HTTPS enforcement depends on the hosting platform |
| 5 | `style-src 'unsafe-inline'` | Needed for inline `style` props; weakens CSP for styles |
| 6 | Unused CSP allowance | `frame-src` allows Google domains although no map is embedded |
| 7 | Privacy notice and consent | The form collects name, email, phone and message, but no Privacy Policy is published (`legalPages` off, `legal.privacy` null) and no consent checkbox is shown |
| 8 | Health endpoint disclosure | `/api/health` reveals whether SMTP and Turnstile are configured (booleans only) |
| 9 | Turnstile response checks | The server checks only `success`; `hostname` and `action` are not verified |
| 10 | Local secrets file | `.env` with live credentials exists in the working directory; it must never be staged |
| 11 | Honeypot success | A bot filling the honeypot receives 200; intended, but means silent drops are invisible in logs |

---

## J. Dependencies

### J.1 Runtime

| Package | Workspace | Used for in this project |
|---|---|---|
| `react`, `react-dom` | client | All UI; `react-dom/server` `renderToString` in `entry-server.jsx`; `hydrateRoot` in `entry-client.jsx` |
| `react-router-dom` | client | `BrowserRouter`, `StaticRouter`, `Routes`, `Link`, `NavLink`, `Navigate`, `useParams`, `useSearchParams`, `useLocation`, `Outlet` |
| `@fontsource-variable/montserrat` | client | Self-hosted Montserrat variable font, imported in `entry-client.jsx` |
| `express` | server | HTTP server, routing, JSON body parsing, static files |
| `nodemailer` | server | SMTP transport and message sending (`server/lib/mailer.js`) |

### J.2 Development and build

| Tool | Used for |
|---|---|
| `vite` | Dev server with HMR and `/api` proxy; client build; SSR build of `entry-server.jsx` |
| `@vitejs/plugin-react` | JSX transform, Fast Refresh |
| Custom Vite plugin `client/scripts/image-sizes-plugin.mjs` | Image dimensions at build time |
| Node scripts in `scripts/` | Extraction and content verification |

**Linters / formatters / tests:** none configured. No ESLint, Prettier, test runner or CI workflow files exist (an `eslint-disable-line` comment in `ProductTabs.jsx` is the only trace of a linter). The build-time scripts `verify-content.mjs` and `verify-website-content.mjs` act as content tests.

---

## K. Deployment & Hosting

### K.1 Commands

| Command | Runs |
|---|---|
| `npm install` | Installs both workspaces |
| `npm run dev` | `npm run dev -w client` → `vite` (frontend with HMR; `/api` proxied to port `PORT` or 3001) |
| `npm run dev:server` | `npm run dev -w server` → `node --watch index.js` |
| `npm run build` | `node scripts/extract-master.mjs --check` → `npm run build -w client` (`vite build` → `vite build --ssr src/entry-server.jsx --outDir dist-ssr` → `node scripts/prerender.mjs`, which deletes `dist-ssr`) → `node scripts/verify-content.mjs` → `node scripts/verify-website-content.mjs`. Any failing step fails the build |
| `npm run verify` | Extraction check + both verify scripts (expects an existing `client/dist`) |
| `npm run extract` | Regenerates the catalog JSON from `content-source/master.md` |
| `npm start` | `npm run start -w server` → `node index.js` (site + API) |
| `npm run preview -w client` | `vite preview` (static preview only, no API) |
| `node scripts/fetch-assets.mjs` | Downloads the images in `content-source/asset-manifest.json` (skips existing files) |

### K.2 Hosting platform

**Railway**, as configured in `railway.single.json` and described in `README.md` and `server/lib/config.js` ("Railway sets PORT"); git commit `c2b713c` "Single-service deploy: serve site + API from one Node service". `railway.single.json` is not read automatically by Railway (it reads `railway.json`/`railway.toml`); per `README.md` it must be set as the service's config file path. The live deployment itself, and the DNS for `lavishluster.com`, cannot be verified from the source code.

### K.3 Production requirements

- Node.js 20.12+ recommended (`engines` says `>=20`; `.env` file loading needs `process.loadEnvFile`).
- Build and run from the repository root (workspaces).
- `TURNSTILE_SITE_KEY` must be available **at build time**; changing it requires a rebuild.
- `EMAIL_*` and `TURNSTILE_SECRET_KEY` at runtime.
- `TRUST_PROXY=1` behind Railway or any reverse proxy.
- Turnstile site configured in Cloudflare for the production hostname.

### K.4 Deployment checklist

1. Set variables on the host: `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_TO`, `TURNSTILE_SECRET_KEY`, `TURNSTILE_SITE_KEY`, `TRUST_PROXY=1`; consider `NODE_ENV=production`; `REDIRECTS_ENABLED=true` only when approved.
2. Build command `npm run build`; start command `npm start`; health check `/api/health`.
3. After deploy, check `/api/health` returns `"mailer": true, "turnstile": true`.
4. Check the logs for `SMTP ready`.
5. Send a test enquiry from `/contact` and confirm receipt at `EMAIL_TO` with Reply-To set to the test address.
6. Check `/sitemap.xml`, `/robots.txt`, a product page, `/lusterscan` (301) and an unknown URL (404).

---

## L. Maintenance & Troubleshooting

### L.1 Common commands

See [K.1](#k1-commands). Typical local workflow: terminal 1 `npm run dev:server`, terminal 2 `npm run dev`, open the Vite URL; before deploying, `npm run build && npm start` and open `http://localhost:3001`.

### L.2 Where to make common changes

| Change | File |
|---|---|
| Home copy | `client/src/data/content/home.js` (must match `content-source/website-content.md` — the build checks) |
| About / LusterScan / Results / Science copy | `about.js`, `lusterscan.js`, `results.js`, `science.js` in `client/src/data/content/` |
| Products page hero | `client/src/data/content/products.js` |
| Product copy | `content-source/master.md`, then `npm run extract` (never edit the generated JSON) |
| Device technology / modes | `client/src/data/devices/specs.js` (exact Master substrings) |
| Contact email, address, map link, phone, hours, social URLs, copyright | `client/src/data/content/contact.js` |
| Form messages | `client/src/data/content/enquiry.js` |
| Enquiry recipient | `EMAIL_TO` environment variable |
| Form limits / rules | `shared/inquiry.js` (client and server together) |
| Rate limit / body limit | `server/lib/config.js` |
| Navigation items | `client/src/components/navigation/navItems.js` |
| Feature flags | `client/src/data/config/features.js` |
| Product images | `client/src/assets/products/<slug>/primary.webp` (+ `gallery-01.webp` …) or `assets/devices/<slug>/`; explicit overrides in `PRIMARY_FILES` in `client/src/utils/assets.js` |
| Brand images | `client/src/assets/brand/<name>.webp` (+ `variants/<name>-<width>.webp`) |
| Colours, type, spacing | `client/src/styles/tokens.css` |
| Global / section styles | `client/src/styles/*.css`, the CSS next to each page or section component |
| Site URL (canonical, sitemap) | `client/src/data/config/features.js` (`site.url`) **and** `client/scripts/prerender.mjs` (`SITE`) |
| Prices | Not applicable — the site has no prices |

### L.3 How to extend

- **New page:** create `client/src/pages/<Name>/<Name>.jsx` with `<Seo title description path />`; add `{ path, element }` to `routes` in `client/src/routes/index.jsx` (it is prerendered and added to the sitemap automatically); add a nav entry in `navItems.js` if needed (keep `NAV_SPLIT` in mind); add copy in `client/src/data/content/`. Note that `verify-content.mjs` checks that flagged pages are absent and the sitemap is complete.
- **New section:** add a component under `client/src/components/sections/` reading from a data file; for unapproved content wrap it in `<Feature flag=… data=…>` and add the flag to `features.js`.
- **New component:** put it in `components/ui/` (generic) or the relevant folder; use tokens from `tokens.css`.
- **New API endpoint:** add a handler to the `api` router in `server/index.js` before the `/api` 404 handler; put logic in `server/lib/`; if it accepts input from a form, put validation in `shared/` so the client can reuse it; extend the CSP if it calls new origins.

### L.4 Known limitations, inconsistencies, unused code and incomplete features

**README vs code (the code is followed in this document):**

| README says | Code does |
|---|---|
| Home hero figure is `brand/hero-noir-figure.webp` | `HomeHero.jsx` uses `brand/model.webp`; the old file is kept unused |
| Home Science lists "eight technologies numbered 01–08" | `home.js` lists seven (LED, NIR, LLLT, EMS, RF, Sonic, Slim) → 01–07. The Science page lists eight (adds Thermal) |
| Results page heads with a `split` `PageHero` using `results-couple` | `Results.jsx` uses `brand/results-hero.jpg` in a full-bleed stage |
| Header is transparent only over the Home hero | Transparent on `/`, `/about`, `/lusterscan-ai`, `/results` |
| "There is no smooth scrolling" | The About chapter index and tab bars scroll smoothly (except under reduced motion) |
| `luster-sculpt-and-lift` has no image yet | `utils/assets.js` `PRIMARY_FILES` gives it `luster-overnight-retinol-sculpt/primary.webp`, and Overnight Retinol Sculpt uses `LUSTER SCULPT & LIFT.webp` (deliberate swap per the code comment) |
| Home Signature "still uses the raw key ('Step 1,')" | `HomeSignature.jsx` shows `stepInfo.label` ("Nourish & Repair") |
| About.jsx header comment: Mission & Vision image `lavishluster-6` | Code uses `brand/gallery-6` |

**Inconsistencies in the UI:**

- Subject is optional in validation but its label is not marked "(optional)" (Phone is).
- "Request a Consultation" bands link to `/contact` without `?type=consultation`; only the product page preselects the consultation type.
- The 404 page's canonical URL is `https://lavishluster.com/404`, which is not a real page.
- `website-content.md` section 10 lists a "Galleria map"; only an outbound map link is implemented.

**Unused code and files:**

- `client/src/components/sections/LusterScanSteps.jsx` — not imported anywhere.
- `FeaturedProducts` in `PendingSections.jsx` — not rendered (Home uses `HomeFeatured`).
- `Icon` paths `magnifier`, `hand-heart`, `leaf`, `flask` — unused (only `arrow`).
- `PageHero` variants `grain` and `split` — unused.
- `client/src/data/content/site.js` — used only by `scripts/verify-content.mjs`.
- `client/src/data/verification/*` — development data, never imported by the site.
- Brand images not referenced by any code: `about-cutout`, `category-devices`, `category-facial`, `category-flash`, `closing-cutout`, `couple`, `grain-bg`, `hero-noir-figure`, `lavishluster-4`, `lavishluster-6`, `lkk`, `logo-script-watermark`, `vision`, `welcome`, `Whisk_296a8da7…dr`. Because `utils/assets.js` globs `src/assets/brand/*` eagerly, these files are still emitted into the build output.

**Incomplete / pending features** (all hidden behind flags or null data): clinic page, featured products, before/after, testimonials, experts, certifications (V-04), legal pages, consent wording, social links, phone and opening hours, LusterScan app link and video, Thermo-Sonic modes (V-02), Body Slim pairing (V-01), Centurion NIR row (V-03). The verification register is `client/src/data/verification/register.js`.

**Working-tree state at the time of writing:** `client/src/assets/brand/model.webp` is modified and `client/src/assets/brand/model1.webp` is untracked (not committed).

### L.5 Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Form shows the generic error immediately; `/api/health` shows `mailer:false` or `turnstile:false` | Missing `EMAIL_HOST`/`EMAIL_USER`/`EMAIL_PASS`/`EMAIL_TO` or `TURNSTILE_SECRET_KEY` → 503 | Set the variables and restart |
| Send button never enables; no Turnstile widget | `TURNSTILE_SITE_KEY` was not present at build time | Set it and **rebuild** (`npm run build`) |
| "The security check could not be completed" | Turnstile token invalid/expired, wrong secret, hostname not allowed in Cloudflare, or siteverify unreachable (8s timeout) | Check keys and the Turnstile site's hostnames; check server logs for "Turnstile verification unavailable" |
| Generic error; log shows `[enquiry] send failed` | SMTP rejected or unreachable | Check host/port/`EMAIL_SECURE`, credentials, and that the server supports STARTTLS (`requireTLS` is always on) |
| Log shows `SMTP error: …` at startup | Bad SMTP settings | Fix `EMAIL_*`; restart |
| "Too many attempts" for many different visitors | `TRUST_PROXY` not set behind a proxy | Set `TRUST_PROXY=1` |
| `client/dist not found — run npm run build` and pages 404 | Server started without a build | Run `npm run build` |
| Build fails in `extract-master.mjs --check` | Catalog JSON differs from `content-source/master.md` | Run `npm run extract` (do not hand-edit JSON) |
| Build fails in `verify-website-content.mjs` | A copy string no longer matches `website-content.md`, or a Section 16 term appears | Align the data file with the document |
| Build fails in `verify-content.mjs` | Non-verbatim product text, banned commerce terms, a flagged page present, or sitemap incomplete | Read the `✗` lines it prints |
| `.env` values ignored locally | Node older than 20.12 lacks `process.loadEnvFile` | Upgrade Node or export the variables in the shell |
| Product shows the silk placeholder | No `primary.*` file in `assets/products/<slug>/` or `assets/devices/<slug>/` | Add the image and rebuild |
| `/api` calls fail in `npm run dev` | Server not running, or on a different port | Run `npm run dev:server`; keep `PORT` the same for both |

---

## M. External Services & Integrations

| Service | Purpose | Integrated in | Configuration | Required for the site to function |
|---|---|---|---|---|
| Cloudflare Turnstile (client script `challenges.cloudflare.com/turnstile/v0/api.js`) | Bot protection widget | `client/src/components/ui/Turnstile.jsx`, `InquiryForm.jsx` | `TURNSTILE_SITE_KEY` (build time) | Only for the Contact form |
| Cloudflare Turnstile siteverify (`challenges.cloudflare.com/turnstile/v0/siteverify`) | Server-side token check | `server/lib/turnstile.js` | `TURNSTILE_SECRET_KEY` | Only for the Contact form |
| SMTP server (provider not identified) | Delivers enquiry emails | `server/lib/mailer.js` | `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_TO` | Only for the Contact form |
| Google Maps (`maps.app.goo.gl/…` link) | Location link | `client/src/data/content/contact.js`, Contact page, Footer, Clinic | `contact.mapsUrl` | No (outbound link) |
| Railway | Hosting (build, start, health check) | `railway.single.json` | Railway service settings | Hosting only |
| Previous WordPress site (`lavishluster.com/wp-content/uploads/…`) | Source of verified images | `scripts/fetch-assets.mjs`, `content-source/asset-manifest.json` | none | No (manual developer tool) |
| Fontsource (npm package) | Montserrat font files, bundled and self-hosted | `client/src/entry-client.jsx` | none | No external request at runtime |

No analytics, payments, CDNs, app stores or social integrations are active. Social URLs (`contact.social`) are all `null`.

---

## N. Implementation Status Summary

| Feature | Status |
|---|---|
| Home page (8 visible sections) | Implemented |
| About page | Implemented |
| Products catalog with category and step filters | Implemented |
| 27 product detail pages | Implemented |
| Product image gallery | Implemented (multiple images for 2 products) |
| Product tabs | Implemented |
| Related products | Implemented |
| LusterScan AI information page | Implemented |
| LusterScan AI app link / analysis | Not implemented |
| LusterScan welcome video | Not implemented (prepared) |
| The Science page | Implemented |
| Results page | Implemented |
| Contact page | Implemented |
| Contact form → email | Implemented (needs environment configuration) |
| Shared client/server validation | Implemented |
| Turnstile, honeypot, rate limit | Implemented |
| Confirmation email to visitor | Not implemented |
| Storage of enquiries | Not implemented |
| Consent checkbox | Not implemented (prepared) |
| Privacy Policy / Terms pages | Not implemented (prepared, content missing) |
| Clinic page | Not implemented (prepared) |
| Featured products, Before & After, Testimonials, Experts | Not implemented (prepared) |
| Device certifications | Not implemented (withheld, V-04) |
| Footer social links | Not implemented (prepared) |
| Phone and opening hours | Not implemented (data null) |
| Embedded map | Not implemented (link only) |
| Desktop and mobile navigation | Implemented |
| Preloader | Implemented |
| Scroll management | Implemented |
| Animations with reduced-motion support | Implemented |
| Accessibility features | Implemented (no formal audit identified) |
| SEO metadata, canonical, Open Graph | Implemented (`og:image` on product pages only) |
| Sitemap and robots.txt | Implemented |
| Structured data | Implemented (Organization, Product) |
| Analytics | Not implemented |
| Search | Not implemented |
| Authentication | Not implemented |
| E-commerce | Not implemented (excluded by design) |
| `/lusterscan` → `/lusterscan-ai` 301 | Implemented |
| Legacy WordPress 301 redirects | Partially implemented (off by default) |
| Security headers and CSP | Implemented (no HSTS) |
| Build-time content verification | Implemented |
| Automated tests, linting, CI | Not implemented |
| Route-level code splitting | Not implemented |
| Hosting configuration (Railway) | Implemented (opt-in config file) |
