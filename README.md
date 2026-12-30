# LayoutPitch (`prop_tech`)

**Live Production Site:** https://layoutpitch.com

An India-first **Interactive Masterplan, Channel Partner (CP) Attribution & Demand Intelligence Platform** built on a unified polymorphic architecture spanning three high-growth real estate verticals and lifecycle stages:

1. **Early Stage — Plotted Villa Development:** *Solara Grove* (Devanahalli, North Bengaluru • Vector Architectural CAD Plan + Illustrative Aerial toggle)
2. **Mid Stage — Commercial SCO & High-Street Plaza:** *Apex 84 High-Street* (Sector 84, Gurugram • Groundwork Launch & Elevation Reveal)
3. **Late Stage — Grade-A Warehousing & Industrial Park:** *Vayu Industrial & Logistics Park* (Chakan MIDC, Pune • Ready-to-Occupy Facility, Dock Allocation & 4-Tab Plug-and-Play Utility Spec Layer)

*(The three reference showcases are transparently labeled as illustrative samples; client campaigns publish isolated from Studio on promoter-verified layouts and drone assets.)*

## Core Capabilities
- **Rotating 3-Persona B2B Platform Showcase (`/`):** Affirmative, outcome-led positioning for Developers & Promoters, Mandate Houses & IPCs, and Channel Partners.
- **India Growth Corridor Intelligence (`/corridors`, `/corridors/[slug]`):** Static-prerendered DPIIT / IILB corridor briefs (Dholera SIR, Chakan MIDC, Devanahalli KIADB, Dwarka Expressway NCR) with interactive Google Maps corridors and conversion paths into `/pricing` and `/studio`.
- **Interactive Pitch Player (`/pitch/[slug]`):** Clickable SVG unit polygons, CAD/aerial masterplan canvas, Vision Reveal slider, vertical-aware filters & financial estimators (EMI, SCO yield, industrial lease), formatted WhatsApp Cost Sheet sharing, and verified RERA QR footer.
- **Balanced Co-Brand CP Links & Gate Pass Verification (`/pitch/[slug]/p/[cpSlug]`, `/verify/[code]`):** Closed `Project × Agency` header, above-the-fold Advisor Card, CP-stamped WhatsApp link previews (`og:title`), SHA-256 45-day first-touch lead lock, and scannable sales-gallery Site-Visit Gate Pass QR codes (`LP-*`).
- **Persona-Adaptive Pitch Studio (`/studio`):** Role-tailored workspaces (**Developer / Promoter**, **Mandate House / IPC**, **Channel Partner / Broker**), unified 3-step Project Launch Wizard, real masterplan image upload + Polygon Mapper, Partner Desk, and admin-only B2B Inquiries inbox.
- **Demand Heatmap & Campaign Dashboard (`/dashboard/[slug]`):** Real-time unit demand heatmap, automated PLC pricing signals, live inventory & visibility syncing, channel attribution, and printable Vendor Report.
- **Consultative Pricing & Pilot Onboarding (`/pricing`):** Three B2B engagement tracks + Free Channel Partner distribution + Firestore-backed inquiry capture.

## Tech Stack
- **Framework:** Next.js 16 (App Router, Turbopack, TypeScript, Tailwind CSS)
- **Hosting & Auth:** Google Cloud Run (`layoutpitch-prod` / `us-west1`), Firebase Auth with `/__/auth/*` custom-domain proxy, 308 canonical redirects (`www` & `layoutpitch.cloud.run` → `https://layoutpitch.com`)
- **Database:** Cloud Firestore Enterprise (`layoutpitch-db`, fail-closed `firestore.rules`)
- **Maps & Analytics:** Google Maps Platform (`@vis.gl/react-google-maps`) + PostHog (`posthog-js` via first-party `/ingest/*` proxy)

## Local Development

```bash
npm install
cp .env.example .env.local
# Populate NEXT_PUBLIC_GOOGLE_MAPS_API_KEY and NEXT_PUBLIC_POSTHOG_KEY in .env.local
npm run dev
```

## Documentation (`docs/`)
- **[Documentation Index](docs/README.md)**
- **[Product Requirements Document (PRD)](docs/PRD.md)**
- **[Product, Brand & Technical Decisions Log](docs/decisions-log.md)**
- **[GTM, Traffic & PLG Strategy](docs/gtm-plg-and-traffic.md)**
- **[Monetization Groundwork](docs/monetization.md)**
- **[Technical Strategy & Production Architecture](docs/tech-architecture.md)**
- **[India Market Analysis & DPIIT IILB Research](docs/market-analysis.md)**
