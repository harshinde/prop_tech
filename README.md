# LayoutPitch (`prop_tech`)

**Live Preview:** https://layoutpitch.cloud.run

An India-first **Interactive Masterplan, Channel Partner (CP)-Safe Lead-Lock & Demand Intelligence Platform** built on a unified polymorphic architecture spanning three high-growth real estate verticals and lifecycle stages:

1. **Early Stage — Plotted Villa Development:** *Solara Grove* (Devanahalli, North Bengaluru • Vector Architectural CAD Plan + Illustrative Aerial toggle)
2. **Mid Stage — Commercial SCO & High-Street Plaza:** *Apex 84 High-Street* (Sector 84, Gurugram • Groundwork Launch & Elevation Reveal)
3. **Late Stage — Grade-A Warehousing & Industrial Park:** *Vayu Industrial & Logistics Park* (Chakan MIDC, Pune • Ready-to-Occupy Facility & Dock Allocation)

*(Note: The three reference showcases are clearly labeled as illustrative samples; real developer campaigns publish isolated from Studio on promoter-verified layouts and drone assets.)*

## Core Capabilities
- **Rotating 3-Persona B2B Platform Showcase (`/`):** Audience-first positioning for Developers & Promoters, Mandate Houses & IPCs, and Channel Partners, routing customer campaigns cleanly into `/studio`.
- **Interactive Pitch Player (`/pitch/[slug]`):** Vector CAD Site Plan & illustrative aerial toggle, before/after Vision Reveal slider, clickable SVG unit polygons, vertical-aware filters & calculators (Vastu/EMI, SCO rental yield, industrial lease), live status/gated-pricing visibility modes, and RERA verification QR footer.
- **Channel Partner (CP) Co-Branding & Lead-Lock Ledger (`/pitch/[slug]/p/[cpSlug]`):** 10-second partner link minting with co-branded sticky WhatsApp bar, SHA-256 45-day First-Touch Lead Lock, and scannable Site-Visit Gate Pass QR code (`LP-*`).
- **Google Maps Platform Location Corridor (`@vis.gl/react-google-maps`):** Interactive Satellite/Hybrid map with `AdvancedMarker`, `Pin`, and `InfoWindow` corridor landmarks.
- **Demand Heatmap & Campaign Dashboard (`/dashboard/[slug]`):** Real-time unit-level demand heatmap overlaid on the masterplan, automated PLC/pricing signals, 1-click live inventory & visibility syncing, channel attribution, and printable Vendor Report.
- **LayoutPitch Studio (`/studio`):** Brochure & CSV ingestion into live published pitches + interactive Masterplan Polygon Mapper.

## Stack
- **Frontend & SSR:** Next.js 16 (App Router, TypeScript, Tailwind CSS)
- **Database & Auth:** Cloud Firestore Enterprise (`firestore.rules` audited) + Firebase Auth (Google Sign-In)
- **Maps:** Google Maps Platform (`@vis.gl/react-google-maps`)
- **Hosting:** Google Cloud Run (`server.js` custom production server)

## Local Development

```bash
npm install
cp .env.example .env.local
# Add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local
npm run dev
```

## Docs
- [India Market Analysis](docs/market-analysis.md)
- [Product Requirements Document & Strategy](docs/PRD.md)
