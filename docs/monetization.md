# LayoutPitch — Monetization Groundwork & Pricing Strategy

**Status:** Consultative Discovery Phase (Live at `https://layoutpitch.com/pricing`)  
**Last Updated:** December 30, 2026

---

## 1. Core Commercial Philosophy

During early market validation, **LayoutPitch intentionally avoids publishing rigid rupee price tiers or "Starting from" anchor ranges**.

### Why Consultative Pricing First
1. **Prevent premature price capping:** Ticket sizes differ dramatically across a boutique 40-plot Goa/Devanahalli layout, a 6-project Gurugram mandate house, and an institutional Grade-A industrial park leased by global IPCs.
2. **Focus on value proof first:** Our primary near-term goal is attracting qualified B2B traffic, converting prospects into `/pricing` demo inquiries, building live previews of their actual layouts, and observing willingness-to-pay directly during pilot scoping.
3. **Zero friction on Channel Partner distribution:** Channel Partners and brokers are **free on participating launches**—protecting our primary viral WhatsApp distribution engine.

---

## 2. Live Consultative Engagement Tracks (`/pricing`)

| Track | Target Buyer | Commercial Motion | Core Scope Included |
| :--- | :--- | :--- | :--- |
| **Launch Pilot** *(Single Project / Phase)* | Plotted Estate, Commercial SCO & Boutique Industrial Developers | Low-friction single-phase pilot to prove faster pre-sales & CP adoption before multi-project rollout. | Dedicated live URL, CAD & aerial masterplan, live availability sync, Vastu/dimension filters, instant cost sheets, co-branded CP links (45-day lock + Gate Pass QRs), Google Maps corridor pins, RERA QR footer, hands-on onboarding. |
| **Mandate Retainer** *(Multi-Project Portfolio)* | Mandate Houses & Sole-Selling Agencies | Recurring multi-project partnership standardizing launches and promoter reporting across active mandates. | Multi-project rollout, unlimited co-branded partner links & Gate Pass QRs, unit-level demand heatmaps & PLC pricing signals, promoter-ready weekly demand & attribution reports, dedicated launch onboarding. |
| **Enterprise & Industrial IPC** *(Institutional & White-Label)* | Institutional Developers, Warehousing Funds & IPC Leasing Desks | Annual enterprise contract tailored for Grade-A industrial parks, multi-phase townships, and corporate leasing desks. | Custom domain & white-label brand presentation, plug-and-play industrial utility/civil/fit-out spec layers, two-way CRM & WhatsApp Business API integration architecture, drone progress overlays, custom yield/lease calculators, enterprise SLA. |
| **Channel Partner Network** *(Free Distribution)* | RERA-Registered Brokers & Regional Agencies | Free access across active participating launches + *"Nominate a Project You Sell"* inbound developer referrals. | Co-branded `Project × Agency` pitch links, CP-stamped WhatsApp link previews, 45-day first-touch lead locks, and scannable Site-Visit Gate Pass QRs at zero cost. |

---

## 3. Future Monetization Dimensions to Validate in Pilot Calls

As early pilot inquiries convert through `b2bInquiries` (and PostHog `pricing_inquiry_submitted`), we will test which value metric aligns best with Indian real estate budgets:

1. **Setup / Onboarding Fee + Active Launch Subscription:** One-time layout digitization & polygon setup fee (covers hands-on launch weekend onboarding) + monthly/quarterly active campaign retainer while inventory is selling.
2. **Portfolio / Mandate Tiering:** Flat monthly retainer per mandate house covering $N$ active launches with predictable budgeting.
3. **Enterprise Add-Ons (High-Margin Expansion):**
   - Custom white-label domain (`pitch.<developer>.com`)
   - Two-way CRM sync (Sell.Do, LeadSquared, Zoho, Salesforce)
   - Live Meta WhatsApp Business API utility template dispatch
   - Scheduled drone survey progress overlays & multi-phase release analytics

---

## 4. Inquiry Capture & Qualification Flow
- Every CTA across `/`, `/corridors/*`, and `/pricing` routes into the embedded `/pricing#inquire` form, automatically capturing `track`, `role`, `corridorSlug`, and `sourcePath`.
- Submissions persist to Firestore (`b2bInquiries`), fire `pricing_inquiry_submitted` to PostHog for real-time alerting, and appear in Studio's admin-only **B2B Inquiries** inbox with one-tap WhatsApp follow-up links.
