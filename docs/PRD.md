# LayoutPitch — Product Requirements Document (PRD)

**Product:** LayoutPitch (`https://layoutpitch.com`)  
**Category:** India-First Interactive Masterplan, Channel Partner (CP) Attribution & Demand Intelligence Platform  
**Status:** Production Live (`layoutpitch-prod`) • Early B2B Validation Phase  
**Last Updated:** December 30, 2026

---

## 1. Objective & Core Thesis

**Objective:** Enable Indian real estate developers, mandate houses, industrial leasing desks (IPCs), and Channel Partners to turn sanctioned CAD layouts, inventory sheets, and site visuals into a single live, WhatsApp-native interactive sales room—accelerating buyer shortlisting, eliminating broker attribution disputes, and surfacing real-time unit-level demand signals.

### Why Now (Structural Indian Market Tailwinds)
1. **WhatsApp & Channel Partner Distribution Reality:** 60–75% of primary real estate transactions in India flow through fragmented Channel Partners and WhatsApp forwarding. A platform that equips CPs with co-branded presentations and cryptographic 45-day first-touch attribution spreads organically across broker networks while giving developers unified demand visibility.
2. **DPIIT Industrial & Corridor Supply Wave:** As of December 2026, DPIIT’s GIS-enabled **India Industrial Land Bank (IILB)** maps **4,298 industrial parks** with **~88,000 hectares** open for allotment, **258 operational plug-and-play parks**, **100 additional parks** funded under **BHAVYA** (₹33,660 Cr), and **20 NICDP** nodes. Public GIS portals handle macro discovery; **LayoutPitch** is the private interactive sales room, CP/IPC attribution ledger, and unit-level demand intelligence layer that turns those layouts into closed deals across surrounding warehousing parks, commercial SCO strips, and plotted developments.
3. **Lifecycle-Spanning Speed:** Traditional visualization studios take weeks and require finished 3D renders. LayoutPitch launches day one from a sanctioned vector CAD layout and CSV inventory sheet, and evolves smoothly as groundwork photos and finished aerials arrive.

### Core Product Principles
- **Outcome-led, affirmative positioning:** Communicate tangible sales velocity, buyer trust, and partner alignment.
- **Technology stays invisible:** Never market underlying tooling (such as "AI") as the selling point—sell faster absorption, cleaner broker attribution, and real pricing intelligence.
- **Trust & provenance by default:** Every illustrative sample or render is transparently labeled; live client campaigns run on promoter-verified layouts, drone surveys, and official state RERA verification QRs.
- **Buyer-first clarity:** Calm institutional typography (`Source Serif 4` + `Inter` + `IBM Plex Mono`) with generous breathing room and zero SaaS chrome on co-branded buyer links.

---

## 2. Target Audience & Jobs-To-Be-Done (JTBD)

| Persona | Primary Verticals | Primary Job-To-Be-Done | Core Value Delivered |
| :--- | :--- | :--- | :--- |
| **Developers & Promoters** | Plotted Villa Estates, Commercial SCO Plazas, Industrial Parks | Present live availability and sanctioned layouts to domestic and NRI buyers on mobile; optimize PLC and phase releases using real unit demand. | Dedicated `layoutpitch.com/pitch/<slug>` URL, live inventory sync, unit demand heatmap, and RERA QR footer. |
| **Mandate Houses & IPCs** | Multi-project residential, commercial SCO, and Grade-A warehousing mandates | Standardize launch presentations across portfolios, coordinate hundreds of brokers cleanly, and deliver data-backed weekly promoter reports. | Portfolio campaign desk, bulk co-branded partner links, channel attribution, and printable Vendor Reports. |
| **Channel Partners & Brokers** | Regional brokerages, NRI investment advisors, industrial leasing consultants | Share high-trust interactive project links on WhatsApp under their own agency identity while protecting buyer attribution at the sales gallery. | Balanced `Project × Agency` co-branded header, CP-stamped WhatsApp link previews, 45-day SHA-256 first-touch lead lock, and scannable Site-Visit Gate Pass QR. |
| **Buyers, NRIs & Corporate Occupiers** *(End Users)* | Domestic HNIs, NRI investors, 3PL/manufacturing CXOs | Inspect exact unit dimensions, Vastu/orientation, surrounding Google Maps infrastructure, and utility specs in under 2 minutes on mobile. | Clickable masterplan polygons, instant EMI/yield/lease estimators, industrial utility spec tabs, and one-tap WhatsApp Cost Sheet sharing. |

---

## 3. Product Architecture & Live Capabilities

### 3.1 Public Acquisition & Trust Layer
- **Rotating 3-Persona B2B Homepage (`/`):** Speaks directly to Developers & Promoters, Mandate Houses & IPCs, and Channel Partners, showcasing three stage-diverse illustrative reference projects (**Early-Stage CAD** *Solara Grove*, **Mid-Stage SCO** *Apex 84*, **Late-Stage Industrial** *Vayu Logistics*).
- **India Growth Corridor Intelligence (`/corridors` & `/corridors/[slug]`):** Static-prerendered SEO briefs grounded in DPIIT/IILB data (Dholera SIR, Chakan MIDC, Devanahalli KIADB, Dwarka Expressway NCR) with interactive Google Maps corridors, utility benchmarks, 3-vertical development opportunities, and direct conversion paths into `/pricing` and `/studio`.
- **Consultative Pricing & Pilot Onboarding (`/pricing`):** Three clear engagement tracks (**Launch Pilot**, **Mandate Retainer**, **Enterprise & Industrial IPC**) plus a **Free for Channel Partners** strip and embedded Firestore-backed B2B inquiry form.

