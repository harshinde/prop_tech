# LayoutPitch — Technical Strategy & Production Architecture

**Last Updated:** December 30, 2026  
**Production URL:** `https://layoutpitch.com`  
**GCP Project:** `layoutpitch-prod` (`845794824952`, region `us-west1`, self-owned standard project)

---

## 1. Architecture Overview

LayoutPitch is built as a single cohesive, full-stack **Next.js 16 (App Router + TypeScript + Tailwind CSS)** application running on **Google Cloud Run**, backed by **Cloud Firestore Enterprise**, **Firebase Auth**, **Google Maps Platform**, and **PostHog**.

```mermaid
flowchart LR
  User["Buyer / CP / Developer Browser"] -->|HTTPS| CF["Cloudflare DNS (DNS-Only)"]
  CF --> CR["Google Cloud Run (layoutpitch • us-west1)"]
  CR -->|/__/auth/* proxy| FBA["Firebase Auth (layoutpitch-prod)"]
  CR -->|/ingest/* proxy| PH["PostHog US (Analytics & Replay)"]
  CR -->|Admin SDK| FS["Cloud Firestore Enterprise (layoutpitch-db)"]
  User -->|Restricted Web Key| GMP["Google Maps Platform"]
```

---

## 2. Core Stack & Key Engineering Decisions

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Web & SSR Framework** | Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS | Fast static prerendering for SEO corridors & legal pages alongside dynamic SSR for live pitches, dashboards, and Gate Pass verification. |
| **Compute & Hosting** | Google Cloud Run (`layoutpitch`, `nodejs22`, `us-west1`) | Zero server maintenance, automatic HTTPS TLS certificates on `layoutpitch.com` and `www.layoutpitch.com`, scales cleanly with traffic. |
| **Database** | Cloud Firestore Enterprise (`layoutpitch-db`) | Document model fits polymorphic real estate verticals (`plotted_estate`, `commercial_sco`, `industrial_park`) cleanly without rigid schema migrations; fail-closed `firestore.rules` (audited 5/5). |
| **Authentication** | Firebase Auth (Google Sign-In) + Next.js `/__/auth/*` proxy | Custom-domain `authDomain: 'layoutpitch.com'` proxied via `next.config.ts` rewrites so users see `"to continue to LayoutPitch"` (`layoutpitch.com`). |
| **Maps & Location** | Google Maps Platform (`@vis.gl/react-google-maps`) | Restricted Browser API Key (`maps-backend.googleapis.com`, HTTP referrer locked to `layoutpitch.com`, `www.layoutpitch.com`, `*.run.app`, `localhost`). |
| **Analytics & Replay** | PostHog (`posthog-js`) + `/ingest/*` reverse proxy | First-party ingestion avoids ad-blocker blindness; input-masked Session Replays preserve buyer PII; powers real-time `pricing_inquiry_submitted` alerts. |
| **DNS & Canonicalization** | Cloudflare Registrar (DNS-only) + Next.js 308 redirects | `layoutpitch.cloud.run/*` and `www.layoutpitch.com/*` permanently redirect (`308`) to canonical `https://layoutpitch.com/*`. |
| **Typography** | Runtime Google Fonts (`Source Serif 4`, `Inter`, `IBM Plex Mono`) | Loaded via `<link rel="stylesheet">` with `font-size-adjust: from-font` for fast, reliable builds and zero layout shift. |

---

## 3. Data Model (Firestore Collections in `layoutpitch-db`)

- **`projects`**: Core project metadata, `assetType`, `lifecycleStage`, `masterplanMode` (`architectural_cad` | `aerial_overlay`), `masterplanImageUrl` (URL or compressed client-uploaded image <= 750 KB), `visibilityMode`, `reraNumber`, `landmarks[]`, optional `industrialSpecs`, `ownerId`, and `isDemo`.
- **`units`**: Plot / SCO / warehouse bay inventory linked to `projectId`, including `polygonPoints` (`[x, y][]` on a 1000×1000 coordinate system), polymorphic `attributes`, live `status`, `priceInr`, and atomic telemetry counters (`viewsCount`, `inquiriesCount`, `costSheetCount`, `eoiCount`).
- **`channelPartners`**: Verified RERA partner profiles (`slug`, `name`, `agencyName`, `reraAgentId`, `phone`, `whatsappNumber`).
- **`leadLocks`**: Immutable 45-day first-touch attribution records with `gatePassCode` (`LP-*`), `lockHash` (SHA-256), `cpId`, `unitId`, `intentType`, `eoiStatus`, and `expiresAt`. Verified publicly (with masked PII) at `/verify/[code]`.
- **`telemetryEvents`**: Unit/project/channel interaction events powering Demand Heatmaps and channel attribution charts.
- **`b2bInquiries`**: Inbound pilot and walkthrough requests from `/pricing` (`POST` public Zod-validated, `GET` admin-only via verified Firebase ID token).
- **`studioProfiles`**: Per-user Studio persona (`developer` | `mandate_house` | `channel_partner`) keyed by Firebase `uid`.

---

## 4. Security & Access Control

- **Fail-Closed Firestore Rules (`firestore.rules`):** Default deny on all direct client reads/writes (`allow read, write: if false;`), with explicit authenticated owner-scoped rules where needed. All sensitive mutations and reads flow through Next.js API routes using Firebase Admin SDK + `verifyCaller()`.
- **Role-Based Route Protection:**
  - `GET /api/inquiries` → Admin only (`harshinde@gmail.com` with `email_verified === true`).
  - `PATCH /api/projects/[slug]`, `PATCH /api/units/[id]`, `PATCH /api/leads` → Verified project owner or admin.
  - `GET /verify/[code]` → Displays only masked buyer phone (`••••••1234`), visitor name, and attribution metadata—never raw email or phone.
- **No Secret Leakage:** Public keys (`NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_POSTHOG_KEY`) are strictly domain/write-restricted; server credentials remain exclusively in Google Cloud runtime IAM.

---

## 5. SEO & Performance Architecture

- **Static Prerendering (`○` / `●`):** `/corridors`, all `/corridors/[slug]` briefs (`generateStaticParams`), `/privacy`, `/terms`, `/robots.txt`, and `/sitemap.xml` are statically prerendered for instant (<200ms) Googlebot fetches.
- **Dynamic Open Graph Metadata:** `/pitch/[slug]/p/[cpSlug]` dynamically stamps `og:title` and `og:description` with the Channel Partner's agency name and RERA credentials for high-trust WhatsApp link previews.
- **Private Routes Excluded from Crawlers:** `/robots.txt` disallows `/api/`, `/dashboard/`, and `/verify/`; `/verify/[code]` also sets `robots: { index: false, follow: false }`.

---

## 6. Build & Deployment Runbook (`layoutpitch-prod`)

```bash
# 1. Ensure devDependencies are installed & build production bundle
npm install --no-audit --no-fund
npm run build

# 2. Prune devDependencies to keep Cloud Run upload compact
npm prune --omit=dev

# 3. Deploy to Cloud Run (layoutpitch-prod / us-west1)
CLOUDSDK_CORE_INTERACTIVE_UX_STYLE=OFF gcloud alpha run deploy layoutpitch \
  --project=layoutpitch-prod \
  --source . --no-build --base-image=nodejs22 --run-upload \
  --region=us-west1 --allow-unauthenticated \
  --set-env-vars="NODE_ENV=production" \
  --labels=managed-by=antigravity --quiet
```
