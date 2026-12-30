# LayoutPitch — Product, Brand & Technical Decisions Log

A chronological record of key strategic, design, monetization, and engineering decisions made while building **LayoutPitch** (`https://layoutpitch.com`), along with their rationale and revisit triggers.

---

| ID | Date | Area | Decision | Status |
| :--- | :--- | :--- | :--- | :--- |
| **DEC-001** | 2026-12-27 | Product Architecture | Polymorphic 3-vertical platform (Plotted, Commercial SCO, Grade-A Industrial) from day one | Active |
| **DEC-002** | 2026-12-27 | Location UX | Embed Google Maps Platform (`@vis.gl/react-google-maps`) as a core corridor layer | Active |
| **DEC-003** | 2026-12-27 | Brand & Domain | Brand as **LayoutPitch** (`layoutpitch.com`) with 3×3 Living Grid mark | Active |
| **DEC-004** | 2026-12-27 | Trust & Provenance | Clearly label all sample showcases; showcase Early CAD → Mid Launch → Late Ready stages | Active |
| **DEC-005** | 2026-12-28 | GTM & SEO Wedge | Fold DPIIT India Industrial Land Bank (IILB) thesis into programmatic `/corridors` SEO briefs | Active |
| **DEC-006** | 2026-12-29 | Monetization | Ship consultative `/pricing` with zero premature rupee anchor ranges; keep CPs free | Active |
| **DEC-007** | 2026-12-29 | Design & Typography | Adopt `Source Serif 4` (H1/H2 only) + `Inter` + `IBM Plex Mono` with relaxed breathing room | Active |
| **DEC-008** | 2026-12-29 | Brand Voice | Strictly affirmative, outcome-led copy; zero antithesis framing and zero user-facing "AI" claims | Active |
| **DEC-009** | 2026-12-30 | Infrastructure & Auth | Migrate to self-owned GCP project `layoutpitch-prod` with `/__/auth/*` proxy & 308 domain canonicalization | Active |
| **DEC-010** | 2026-12-30 | Studio UX | Redesign `/studio` into a Persona-Adaptive workspace (Developer / Mandate / CP) with 3-step launch wizard | Active |
| **DEC-011** | 2026-12-30 | Co-Brand UX | Ship Option 1 Balanced Co-Brand (`Project × Agency` header, Advisor Card, WhatsApp OG stamping, Preview Exit Bar) | Active |
| **DEC-012** | 2026-12-30 | Analytics & Alerts | Adopt PostHog via first-party `/ingest/*` reverse proxy with masked Session Replay & B2B funnel events | Active |

---

## Detailed Decision Records

### DEC-001 — Unified Polymorphic Architecture Across 3 Verticals
- **Context:** Building for only one asset class risks rework when expanding into adjacent high-ticket Indian real estate segments.
- **Decision:** Model one unified schema (`Project` + `Unit` with polymorphic `attributes` and `assetType`) supporting **Plotted Villa Estates**, **Commercial SCO Plazas**, and **Grade-A Warehousing / Industrial Parks**, with three matching reference showcases (*Solara Grove*, *Apex 84*, *Vayu Logistics*).
- **Consequence:** Adding new verticals or corridor templates requires configuration and optional spec modules (like `IndustrialUtilitySpecLayer`) rather than rewriting core routing or telemetry.

### DEC-002 — Google Maps Platform as a First-Class Location Layer
- **Context:** Real estate buyers and corporate occupiers evaluate plots and parks heavily on expressway, airport, metro, and logistics proximity.
- **Decision:** Integrate `@vis.gl/react-google-maps` with Satellite/Hybrid views, `AdvancedMarker`, and interactive drive-time landmark cards across both `/pitch/[slug]` and `/corridors/[slug]`.
- **Consequence:** Strengthens buyer and NRI decision confidence without leaving the pitch link.

### DEC-003 — Brand Name: LayoutPitch (`layoutpitch.com`)
- **Context:** Needed an India-relevant, SEO-friendly, globally legible `.com` domain for real estate masterplans and presentations.
- **Decision:** Selected **LayoutPitch**, registered `layoutpitch.com` via Cloudflare Registrar (DNS-only grey cloud for Cloud Run TLS compatibility), and designed the inline SVG **3×3 Living Grid** mark (charcoal parcel grid + emerald active corner lot).
- **Consequence:** Crisp, memorable brand URL (`layoutpitch.com/pitch/<project>`) that works equally well for plotted estates, SCO plazas, and industrial parks.

### DEC-004 — Media Provenance & Stage-Diverse Showcases
- **Context:** Unlabeled AI-looking renders erode buyer and developer trust in high-ticket real estate.
- **Decision:** Explicitly tag all three homepage showcases as illustrative samples, show a genuine progression from **Early Stage (Vector CAD Plan)** → **Mid Stage (Groundwork)** → **Late Stage (Ready Facility)**, and route customer campaigns cleanly into `/studio` so real launches run on promoter-verified layouts and drone surveys.

### DEC-005 — DPIIT Industrial Land Bank (IILB) SEO & Corridor Briefs
- **Context:** DPIIT's Dec 2026 milestone (4,298 mapped parks, 88,000 ha open, 258 plug-and-play parks, 100 BHAVYA parks, 20 NICDP nodes) validates industrial/corridor supply velocity and creates high-intent B2B search demand.
- **Decision:** Build static-prerendered `/corridors` and `/corridors/[slug]` intelligence briefs (starting with Dholera SIR, Chakan MIDC, Devanahalli KIADB, Dwarka Expressway NCR) plus a 4-tab Plug-and-Play Industrial Utility & Fit-Out Spec Layer on industrial pitches.
- **Consequence:** Turns macro corridor research into an evergreen organic lead-generation funnel into `/pricing` and `/studio`.

