# SLN Infra

A Next.js website for SLN Infra’s villa communities in Bengaluru and Hyderabad, using TypeScript, React, Tailwind, local fonts and original developer imagery.

## Local setup

Node.js 22+ and npm:

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. For production:

```sh
npm run lint
npm run typecheck
npm run build
npm start
```

## Design system

The site is art-directed as an architect's drawing set, called "The Elevation".
Sheets, reference numbers (`01 /`, `02 /`), hairline rules and margin annotation
rails are the connective tissue; the visualisations are the drawings pinned to
them. Colour is sampled from the renders themselves rather than invented: warm
paper and stone from the facades, amber from the lit windows at dusk, deep clay
from the Sundaram Palms cladding, and near-black from the night aerial.

The homepage is a sequence of visual worlds rather than a stack of components —
dusk, paper, street, ink, night, clay, testimony, dusk — and no two consecutive
sections share a background, a layout or a way of moving. It closes on the
enquiry form itself rather than on a link to one, with the reviews immediately
before it.

- `src/app/globals.css`: tokens, type system, layout, every section.
- `src/lib/motion.ts`: the shared easing, duration, stagger and breakpoint
  constants every timeline pulls from. Change motion feel here, not per file.

## Motion

GSAP is the animation engine; Lenis drives the scroll and feeds ScrollTrigger.

- `src/components/motion/text.tsx`: `RevealText` (line, word, character, rise and
  clip reveals) and `ScrollWords` (scroll-linked word-by-word colour resolve).
- `src/components/motion/primitives.tsx`: `Reveal`, `ImageReveal`, `Parallax`,
  `Magnetic`, `Counter`.
- `src/components/motion/smooth-scroll.tsx`: Lenis, synchronised with GSAP's
  ticker and ScrollTrigger.
- `src/components/page-transition.tsx`: the shutter between routes.

Rules the code follows:

- Every scroll-driven timeline is built inside `gsap.matchMedia()` and cleaned up
  on unmount. Pins and horizontal panning are desktop-only; phones get native
  scrolling instead.
- A scrubbed tween never shares a target with an entrance tween — it renders its
  start values as soon as it is built and would freeze the entrance. Scrubbed
  timelines animate *containers* of animated elements.
- Anything already on screen at load does not animate in.
- `prefers-reduced-motion: reduce` disables Lenis, the pins and every
  scroll sequence; content renders in its finished state and nothing is lost.
- `.reveal-text` is only hidden inside `@media (scripting: enabled)`, so the
  served HTML is readable without JavaScript.
- **Anything ScrollTrigger pins sits inside a `PinHost`, never at the root of a
  component.** `pin` wraps its element in a `div.pin-spacer` and moves it
  inside; if that element is a component's outermost node it is also one React
  removes on unmount, and `removeChild` then throws `NotFoundError: The node to
  be removed is not a child of this node`, killing every client-side navigation
  away from the page. `src/components/motion/pin-host.tsx` is the one-line
  wrapper that keeps React's node and GSAP's node different; two tests enforce
  it, one structural and one that navigates.
- Anything that depends on scripting is switched in the cascade, never with a
  `<noscript>` element. With scripting enabled the parser reduces that element's
  contents to raw text while React still holds the elements it rendered, so
  unmounting a page that contains one breaks the next client-side navigation
  with a `removeChild` NotFoundError. Without JavaScript the enquiry form is
  hidden by `@media (scripting: none)` and a `.no-script` line gives the phone
  number and email address instead.

## WebGL

`src/components/webgl/night-scene.tsx` is the only WebGL on the site. It renders
the night aerial through a shader that makes the lit windows and street lamps
breathe, spills bloom into the planting and drifts fine night air — because the
subject of that photograph is light. It is one full-screen quad with one texture:
no geometry, no lights.

It is lazy-loaded (`next/dynamic`, `ssr: false`) only on widescreen,
pointer-capable devices that allow motion, and only once the section is within
400px of the viewport, so `three` never enters the initial bundle. The pass is
paused off screen and on hidden tabs, the pixel ratio is capped at 1.5, and every
resource is disposed on unmount. If it never loads, the still photograph beneath
it is the section.

## Content and source material

- `src/lib/content.ts`: project facts, company details and shared copy.
- `src/lib/testimonials.ts`: what the homepage testimonials resolve to, and the
  curated fallback list.
- `src/lib/google-reviews.ts`: the live feed from SLN's Google Business
  profile. Server-side only.
- `src/app/globals.css`: design tokens, layouts and motion.
- `public/images`: optimized original assets.
- `public/fonts`: local WOFF2 fonts and licenses.
- `docs/discovery.md`: research, factual inventory and unresolved source content.
- `docs/assets.json`: original URL for each retained image.
- `docs/validation.md`: browser coverage, measured Lighthouse scores and launch limitations.

Routes: `/`, `/projects`, `/projects/completed|ongoing|upcoming`, `/projects/[slug]`, `/about`, `/contact`, `/channel-partners`, `/blog`, `/blog/[slug]`, `/careers`, `/careers/[slug]`, `/privacy`, `/disclaimer`. Blog and careers render from `src/lib/blog.ts` and `src/lib/careers.ts`, which are empty until SLN supplies content. Legacy about/contact/project URLs redirect to the corresponding pages.

The requested `.in` domain contains only an under-construction page. The `.com` site named in the brief supplied the business content. New canonicals default to `.in`; configure the actual production domain before building.

## Enquiries

