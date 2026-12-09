# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two buyer groups, weighted equally:
- End-users in Bengaluru and Hyderabad, typically families and IT professionals, buying a villa (around ₹2.5 Cr and up) as their own home and a long-term asset.
- NRIs and investors deciding remotely, who must trust the developer without visiting often.

Both arrive comparing developers. They want proof of build quality, delivery record and honesty before they enquire or book a site visit.

## Product Purpose
The marketing site for SLN Infra, a villa developer in Bengaluru and Hyderabad (since 2018). It presents its communities, earns trust, and turns visitors into enquiries and site visits through the enquiry form, phone and WhatsApp. Success means a qualified enquiry.

## Positioning
SLN sells its villas as ultra-luxury, and shows it in materials a buyer can see and touch: imported Italian marble, an African teakwood main door with a Godrej digital lock, Kohler fittings, wooden bedroom floors and 3-track UPVC windows. These come with a delivery record across completed communities, full transparency on pricing, specifications and timelines, and independent recognition.

## Operating Context
Buyers compare brochures, RERA numbers, floor plans, EMI estimates and site visits. NRIs mostly rely on the website, calls and WhatsApp. The decision is slow and high-stakes, often made by the whole family.

## Capabilities and Constraints
- Next.js 16 (App Router), Tailwind v4 with a large global stylesheet, GSAP + ScrollTrigger + Lenis for motion, plus a WebGL night scene. Admin area for leads and SEO.
- Project lifecycle: ongoing (SLN Nidhi Palms, SLN Nidhi Aura), completed (SLN Sundaram Palms, SLN Vogue, SLN Palazzo), upcoming (villas at Soukya Road, Whitefield; no official name yet). No project is sold out.
- The specifications apply to every SLN community.

## Brand Commitments
- Keep the current SLN Infra logo and wordmark files unchanged.
- Everything else visual is open; a redesign is under way (December 2026).

## Evidence on Hand
- Specification photos from finished villas, lightly enhanced: `public/images/about/` (kitchen with Italian marble floor, main door, bathroom, bedroom wooden floor, UPVC window). Originals in `design-source/about-photos/`.
- Brochure specification pages (structure, flooring, doors, windows, toilets, kitchen, electrical, power backup, water supply, sanitation): `design-source/about-photos/brochure-spec-*.png`.
- Times Business Awards 2026 (The Times of India, with Optimal Media Solutions, a division of Times Internet): Certificate of Excellence, "Excellence in Emerging Premium Villa Developer". The certificate's small print says it is for personal use only and not for publication; on 2026-12-08 the owner chose to show it on the About page anyway (`public/images/about/certificate.webp`).
- Times of India print feature, "SLN Infra: Building more than homes, building communities", with a quote from Managing Director Sridhar Goud: `design-source/about-photos/toi-feature.png`. No online link or date. Do not copy its line calling Nidhi Palms and Nidhi Aura completed.
- Project renders, plans and RERA certificates under `public/`.
- Customer reviews from SLN's Google profile in `src/lib/testimonials.ts`.
- Do not invent statistics, prices, customer counts or awards.

## Product Principles
1. Show the material, not the adjective: every luxury claim points to something photographed or specified.
2. Proof before persuasion: delivery record, RERA numbers, the award and the press carry the argument.
3. Transparent by default: prices, specs and timelines are stated plainly.
4. Serve the remote buyer as well as the local one: everything needed to decide should be on the page.

## Accessibility & Inclusion
WCAG AA contrast, keyboard access, reduced-motion fallbacks for every scroll effect (axe checks run in the Playwright suite).
