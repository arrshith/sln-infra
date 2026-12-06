# Validation

## Fixed: header links answered a hover with motion only — 18 September 2026

**Reported as a question**: hovering "Our projects", "Our story", "Journal" or
"Contact" produced movement but no visual change. It was both — an intentional
effect that did not finish the job.

**What it was.** `.nav-link` holds the label twice, and hover translates the pair
up by 100% so the second, identical copy replaces the first. The effect is
deliberate and is the house style. But the end state is pixel-identical to the
start state, so a visitor who lands on a link and holds still sees a header in
the state it was already in — no affordance, and nothing marking which of four
links the pointer is on.

Worse for anyone on `prefers-reduced-motion: reduce`. The reduced-motion block
collapses every transition to 0.001ms, so for those visitors the roll does not
read at all and the hover was **completely silent**. Every other interactive
element on the site already had a persistent hover state: `.text-link` draws a
hairline, `.nav-cta` fills amber, `.button` fills from the bottom. The four
header links were the only exception.

**Fix.** The roll stays; a hairline is drawn under the hovered link, using the
same rule `.text-link` uses, in `currentColor` so it works over the dark heroes
and the pale condensed header alike. It persists for as long as the pointer
does, and because it is a state rather than a movement it survives reduced
motion. The current page stays marked by colour alone, so "where I am" and
"what I am about to click" never look the same.

**Verified.** Captured at 1440 over the dark hero: no rules at rest, a rule
under the hovered link. Computed identically with `reducedMotion` set to both
`no-preference` and `reduce`. A test asserts the rule is undrawn at rest and
drawn on hover, and it runs in the suite's default reduced-motion mode on
purpose — the mode in which the old hover said nothing. **Confirmed to fail with
the rule removed and the roll left in place.**

## Fixed: button labels vanished on hover — 18 September 2026

**Symptom.** Hovering the enquiry form's submit button left the amber fill and
the arrow but no words.

**Root cause.** The hover fill is `.button::before`, absolutely positioned. A
positioned box paints above non-positioned in-flow content, so only children
lifted to `z-index: 1` survived it — and `.button > span` and `.button .arrow`
were the only rules doing that. A label written straight into the button as a
bare text node cannot be lifted at all: an anonymous inline box has no
`z-index`. Two buttons had unwrapped labels, the enquiry form's submit and the
error page's "Try again"; every other button on the site wraps its label in a
`<span>`, which is why only those two broke.

**Fix.** Both halves. The two labels are wrapped, matching the idiom used
everywhere else. And `.button::before` moved from `z-index: 0` to `-1`, so the
fill paints behind the button's content rather than in front of it —
`isolation: isolate` on `.button` keeps that inside the button. The bug is now
impossible whatever the markup, rather than avoided by everyone remembering the
span.

**Verified.** Screenshots of the submit button at rest and hovered on the
production build: the label is painted in both. A test asserts that no `.button`
carries a bare text-node label and that every hover fill has a negative
z-index, across three pages, and refuses to pass on a page with no buttons on
it. **Confirmed to fail with both halves of the bug reintroduced.**

## Fixed: every client-side navigation off the homepage — 18 September 2026

**Symptom.** From the homepage, routing to any other page threw
`NotFoundError: Failed to execute 'removeChild' on 'Node': The node to be
removed is not a child of this node`, with `section` on the stack. A direct load
or reload of the target page was fine.

**Root cause.** ScrollTrigger's `pin` does not merely position an element: it
wraps it in a `div.pin-spacer` and moves it inside. Measured on the homepage
before the fix, `<main>`'s children were:

    DIV.pin-spacer      <- section.hero, re-parented
    SECTION.manifesto
    DIV.pin-spacer      <- section.street, re-parented
    SECTION.index-section
    ...

React had mounted `section.hero` and `section.street` as direct children of
`<main>`, so they are among the topmost host nodes it removes when the homepage
unmounts. By then their parent was a pin-spacer, and `main.removeChild(section)`
threw. Effect cleanup does not rescue it: React removes the topmost host nodes
of a deleted subtree in the same commit, so the unwrap can arrive too late.