### DEC-006 — Consultative `/pricing` Without Premature Price Anchors
- **Context:** Locking public rupee pricing tiers and entitlement gates before validating value proposition with early Indian developers risks under-pricing enterprise/IPC deals or creating friction.
- **Decision:** Ship a consultative `/pricing` page with three clear engagement tracks (**Launch Pilot**, **Mandate Retainer**, **Enterprise & Industrial IPC**) plus a **Free for Channel Partners** strip, zero public rupee ranges, and an embedded Firestore-backed B2B inquiry form (`b2bInquiries`) managed in Studio's admin inbox.
- **Revisit Trigger:** Once 5–10 pilot conversations reveal consistent willingness-to-pay and packaging patterns.

### DEC-007 — Institutional Editorial Typography & Relaxed Breathing Room
- **Context:** High-contrast condensed display serifs (`Instrument Serif`) + tracked uppercase monospace eyebrows made the site feel cramped and reminiscent of generic AI-generated templates.
- **Decision:** Evaluated three live font pairings side-by-side and adopted **Option B: `Source Serif 4`** (reserved strictly for `H1`/`H2`) + **`Inter`** (cards, navigation, body, sentence-case `.tp-eyebrow` labels) + **`IBM Plex Mono`** (`tabular-nums` for prices, RERA IDs, and metrics), with `1.65–1.7` body line-height and increased section/card spacing.

### DEC-008 — Affirmative Brand Voice & Zero User-Facing "AI" Copy
- **Context:** "AI" is an underlying implementation detail, not a real estate buyer's or developer's business outcome; antithesis copy ("stop sending PDFs", "no more X") focuses on negatives rather than audience value.
- **Decision:** Enforce strictly affirmative, outcome-led copy across the entire site and remove all user-facing "AI" references.

### DEC-009 — Self-Owned GCP Project (`layoutpitch-prod`) & Branded Login
- **Context:** The initial managed project (`micro-env-q4flp`) restricted OAuth Config Editor IAM permissions, causing Google Sign-In to display `micro-env-q4flp.firebaseapp.com` and blocking custom OAuth branding.
- **Decision:** Provisioned a self-owned GCP project **`layoutpitch-prod`** (`Project Owner` access), migrated Cloud Run (`layoutpitch`), Firestore Enterprise (`layoutpitch-db`), Firebase Auth, and restricted Maps API key; added Next.js `/__/auth/*` reverse-proxy rewrites + `authDomain: 'layoutpitch.com'`; added `/privacy` and `/terms`; and added 308 permanent redirects from `layoutpitch.cloud.run` and `www.layoutpitch.com` to `https://layoutpitch.com`.
- **Consequence:** Full infrastructure ownership, branded `"to continue to LayoutPitch"` Google Sign-In, and clean canonical SEO.

### DEC-010 — Persona-Adaptive Pitch Studio & Consistent Breadcrumbs
- **Context:** Exposing prepopulated demo projects, disconnected brochure/polygon tabs, and admin inquiries in one flat Studio view confused users about where to start—especially Channel Partners who never need a Polygon Mapper.
- **Decision:** Rebuild `/studio` with role onboarding (**Developer / Promoter**, **Mandate House / IPC**, **Channel Partner / Broker** saved to `studioProfiles/{uid}`), a unified 3-step Project Launch Wizard (optional brochure auto-fill + masterplan upload + CSV units), a scoped Polygon Mapper, a dedicated Channel Partner Desk, admin-only B2B Inquiries, and consistent `Breadcrumbs` across Studio, Pitch, Dashboard, and Pricing.

### DEC-011 — Balanced Co-Brand CP Experience (Option 1)
- **Context:** Thin system banners saying *"45-Day First-Touch Attribution Protected"* and exposed developer navigation (`← Hub`, `Demand Dashboard`) undermined Channel Partner pride and risked leaking HNI buyers off a broker's link.
- **Decision:** Ship **Option 1 (Balanced Co-Brand)** on `/pitch/[slug]/p/[cpSlug]`: closed `Project × Agency` header, above-the-fold **Presented Exclusively By** Advisor Card (agency monogram + RERA Verified ID + direct WhatsApp), CP-stamped WhatsApp OG previews & Cost Sheets, and a **Co-Branded Buyer Preview Exit Bar** on demo showcases (`isDemo: true`) so evaluators never hit a navigation dead end.
- **Parked for Later:** Option 2 elements (custom CP agency logo upload + 1-line personal broker note) remain queued to cherry-pick once CP adoption scales.

### DEC-012 — PostHog Analytics, Session Replay & Alerts
- **Context:** Needed visibility into corridor traffic, session journeys, and instant alerts when prospects submit `/pricing` inquiries.
- **Decision:** Integrate `posthog-js` routed through a first-party `/ingest/*` Next.js reverse proxy (ad-blocker resilient), enable input-masked Session Replays, identify signed-in Studio users, and instrument core B2B funnel events (`corridor_brief_viewed`, `pitch_open`, `unit_click`, `lead_lock_submitted`, `whatsapp_share`, `pricing_inquiry_submitted`, `studio_persona_selected`, `studio_project_published`).