### 3.2 Interactive Pitch Player (`/pitch/[slug]` & `/pitch/[slug]/p/[cpSlug]`)
- **Masterplan Canvas:** Supports early-stage vector architectural CAD plans as well as uploaded promoter masterplans/aerial overlays with interactive clickable SVG unit polygons, status color-coding, and vertical-aware filters.
- **Vision Reveal Slider:** Interactive before/after comparison with transparent media provenance labels.
- **Google Maps Platform Location Corridor:** Interactive satellite/hybrid corridor map with drive-time infrastructure landmarks.
- **Plug-and-Play Industrial Utility & Fit-Out Spec Layer:** 4-tab industrial decision module (Utilities, Civil/FM2/Dock Specs, Fire/ESG/Approvals, Interactive Occupier Fit-Out & Monthly Rent Estimator) linked directly to matching warehouse bays.
- **Unit Detail Dialog & Financial Calculators:** Polymorphic specs + interactive EMI, SCO Rental Yield, or Industrial Lease estimators, lead-locked cost sheet unlock, and formatted **Share Cost Sheet on WhatsApp** button.
- **Balanced Co-Brand Experience (`/p/[cpSlug]`):**
  - Closed, distraction-free `Project × Agency` header (hiding platform/developer chrome for real buyers; displaying a **Co-Branded Buyer Preview Exit Bar** on demo showcases).
  - Above-the-fold **Presented Exclusively By** Advisor Card with agency monogram, RERA Verified ID, and direct WhatsApp CTA.
  - Dynamically stamped Open Graph metadata (`og:title` / `og:description`) so WhatsApp link previews display the Channel Partner's agency name.
- **Site-Visit Gate Pass Check-In (`/verify/[code]`):** Scannable QR verification card for sales gallery check-in displaying masked visitor contact, attributed Channel Partner & RERA ID, 45-day lock window, and SHA-256 lock hash.

### 3.3 Persona-Adaptive Pitch Studio (`/studio`)
- **Role Onboarding & Switcher:** Adapts workspace tools based on saved persona (**Developer / Promoter**, **Mandate House / IPC**, or **Channel Partner / Broker**), with one-click role switching and consistent live breadcrumbs.
- **Unified 3-Step Launch Wizard (Developers & Mandates):**
  1. *Project Details* (direct form entry + optional brochure text auto-fill)
  2. *Masterplan Image & Unit Inventory* (client-side compressed PNG/JPG/WebP upload + CSV unit rows)
  3. *Review & Publish* → immediate jump into tracing clickable polygons on the uploaded plan.
- **Scoped Masterplan & Polygon Mapper:** Upload or replace a project's sanctioned masterplan image and trace unit boundaries directly on the live canvas.
- **Dedicated Channel Partner Desk:** Zero CAD/polygon clutter—pick or register a RERA partner profile and copy/share co-branded WhatsApp pitch links for every active launch.
- **Admin B2B Inquiries Inbox:** Restricted strictly to admin (`harshinde@gmail.com`) with one-tap WhatsApp reply links.

### 3.4 Campaign Intelligence Dashboard (`/dashboard/[slug]`)
- Real-time unit-level demand heatmap overlaid on the masterplan.
- Automated pricing & release signals (highlighting peak-demand units for PLC optimization vs. slow movers).
- Instant live inventory status sync (`Available` / `On Hold` / `Sold` / `Upcoming`) and visibility mode toggles (`Full Transparent`, `Status + Gated Pricing`, `Curated Scarcity`).
- Channel attribution breakdown, immutable CP lead-lock ledger (authenticated owner/admin only), and printable Vendor Report.

---

## 4. Current Roadmap (Post-Foundation Validation)

| Priority | Milestone | Goal |
| :--- | :--- | :--- |
| **Now (Validation)** | Configure PostHog real-time alert destination on `pricing_inquiry_submitted` & `lead_lock_submitted` | Respond to every inbound developer/mandate inquiry within minutes. |
| **Now (Outbound)** | Publish 1–3 real promoter layouts via `/studio` as outbound demos | Validate conversion pull and willingness-to-pay with live Indian developers & mandate heads. |
| **Next (SEO Compounding)** | Expand `/corridors` from 4 to 10+ DPIIT/NICDP & growth corridors (Jewar/YEIDA, NAINA, Oragadam, Sanand, Shamshabad) | Capture high-intent organic search traffic from developers, IPCs, and industrial occupiers. |
| **Next (CP Depth)** | Agency logo upload + 1-line personal broker note + printable single-page PDF Cost Sheet | Increase Channel Partner pride, link-sharing frequency, and NRI decision confidence. |
| **Later (Scale)** | Live Meta WhatsApp Cloud API utility templates, two-way CRM webhooks (Sell.Do / LeadSquared / Zoho), and self-serve billing | Scale after initial pilot cohorts confirm pricing tiers and retention. |