This is why it was invisible for so long. The pins are built inside
`gsap.matchMedia()` under `(min-width: 1024px)` and
`(prefers-reduced-motion: no-preference)`; the whole Playwright suite runs with
reduced motion, and narrow viewports never pin at all.

**Fix.** `src/components/motion/pin-host.tsx` — a plain `div.pin-host` between
`<main>` and anything pinned, applied in `Hero` and `Streetscape`. React only
ever removes that div, which ScrollTrigger never touches, and the pin-spacer
lives inside it. Layout-neutral: a block box in a block container, with both
sections keeping their own heights. Measured after: two pin-spacers still
created, none a child of `<main>`.

**Verified.** Five client-side navigations in a real browser from a scrolled
homepage with both pins engaged, no errors. Two tests added, both running at
1440px with `reducedMotion: "no-preference"` because the bug does not exist
under any other conditions: one asserts no `.pin-spacer` is a direct child of
`<main>` (and that pins exist at all, so it cannot pass by doing nothing), one
navigates to four pages and asserts no page errors. **Both were confirmed to
fail with the fix temporarily removed**, the second reporting the reported error
verbatim.

## Testimonials: why the section is invisible, and saying so — 18 September 2026

**The confusion.** "Where exactly are the google reviews? I don't see them."
Measured: `voices` appears **zero times** in the built homepage. The section is
not hidden or broken — it has no reviews, so it removes itself, which is correct
for a visitor and indistinguishable from "never built" for whoever is working on
the site.

**Fix.** `NothingToShowYet` renders a plain notice in development saying the
section is built, has nothing to show, and naming the two ways to give it
something. `process.env.NODE_ENV` is resolved when the server component renders,
so it cannot reach production — confirmed: `voices-empty` appears zero times in
the production build, and the notice is present on the dev server.

**On the testimonials already on slninfra.com.** Checked while looking for a
source of real reviews. There are ten, and they should not be copied here:
**five of them misspell the company's own name as "SNL Infra"**, and none carries
a date, a photo, a star rating or a link to any external review site. Uniformly
positive, generically named, and misspelling the brand they are praising — that
is filler written by whoever built that site, not customer feedback. Importing
it would be the same fabrication this file has refused throughout, laundered
through a previous website.

**Still the only two routes to real reviews:** the Places API credentials, or
SLN pasting reviews they have verified into `src/lib/testimonials.ts`.

## Testimonials: saying what the quotes are — 18 September 2026

**The question.** Whether to curate by hand instead of wiring the Places API,
and specifically whether to show only the five-star reviews. The curated path
already exists and is a reasonable choice for a site this size. The filtering is
the part that needed a decision.

**Decision.** The aggregate rating badge stays, and the section now states what
the quotes are: "A selection of what people have written on our Google profile,
published unedited. The rating is from all of them."

Removing the badge was the other option and it is the wrong one. Three glowing
quotes beside "4.8 / 5 · All 132 reviews" invite the reader to take the three as
representative of the hundred — but the fix for that is not to delete the
rating. The rating is the only figure in the section drawn from every review and
the only one a visitor can verify; hiding it to make a selection less
conspicuous would remove the honest half and keep the selective half. Stating
the relationship is true whichever way SLN curates, and it costs nothing:
"a selection, read them all on Google" reads as confident rather than defensive.

The second clause appears only when a profile is configured, so the copy is
never claiming a rating that is not on the page.

**What keeps a curated set honest**, all of which the section already does:
text unedited, every review attributed by name and linked back to the original,
and the real aggregate shown rather than one computed from the chosen few.

**Also fixed.** The attribution link's arrow is the shared `Arrow` at 22px,
roughly three times the cap height of the label beside it, so "Google review ↗"
broke onto a second line and read as an empty extra row in every card. Sized to
the label and held on one line.

**Verified.** Rendered with marked placeholder content at 1600 and 390: the lede
sits under the title the way every other section's does, the score badge moves
below the heading on a phone, the attribution holds one line, and no page
overflows. Placeholder content removed afterwards — `testimonials.ts` is empty
and no placeholder text remains in `src`.

## Google reviews, live — 18 September 2026

### What changed