One form, `src/components/enquiry-form.tsx`, is used everywhere an enquiry is
made: the contact page, the channel-partner page, and — through
`src/components/enquiry-section.tsx` — the closing frame of the homepage and of
every project page. Only `source` differs, so a lead can be filed by where it
was raised. A project page arrives at the form with its own community selected
and the message written as a visit request.

Without credentials, the form validates input and prepares a real email draft to SLN Infra. It clearly states that the enquiry has **not** been sent and requires the visitor to open and send it from their email application. Phone and email links remain available.

How the form knows which of those two it is doing depends on the page. The
contact and channel-partner pages render per request and pass `deliveryEnabled`
after checking the environment. The homepage and project pages are prerendered,
where that check would be frozen at build time, so they omit the prop and the
form asks the route instead: `/api/enquiry` answers 503 when no receiver is
configured, which the form treats as the email-draft path.

To enable direct submission, set both server-only variables:

```dotenv
ENQUIRY_WEBHOOK_URL=https://your-service.example/enquiries
ENQUIRY_WEBHOOK_SECRET=your-secret
```

The receiver gets JSON using `Authorization: Bearer <secret>`:

```json
{
  "name": "Visitor name",
  "phone": "+91 …",
  "email": "visitor@example.com",
  "project": "nidhi-aura",
  "message": "Optional message",
  "consent": true,
  "website": "",
  "receivedAt": "ISO timestamp",
  "source": "sln-infra-website",
  "lead": {
    "id": "uuid",
    "formSource": "popup",
    "project": "nidhi-aura",
    "duplicate": false,
    "persisted": false
  }
}
```

The project may be empty. The email may also be empty: the popup form makes it optional, so the receiver must not require it. Channel-partner enquiries add `company`. The receiver must durably store the enquiry before returning 2xx. Failures preserve the form's input and display an error with direct contact options. The route logs no personal data, rejects redirects and times out after 8 seconds. Use HTTPS in production.

The route enforces same-origin requests, JSON content type, a 16 KiB size cap, field validation, project allowlisting, consent and a honeypot. Configure edge rate limiting for `/api/enquiry` and retention/access controls in the receiving service when enabling delivery. Reverse proxies must preserve the public host and scheme. Network failures can make delivery ambiguous; check the receiving service before retrying where necessary.

## Testimonials

The homepage reviews come from SLN's own Google Business profile. Set both, for
the build:

```dotenv
GOOGLE_PLACES_API_KEY=your-key   # Places API (New) enabled, key restricted
GOOGLE_PLACE_ID=ChIJ...          # SLN Infra's place
```

Neither has a `NEXT_PUBLIC_` prefix, so the key is never inlined into the
browser bundle; `src/lib/google-reviews.ts` is imported only by a server
component. Google returns at most five reviews; the section shows the three most
recent. The response is cached for a day — Google's Places policy permits up to
thirty — so the homepage stays prerendered and a new review appears within a
day of being written.

Nothing is edited on the way through. The reviewer's own words are used in
preference to Google's translation of them, the review is attributed by name,
and it links back to the review on Google so a visitor can check it. Reviews
without text, or without an author, are dropped rather than shown as anonymous
quotes. That is both the honest reading and what Google's policy requires.

Without the two variables — or if the API fails — the curated list in
`src/lib/testimonials.ts` is used instead; with that empty too, the section
renders nothing at all rather than an empty panel. To curate by hand, paste each
review into that array exactly as published, with `published: true`.

To find the place id, search for the business with the Places API, or use
Google's Place ID finder. Restrict the key to the Places API and to your
deployment's servers.

## Deployment

1. Deploy to a Node.js host that supports Next.js, or a compatible managed platform.
2. Set `NEXT_PUBLIC_SITE_URL` to the canonical HTTPS origin before building. Optionally set the enquiry webhook credentials, the Google reviews key and place id, `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_GTM_ID` and `LEAD_DUPLICATE_RULE` (see `docs/validation.md`). `NEXT_PUBLIC_*` values are inlined at build time.
3. Build with `npm ci` and `npm run build`; serve with `npm start`. `PORT` is supported. Use an HTTPS reverse proxy for self-managed hosting.
4. Verify domain ownership and TLS: the current `.in` site has a certificate mismatch. Review the content gaps and company legal copy described in discovery.
5. If direct delivery is enabled, perform an authorized test against the actual receiver. Automated checks use mocks and never send business enquiries.

This is a server deployment, not a static export: contact, enquiries and image optimization use Next.js. Informational and project pages are prerendered. The site includes canonicals, social metadata, sitemap, robots, organization schema and project breadcrumbs.

## Checks

```sh
npx playwright install chromium firefox webkit
# Minimal Linux machines also need Playwright's documented browser dependencies.
npm run build
npm test
```

Tests start production servers on ports 3100 and 3101. The second uses an invalid test-only webhook URL; browser tests intercept delivery and send nothing externally. They cover all 17 content routes at 1440, 1280, 1024, 768, 390 and 375 pixels, filtering, project intent, keyboard menus and gallery, enquiry states, server validation, delivery outcomes, SEO, assets, redirects and automated WCAG A/AA checks. Leave delivery credentials unset for the browser fallback tests. Server delivery tests mock the receiver.

Optional tests using installed Chrome or Edge:

```sh
CHROME_EXECUTABLE=/path/to/google-chrome npm test -- --project=chromium
EDGE_EXECUTABLE=/path/to/msedge npm test -- --project=edge
```

WebKit tests exercise Safari's engine but do not replace a real Safari/iOS device check. Automated accessibility checks supplement keyboard and visual review. No Lighthouse score is claimed without a recorded measurement.
