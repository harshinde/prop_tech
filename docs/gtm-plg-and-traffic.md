# LayoutPitch — Go-To-Market, Traffic & PLG Strategy

**Last Updated:** December 30, 2026  
**Primary Domain:** `https://layoutpitch.com`

---

## 1. Traffic Strategy: Who We Want to Attract

LayoutPitch intentionally avoids broad consumer real-estate portal traffic (casual home-browsers). Every acquisition channel targets **high-intent B2B decision-makers and transaction influencers**:

1. **Tier 1 — Developers & Promoters (Plotted, SCO, Industrial):** Founders, VPs of Sales, and Marketing Heads preparing a new phase launch or managing active inventory across high-growth Indian corridors.
2. **Tier 2 — Mandate Houses & IPC Leasing Desks:** Managing Partners and Leasing Directors at regional mandate firms and national/global IPCs (industrial, warehousing, commercial strata) who pitch multiple launches to domestic, NRI, and corporate buyers.
3. **Tier 3 — Channel Partners & High-Velocity Brokers:** Active RERA-registered brokers selling plotted estates and commercial SCOs over WhatsApp who want to look more credible to HNI/NRI clients while protecting their commissions.

---

## 2. Core Acquisition & Traffic Channels

### Channel A — Programmatic Corridor Intelligence SEO (`/corridors/*`)
- **The Wedge:** Grounded in the DPIIT **India Industrial Land Bank (IILB)** supply wave (4,298 mapped parks, 88,000 ha open, 258 plug-and-play parks, 100 BHAVYA parks, 20 NICDP nodes).
- **Search Intent Captured:** Developers, IPC consultants, and industrial occupiers researching corridor connectivity, plug-and-play utility readiness, and micro-market development formats (e.g., *"Dholera SIR plug and play industrial plots"*, *"Chakan MIDC Phase II Grade-A warehousing"*, *"Devanahalli KIADB plotted corridor"*, *"Dwarka Expressway Sector 84 commercial SCO"*).
- **Conversion Bridge:** Every corridor brief pairs Google Maps drive-time pins and utility scorecards with two direct B2B CTAs:
  - **High-intent:** `Request a [Corridor] Pilot Demo` → `/pricing?corridor=<slug>#inquire`
  - **Self-serve:** `Build Your [Corridor] Pitch` → `/studio?vertical=<vertical>&corridor=<slug>`
- **Expansion Plan:** Scale from 4 live corridors to 10–15 high-velocity corridors (Jewar/YEIDA, NAINA/Navi Mumbai Airport, Oragadam/Sriperumbudur, Sanand GIDC, Shamshabad/Hyderabad, Tumakuru/Vasanthanarasapura, Aurangabad AURIC).

### Channel B — "Trojan-Horse" Outbound Demo Motion (Founder-Led)
- **Playbook:** Identify active plotted, SCO, or industrial launches currently promoted via heavy PDF brochures on LinkedIn, Meta Ads, or WhatsApp.
- **Execution:** Upload their public sanctioned layout + sample unit sheet into `/studio` in under 15 minutes to mint a live `layoutpitch.com/pitch/<project>` preview.
- **Outreach:** Send the live mobile link directly to the developer's Sales Head or Mandate Partner on WhatsApp/LinkedIn (*"Took your Phase 1 layout and turned it into a live clickable WhatsApp pitch with CP lead-locking—take a 30-second look on your phone"*).
- **Why it works:** Eliminates abstract SaaS pitching—the prospect experiences their *own* project live before ever hopping on a call.

### Channel C — LinkedIn & Founder Content Distribution
- Share concise corridor teardowns, before/after masterplan walkthroughs, and insights on WhatsApp buyer behavior, NRI remote closings, and CP attribution hygiene—always linking back to a live `/corridors/[slug]` brief or interactive showcase.

---

## 3. Product-Led Growth (PLG) Motions

LayoutPitch embeds **three natural viral loops** directly into normal day-to-day sales activity:

### Loop 1 — The Channel Partner Co-Branded WhatsApp Loop (Primary Viral Engine)
1. A developer launches on LayoutPitch and invites 20–100 Channel Partners.
2. Each CP mints a free co-branded link (`/pitch/<slug>/p/<cpSlug>`) with their agency name stamped in the WhatsApp preview (`og:title`), header (`Project × Agency`), and Advisor Card.
3. Because CPs look sharper and get 45-day first-touch attribution protection + Gate Pass QRs, they **actively share LayoutPitch links** across WhatsApp groups and HNI buyers.
4. Other developers and competing CPs receive those links in WhatsApp, see the interactive experience, and request LayoutPitch for their own launches (`Nominate a Project You Sell` on `/pricing`).

### Loop 2 — The Sales Gallery Gate Pass QR Loop
1. A buyer unlocks a cost sheet or books a site visit on a co-branded pitch and receives a scannable **Site-Visit Gate Pass QR** (`/verify/[code]`).
2. When the buyer arrives at the developer's sales gallery, the reception/CRM desk scans the QR and sees an instant, tamper-evident attribution record (`Buyer`, `Attributed CP Agency + RERA ID`, `45-Day Window`, `SHA-256 Hash`).
3. Sales leadership sees zero walk-in commission disputes in action—driving expansion from a single-phase pilot to a multi-project mandate retainer.

### Loop 3 — Self-Serve Studio & Corridor Template Loop
1. A prospect discovers a DPIIT Corridor Brief or sample showcase (`Early CAD` / `Mid SCO` / `Late Industrial`).
2. Clicking into `/studio` adapts to their chosen persona (**Developer**, **Mandate House**, or **Channel Partner**) and lets them test the 3-step launch wizard or partner link generator immediately without waiting for a sales call.

---

## 4. Analytics, Funnels & Conversion Measurement (PostHog)

All traffic and PLG motions are instrumented via **PostHog** (routed through first-party `/ingest/*` reverse proxy on `layoutpitch.com` with privacy-masked Session Replays).

### Primary Conversion Funnels Tracked
1. **Organic Corridor → Inquiry Funnel:**
   `$pageview (/corridors/*)` → `corridor_brief_viewed` → `$pageview (/pricing)` → `pricing_inquiry_submitted`
2. **Showcase → Lead-Lock Funnel:**
   `pitch_open` → `unit_click` → `lead_lock_submitted` (cost sheet / site visit / EOI) → `whatsapp_share`
3. **Self-Serve Studio Activation Funnel:**
   `$pageview (/studio)` → `studio_persona_selected` → `studio_project_published`

### Real-Time Operational Alerts
- Instant notifications triggered in PostHog Data Pipelines on **`pricing_inquiry_submitted`** (and optionally **`lead_lock_submitted`**) so inbound developer/mandate requests receive same-day WhatsApp or call follow-up.
- Session Replays reviewed weekly to eliminate navigation friction, form drop-offs, and mobile masterplan usability issues.