The homepage testimonials now read SLN's Google Business profile rather than
waiting for someone to paste reviews into the repository.

- `src/lib/google-reviews.ts` calls Places API (New) with a field mask of
  `rating,userRatingCount,googleMapsUri,reviews`, and maps each review onto the
  existing `Testimonial` shape. The key travels in the `X-Goog-Api-Key` header,
  never in the URL where proxies would log it, and has no `NEXT_PUBLIC_` prefix,
  so it cannot be inlined into a client bundle. The module is imported by one
  server component and nothing else.
- `resolveTestimonials()` prefers live reviews, falls back to the curated array
  when the feed is unconfigured or fails, and reports which it used. With
  neither, the section renders nothing — an empty panel on the homepage would be
  worse than its absence.
- The response is cached for a day. Google's Places policy permits thirty; a day
  keeps a new review appearing promptly. `/` stays prerendered — confirmed in the
  build output after the change.

### What is deliberately not done

No editing, shortening, reordering by sentiment, or dropping the reviews that
read least well. The reviewer's own words are preferred over Google's
translation of them, the review is attributed by name and linked back to Google,
and reviews missing either text or an author are dropped rather than shown
unattributed — an unattributed testimonial is indistinguishable from one the
company wrote for itself. Ordering is newest first and nothing else.

### Verified

- Six tests against a stubbed Places API — no key needed and no request ever
  made to Google. They cover: the field mapping; that the key is in the header
  and absent from the URL; that the reviewer's original text wins over the
  translation; that reviews without text or without an author are dropped; that
  403, 429, 500 and a thrown network error each resolve to null rather than
  failing a build; that a place with no reviews still yields its rating; and
  that the resolver prefers live, falls back, and reports its source.
- Build, typecheck and lint pass; `/` remains prerendered.

### Still required from SLN

| Needed | Blocks |
| --- | --- |
| `GOOGLE_PLACES_API_KEY` (Places API (New), restricted) | The live feed |
| `GOOGLE_PLACE_ID` for the business | The live feed |

Until both are set the section is silent. Pasting reviews into
`src/lib/testimonials.ts` is the alternative and needs no credentials.

**Superseded, 6 December 2026:** SLN chose to hardcode reviews instead. The
Places API feed (`src/lib/google-reviews.ts`), its environment variables and
its tests were removed; `src/lib/testimonials.ts` is now the only source.

## Inline enquiry and testimonials — 18 September 2026

### What changed

- **The enquiry form is now on the homepage and on every project page.**
  `src/components/enquiry-section.tsx` is the closing frame both pages end on:
  the dusk photograph the CTA used, with the form set on a sheet over it and
  the phone number, email address and office beside it. It is the same
  `EnquiryForm` the contact and channel-partner pages use — only `source`
  changes, so a lead is filed by where it was raised. A project page preselects
  its own community and prefills the message as a visit request; a sold-out one
  does neither and asks a different question. The hero call to action on a
  project page now moves to `#enquire` instead of leaving for `/contact`.
- **`deliveryEnabled` is now optional on `EnquiryForm`.** The contact and
  channel-partner pages are `force-dynamic` and read the webhook configuration
  per request, so they still pass it. The homepage and project pages are
  prerendered, where that check would be frozen at build time and could stay
  wrong for the life of the deployment; they omit it and the form asks the
  route instead. `/api/enquiry` answers 503 when no receiver is configured, and
  the form treats that as the email-draft path rather than as a failure. Both
  pages stay static — confirmed in the build output.
- **A `lead_submit` event with `outcome: "draft"` now fires.** The email-draft
  path recorded nothing before, which meant that with no receiver configured —
  the current state — no form on the site reported a conversion at all.
- **Testimonials.** `src/lib/testimonials.ts` models a Google review and the
  business's overall rating; `src/components/home/testimonials.tsx` sets them as
  testimony on warm paper between the clay section and the form. Both the list
  and the rating are empty, so the section renders nothing at all and the
  homepage is unchanged until SLN supplies reviews. Nothing was written to fill
  it: a testimonial that the company wrote for itself is not a testimonial.

### Fixed: the clay plate cropped the villa and lost its arch

**Symptom.** In `05 / What we build in` the picture read as a slab of stone
cladding and one window rather than a house, and the plate was a plain
rectangle.

**Root cause — two faults on one element.**

1. *The frame's proportions were invented.* `.clay-plate .parallax` was
   `aspect-ratio: 4 / 5`, a portrait window; `sundaram-palms.webp` is
   2400 x 1623 landscape. Measured at 1920: `cover` rendered the source at
   1282px wide inside a 693px frame, so **46% of the villa was discarded** from
   the middle, and `Parallax`'s own `scale(1.18)` magnified what was left. This
   is exactly the Phase 1 elevation fault repeated on another plate.
2. *The arch was scaled out of its own aperture.* The radius sat on
   `.plate-arch`, which is the figure `Parallax` scales by 1.18 so the pan has
   somewhere to travel. Measured: the figure rendered 818 x 1023 inside a
   693 x 867 clipping box, spilling 62px past each side and 78px past the top —
   taking the curve with it. The doorway was never visible at rest.

**Fix.** The ratio comes from the file (`aspect-ratio: 2400 / 1623`), so `cover`
has nothing left to crop; the radius moved to `.clay-plate .parallax`, the box
that actually clips and never moves; and the plate is centred in its column,
because a plate shaped by a landscape picture is shorter than the three
principles beside it.

**Verified.** Measured at 1920, 1280 and 390: frame ratio 1.479 against a source
ratio of 1.480, **0% of the source cropped** at all three, the radius on the
aperture, and no horizontal overflow. Looked at in a real browser on the clay
ground at 1600 and on a phone. A test now asserts the frame ratio matches the
picture's to within 0.02 and that the radius is on the clipping box — the check
the two occurrences of this bug both needed.

**Note.** The plate is now a wide arch rather than a tall one, so it reads as a
gateway rather than the doorway the section's comment describes. Showing the
building was the more important of the two.

### Fixed: navigation away from any page holding a `<noscript>`

**Symptom.** Clicking through to the contact page from the homepage threw
`NotFoundError: Failed to execute 'removeChild' on 'Node': The node to be
removed is not a child of this node`, with `section` on the stack. Loading
`/contact` directly was fine, and reloading after the error was fine.

**Root cause.** With scripting enabled the HTML parser treats everything inside
`<noscript>` as raw text: measured in the browser, the `<noscript>` in the new
enquiry section had exactly one child and it was a text node, not the `<style>`
element React had rendered. React's tree still held that element, so unmounting
the homepage — which is what a client-side navigation away from it does — made
React call `removeChild` for a node the document did not contain. A full page
load never mounts and unmounts the homepage, which is why reloading "fixed" it.

**Fix.** No `<noscript>` anywhere. `@media (scripting: none)` hides the form and
`@media (scripting: enabled)` hides the `.no-script` fallback line — both in
`globals.css`, where the cascade and the parser cannot disagree. The same
element was already in the contact and channel-partner pages with the same
latent fault; all three are gone.

**Verified.** Four consecutive client-side navigations across `/`, `/contact`
and `/projects` with no page errors, and no `<noscript>` left in any page. Two
tests added: the form is hidden and the direct line is shown with JavaScript
disabled, and no route ships a `<noscript>` element. Both pass in Chromium,
Firefox and WebKit, which also confirms `@media (scripting: none)` is supported
in all three.

### Fixed while doing it

The result panel was never focused. `showFeedback()` scheduled
`feedback.current?.focus()` in a `requestAnimationFrame` from inside the submit
handler, which runs before React commits the state change — the panel did not
exist yet, the ref was null, and focus silently stayed on the body. It is now an
effect on `state`. This affected the contact and channel-partner forms too, and
matters more now the panel can be a long way down a long page. Verified in a
real browser and covered by a test.

### Verified

- Build, strict TypeScript and ESLint pass. `/` and all six project pages
  remain prerendered.
- Playwright: 60/60 across Chromium, Firefox and WebKit (45 before, plus five
  new tests in each browser), including the axe WCAG A/AA checks on the
  main page types and the no-overflow check at 1440, 1280, 1024, 768, 390 and
  375 pixels. The additions cover the inline sections — the form is present and
  the project is preselected, and the 503 fallback reaches the draft with focus
  on the panel — the scripting fallbacks, and the plate proportions, both
  described above.
- Measured in a real browser at 1440, 1024 and 375: the enquire section is two
  columns and then one, the form panel is ink on paper over the photograph at
  every width, and no page overflows horizontally.
- The testimonials section was measured against temporary local fixtures, which
  were removed afterwards. Its cards are a subgrid, so the rating row, the
  quote, the rule and the attribution align exactly across reviews of different
  lengths — measured identical to the pixel at 1440, and per row of cards at
  1024. The fixtures are not in the repository.

### Still required from SLN, for these two sections

| Needed | Blocks |
| --- | --- |
| Google reviews — text, name, rating, date, link | The testimonials section renders nothing without them |
| Overall Google rating and review count | The score beside the heading |

### Known, not fixed

In development (`next dev --hostname 0.0.0.0`) the enquiry route rejects the
browser's own submissions with 403: it compares the `Origin` header against
`new URL(request.url).origin`, which resolves to the bind address
(`http://0.0.0.0:3000`) rather than the host the page was served from. This
predates these changes and does not affect the production build the test suite
exercises, but it means the form cannot be submitted by hand against `npm run
dev`. Worth confirming behind a reverse proxy before launch.

## Platform upgrade — 13 September 2026

### Still required from SLN

Nothing below is invented in the meantime; each has a modelled field and a
designed empty state, so supplying it is a data change.

| Needed | Blocks |
| --- | --- |
| Pricing per project and configuration | EMI seeding, price display |
| Floor plans | Floor-plan viewer |
| Interior / amenity / lifestyle photography | Gallery categories, image-led amenities |
| Connectivity distances (measured) | Connectivity section |
| RERA certificates (numbers held for Nidhi Aura only) | Certificate download |
| 3D (GLB/GLTF) or 360 panorama assets | Model/panorama viewers |
| Testimonials (from Google reviews) | Homepage testimonials |
| WhatsApp number confirmation | Floating WhatsApp CTA |
| GTM container ID | Analytics reporting |
| Office photos, founder message, company statistics | Contact and About |
| Job openings | Careers listings |
| Journal articles | Blog |
| Database and authentication decision | Lead persistence, admin |

### Production configuration still required

- **Lead storage.** `src/lib/leads/repository.ts` defines the boundary;
  `getRepository()` returns null, so `recordLead` reports `persisted: false`
  and the enquiry route continues to depend on the external webhook exactly as
  before. Implement `LeadRepository`, register it, index `fingerprint`, and set
  retention and access controls.
- **`LEAD_DUPLICATE_RULE`** — `phone`, `email`, `phone_and_project` (default) or
  `email_and_project`. Confirm which matches SLN's sales process.
- **`NEXT_PUBLIC_WHATSAPP_NUMBER`** — the CTA renders nothing until set.
- **`NEXT_PUBLIC_GTM_ID`** — the container is not loaded until set; `track()`
  calls queue to `window.dataLayer` regardless.
- Both `NEXT_PUBLIC_*` values are **inlined at build time**, not read at
  runtime. Setting them on the process that runs `next start` has no effect —
  they must be present for `next build`. Verified by observing the WhatsApp CTA
  stay hidden when the variable was supplied only at start, then render once the
  build carried it.
- **`ENQUIRY_WEBHOOK_URL` / `ENQUIRY_WEBHOOK_SECRET`** — unchanged.



### Phase 1 — elevation crop (fixed)

**Symptom.** In the homepage `02 / ELEVATION` section the architecture looked
guillotined: no roofline, no ground, just a band of middle storey.

**Root cause.** The plate's width and height were set independently of the
picture. `.street-plate` was `width: 190vw; height: clamp(300px, 50vh, 600px)`,
which at 1280×860 measured **2433 × 430 px — an aspect of 5.656 : 1**. The
source, `aura-6.webp`, is **2400 × 1660 — 1.446 : 1**. With `object-fit: cover`
the image scaled to fill the width, standing 1683 px tall inside a 430 px box,
so **only 25.6% of its height survived** and `object-position: 50% 50%` took
that slice from the middle. GSAP, the pin, transforms and overflow were not
involved: the same crop occurs with scripting disabled. Mobile had the same
fault at 210vw × 42svh (≈37% discarded).

Underneath it was a content problem. The section's premise is a pan along a long
street elevation, but `aura-6` is a 3:2 view of a few villas, not a panorama.
Any honest aspect ratio makes one plate about a viewport wide, leaving nothing
to pan — which is why it had been stretched.

**Fix.** The track is now a sequence of elevations rather than one stretched
image. Each plate's width comes from `aspect-ratio`, set per plate from the
source file's own dimensions in the content layer, so `cover` has nothing left
to crop. Measured after the change at 1280×860: four plates at **0% cropped**,
pan distance 1291 px (previously 1216 px). The portrait Vogue view cuts in
narrow between the landscape plates, which gives the row its rhythm.

Fixing it exposed a second, pre-existing fault: the pinned section was 1090 px
tall in an 860 px viewport, so the annotations clipped and the progress rule was
never visible at all. `.street` is now exactly `100svh` with the plate strip
flexing to fill what is left after the heading, annotations and foot, and the
strip reserves the space its annotations hang into. Measured: section height
equals the viewport, 118 px clearance below the annotations, 77 px below the
foot. Below the pin breakpoint the section returns to `height: auto` and a
native horizontal scroller.

Verified visually at 1280×860 and 375×812 on the production build: full facades,
sky above the roofline, ground below, on both.

### Elevation pan on wide screens (fixed)

**Symptom.** On a wide desktop the elevation strip did not move when scrolled.

**Root cause.** Plate width derives from plate height, which derives from the
viewport height. On a wide, short viewport the plates shrink until the row
already fits, so `trackWidth − viewportWidth` collapses toward zero and the
pinned section animates nothing. Measured at 1536×730: pan distance 218px for a
full pinned section — effectively motionless. Wider or shorter still, it reaches
zero.

**Fix.** Three parts. A fifth plate (Palazzo) widens the track. The section's
own padding, margins and foot spacing are trimmed below 860px of height, which
hands that height back to the plates — at 1536×730 the plates went from 289px to
474px tall. And the strip is now a native horizontal scroller by default, with
`overflow: hidden` applied only while a pin is actually active, so the row can
always be scrolled by hand even where pinning is not worth it; the pin itself is
skipped below 240px of travel, and the progress rule hides with it.

Measured after, on fresh loads: 1280×860 → pan 3034px; 1536×730 → 2038px;
1920×620 → 953px. Section height equals the viewport at all three, annotations
and foot clear, and all five plates remain 0% cropped.

### Phase 2 — project data model

`MediaItem` (`src`/`width`/`height`/`alt`/`caption`) is now the shape of every
image in the content layer, so a frame can always be sized from the picture's
own proportions — the class of bug fixed in Phase 1 cannot recur silently.
Projects gained `imageWidth`/`imageHeight`, an optional `elevation` plate, and
`masterplan: string` became `masterPlan: MediaItem`. `ProjectStage`
(completed/ongoing/upcoming) and `featured` were added but deliberately left
unset — see "still required from SLN" below. `src/lib/projects.ts` holds the
selectors (`bySlug`, `byStage`, `featured`, `related`) so pages cannot drift
apart on what those mean.

Build, typecheck, lint, Playwright (9/9, Chromium) and axe all pass after both
phases.

## Redesign — 12 September 2026

The site was rebuilt visually and re-verified. The records below supersede the
11 September entry, which is kept at the end for reference; every figure in that
earlier section was measured against the previous design and no longer describes
this build.

### Build and functional checks

- Production build (Turbopack), strict TypeScript and ESLint pass.
- Playwright, Chromium: 9 of 9 tests pass. That covers all 12 content routes at
  1440, 1280, 1024, 768, 390 and 375 pixels with no horizontal overflow and no
  page JavaScript errors; city filters and project-to-enquiry context; the
  native dialog mobile menu including Tab containment, Escape and focus
  restoration; gallery keyboard browsing and focus return; enquiry validation,
  input preservation and the email-draft path; server-side origin, field, size,
  project, consent and honeypot rejection plus receiver success and failure; and
  sitemap, legacy redirects, real image bytes and unknown-project 404s.
- Automated axe WCAG A/AA checks pass on the five main page types at desktop and
  mobile sizes. Two violations introduced by the redesign were found and fixed:
  insufficient contrast on the secondary text scale, and a horizontally
  scrollable region that could not be reached from the keyboard.
- Direct-delivery tests intercept requests or mock the receiver. No enquiries
  were sent to SLN Infra.

Only Chromium was exercised in this session; Firefox and WebKit binaries could
not be installed on this machine. The previous entry's Firefox, Edge and WebKit
results describe the earlier design and should not be read as coverage of this
one. Re-run `npm test` with all projects before publication.

### Motion, WebGL and progressive enhancement

Verified in a production build in a real browser:

- `three` is absent from the initial bundle. The chunk containing the renderer
  is not referenced by the homepage HTML and is fetched only when the night
  section is approached on a widescreen pointer device.
- At 375px no WebGL canvas is created, no custom cursor is enabled, the project
  index's floating plate is never mounted, and the streetscape is a native
  horizontal scroller rather than a pinned pan.
- With `prefers-reduced-motion: reduce` — the mode the whole Playwright suite
  runs in — Lenis, the cursor, the pins and every scroll sequence are disabled
  and all content renders in its finished state.
- `.reveal-text` is hidden only inside `@media (scripting: enabled)`, so the
  served HTML is readable without JavaScript.

### Mobile Lighthouse

Measured on the production homepage at `http://localhost:3120`, Lighthouse
13.4.1, simulated mobile throttling, using system Chrome.

| Category | Score |
| --- | --- |
| Performance | 87 |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 100 |

| Metric | Result |
| --- | --- |
| First contentful paint | 0.8 s |
| Largest contentful paint | 4.1 s |
| Total blocking time | 70 ms |
| Cumulative layout shift | 0 |
| Speed index | 2.5 s |

Total transferred on the mobile homepage: approximately 652 KB.

Three regressions found by the first measurement and fixed:

1. The footer wordmark is filled with the night aerial via `background-clip`. It
   was pointing at the full 388 KB plate, which downloaded on every page and on
   every device and competed with the hero for bandwidth. It now uses
   `sln-villas-mark.webp`, a 560px crop of 36 KB.
2. The hero uses `<picture>` art direction. `preload` on the `next/image` inside
   it emits a preload link that cannot carry the `<source>` media condition, so
   phones downloaded the landscape crop they would never paint in addition to
   the portrait one. Replaced with `loading="eager"` and `fetchPriority="high"`,
   as the Next.js 16 image documentation recommends.
3. The streetscape plate requested a 1920px source on phones for a decorative
   panorama; its `sizes` now resolves to 1080px there.

Together these took performance from 83 to 87, total blocking time from 120 ms
to 70 ms and the transferred payload from roughly 1,040 KB to 652 KB.

Largest contentful paint is 4.1 s against 3.9 s recorded for the previous, much
lighter design; blocking time improved over the same comparison (160 ms to
70 ms) and layout shift remains zero. Lighthouse again warned that this
machine's CPU is slower than expected. These are local lab results under
simulated throttling, not production field metrics. Re-measure LCP, caching and
font delivery on the deployed domain; field INP requires live traffic.
Accessibility scores do not establish complete WCAG conformance.

Reproduce against a running production server:

```sh
CHROME_PATH=/path/to/google-chrome npx lighthouse@13.4.1 http://localhost:3120 --chrome-flags="--headless" --output=html --output-path=lighthouse.html
```

### Visual review

Reviewed in a real browser against the production build at 1280×860 and
375×812: homepage through every section, portfolio, Nidhi Aura detail, about and
contact. The hero entrance and its pinned exit, the project index hover
choreography, the night shader, the clay field expansion and the in-page scroll
cue were each exercised directly.

Two limitations to note. The embedded browser used for review could not reliably
capture screenshots while a section was pinned (`position: fixed`); those states
were verified from the live DOM geometry and computed styles instead, and from
the captures that did succeed. A final check on real Safari/iOS hardware and on
a physical Android device remains outstanding.

### Fixed during review

- The supplied logo is white artwork on transparency. The header now knocks it
  back to ink on every light ground and leaves it alone over the dark heroes.
- A scrubbed exit timeline shared targets with the hero's entrance timeline;
  because a scrubbed tween renders its start values as soon as it is built, the
  entrance was frozen at its first frame. Scrubbed timelines now animate
  containers of animated elements, never the same elements.
- `scroll-behavior: smooth` on the root element fought Lenis's per-frame scroll
  writes, so in-page anchors intermittently went nowhere. Removed; smooth anchor
  travel is Lenis's job, and an instant jump is correct when Lenis is off.
- A section grid was inherited by a following block that was not meant to be in
  it, collapsing the statistics row to 16px columns.
- `max-width` in `ch` on a wrapper measured against the body size, crushing the
  display type sharing that column.
- Line masks sheared the descenders off the display faces, which are set tighter
  than their glyph boxes.
- The condensing logo and the menu-trigger hover animated `width`. Both now
  express the same movement as `transform: scale`, so neither triggers layout.
  The header bar's own `padding` transition is kept: it is the condensation
  itself, it fires once per threshold crossing rather than per frame, and its
  layout is contained to a fixed element with six children.

## Superseded — 11 September 2026

The measurements below describe the previous design.

### Build and functional checks

- Production build, strict TypeScript, ESLint and whitespace checks pass.
- All 12 content routes were checked at 1440, 1280, 1024, 768, 390 and 375 pixels. No horizontal overflow was found.
- Google Chrome 152.0.7977.64, Firefox 155, Microsoft Edge 153.0.4234.32 and WebKit 26.6 were exercised. Bundled Chromium 153 also passed the initial suite.
- City filters, project-to-enquiry context, native dialog keyboard navigation, Escape and focus restoration, gallery controls, form validation, email draft generation, loading, failure and successful submission states pass.
- Direct-delivery tests intercept requests or mock the receiver. No enquiries were sent to SLN Infra.
- Server checks cover origin rejection, malformed fields, size limits, unknown projects, consent, honeypot, missing configuration and receiver success/failure.
- Sitemap, robots, project assets, canonical metadata, legacy redirects and unknown-project 404 responses pass.
- Automated axe WCAG A/AA checks found no violations in the five main page types at desktop and mobile sizes across the tested engines.
- Production visual review covered home, portfolio, about, Nidhi Aura detail and contact. Every image decoded successfully and no page JavaScript errors occurred.
- Without JavaScript, the contact form is hidden and direct contact links remain available. The form uses POST to prevent an unhydrated form from placing personal information in a query string.

The route-matrix check waits for network idle between full page navigations: rapid forced navigations caused WebKit to report cancelled Next.js prefetch requests as access-control errors. The settled-navigation check passes without suppressing page errors.

### Mobile Lighthouse

Measured on the production homepage at `http://localhost:3120`, Lighthouse 13.4.1, simulated mobile throttling, with parallel browser tests stopped.

| Category | Score |
| --- | --- |
| Performance | 85 |
| Accessibility | 100 |
| Best practices | 100 |
| SEO | 100 |

| Metric | Result |
| --- | --- |
| First contentful paint | 0.8 s |
| Largest contentful paint | 3.9 s |
| Total blocking time | 160 ms |
| Cumulative layout shift | 0 |

The mobile hero uses a portrait crop of the original asset: approximately 123 KB transferred in the measured mobile viewport instead of 367 KB for the earlier landscape request.

## Before publication

The site is built locally and has not been published. Confirm the production hostname and TLS certificate, the source-content gaps in `discovery.md`, and the company privacy/disclaimer copy. For direct enquiries, configure an authenticated durable receiver and edge rate limiting, then perform an authorized end-to-end delivery check. The email-draft workflow works without a receiver.

Run the full browser matrix (`npm test`) once Firefox and WebKit are installable
on the build machine. WebKit is a Safari-engine test, not a real Safari/iPhone
device: a final check on actual Safari/iOS hardware remains. The website
contains no video or audio dependency.
