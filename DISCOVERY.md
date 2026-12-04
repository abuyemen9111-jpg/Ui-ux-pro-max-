# TapReview HQ: Phase 1 discovery and Phase 2 creative direction (for owner review)

Date: 2026-12-04. Covers the Master Directive and its Addendum.
Status: **proposal only. No theme code written or changed.** Nothing here has been installed on the store.

---

## 0. What I could and could not inspect

| Inspected (from outside, as a visitor) | Not inspectable without access |
|---|---|
| Live homepage, all 6 product pages, `/products.json`, reviews, contact, cart, 4 policies, rendered at 390 and 1440 px | Theme files (Liquid, JSON templates, CSS, JS, `settings_data.json`) |
| Live theme identity: **Horizon 4.5.0**, theme name "v10.2 - Arrives Pictures Fix", role `main` (live) | Installed apps list, app settings, Judge.me admin (review provenance) |
| Homepage section instances (`tr_appfx`, `tr_pricebar`, `tr_loss`, `tr_how`, `tr_video`, `tr_showcase`, `tr_benefits`, `tr_businesses`, `tr_compat`, `tr_compare`, `tr_why`, `tr_reviews_band`, `tr_faq`, `tr_cta`). These are instance keys, **not confirmed filenames** | Checkout settings, shipping rates actually configured, payment settings |
| Scripts loaded: Shopify core, Shop Pay, **Judge.me** loader | Analytics/pixels |
| Prior work in this repo: v1 mockup, v2 demo (`demo/`), estimator section, QA register | |

**Blocker:** a real Shopify build needs the theme's files. See question Q1.

---

## 1. Facts established (source → fact)

| Fact | Source |
|---|---|
| 6 products, 1 variant each: Tap Card $32.99, Table Plate $37.99, Counter Stand $42.99, Two-Card Pack $59.99, Counter Starter $69.99, Multi-Location 3-Pack $89.99. No compare-at prices. | `/products.json` |
| Chip is **NTAG215**, passive. Phone needs NFC and internet. No app. | Terms §2, homepage |
| Programmed before shipping to the link and business name you supply. The destination is confirmed with you before programming, and nothing ships until it is confirmed. | Terms §3, Shipping §3 |
| Checkout is allowed **without** the link. Reminders go out on day 2 and day 5. You're offered a cancellation and refund if the link isn't received by day 14. | Shipping §3 |
| PDP fields are wired as line-item properties: `properties[Google Review Link]`, `properties[Business Name]`. Cart → `/checkout` was verified at API level earlier (QA L15). | PDP HTML, QA register |
| Free US standard shipping. **Standard is the only option; no express.** US delivery 5–10 business days after shipping. International 10–15 days, paid. | Shipping §1, §2, §4 |
| 14-day change of mind (unopened, unused). Damaged, wrong or not working is on TapReview, with no fixed deadline. 30-Day Limited Warranty referenced. | Refund §1, §3; Terms §10 |
| No guaranteed results. **Not affiliated with Google.** Must not gate or incentivise reviews. | Terms §4, §5 |
| One support email: tapreviewbusinesshq@gmail.com. Richmond, California. | All policies (earlier email conflict L11 now resolved) |
| Product imagery is **supplier renders** (`supplier-*.webp`). The site itself says "When our first physical products arrive…". | Image filenames, homepage video caption |
| Product artwork: white acrylic/PVC with the **Google "G" logo**, "review us on Google", 5 gold stars, a tap icon. Stand and plate also carry a **QR code**. **No TapReview branding appears on any product.** | Product images |
| Reviews page: one anonymous 5-star review ("I've already noticed a difference in the number of reviews"), shown as 5.0/5 from 1 review. | Rendered Judge.me widget |
| No product dimensions anywhere on the store. | All PDPs |
| Warranty: no standalone warranty page found among the 4 standard policy URLs. | Policy fetches |

---

## 2. Assessment of the current storefront (honest)

### Must fix: trust or legal accuracy (Critical/High)

1. **Hero background is a staged Google review**: "Alex R., 2 days ago. The entire experience with TapReview was flawless." With one real review on record, this reads as a fabricated testimonial. It conflicts with your own policy voice and with FTC guidance on fake reviews. **Recommend removing it regardless of the redesign.**
2. **Homepage says "Optional Express available at checkout"**, but the approved Shipping Policy §1 says there is no express or expedited option. The v2 demo in this repo repeats the error ("Express is $15"). It also says "ships the next business day", which the policy doesn't promise. **The policy wins, and both need correcting.**
3. **"No QR code" in product copy** on the Stand, Plate and Card PDPs, while the Stand and Plate photos show a QR code (open item L12).
4. **"Works with any modern phone"** in the hero. The Terms say "compatible NFC-capable smartphone", so the hero overclaims.
5. **The review is inconsistent with the rest of the site.** The homepage says first products haven't arrived and shows "First customer review: reserved". The reviews page shows a review claiming results already. One of the two is wrong (Q5).
6. **BrightLocal statistics** have no source link. Two of them repeat "47%" to make different points.

### Design and UX weaknesses

- Playfair Display (editorial/fashion serif) plus a café photo, on a product sold as technology. The look doesn't match the directive's premium-tech identity.
- Headline over a busy image. On mobile, the body text runs across the fake review's text (contrast and readability).
- Mobile shows 4 CTAs at once in the first screen (hero ×2, sticky bar ×2).
- 8 nav items, with Home, Shop Now and Products duplicated.
- Mobile homepage is **16,028 px** tall (measured). Benefits, "why", compatibility, businesses and the comparison all repeat the same 4 points.
- The PDP opens on a centred serif headline and paragraph; on mobile, price and add-to-cart sit below the fold.
- Measured earlier and still open: mobile LCP 6.8 s, contrast failures, missing alt text, duplicate Product JSON-LD (QA L01–L07).

### What works and must be kept

- Line-item properties for link and business name, through to checkout.
- Judge.me integration, which is the only legitimate review source.
- Policy-aligned honesty in many places ("we would rather show an empty space than a made-up story").
- Free-shipping clarity, one-time-purchase messaging and the comparison table concept.
- Native Horizon cart drawer and Shop Pay.

### The prior v2 demo in this repo: what I'd keep and what I'd change

Keep:

- Information architecture.
- Estimator engineering: validation, tests and the aria-live summary.
- Accessibility work (axe 0 violations).
- Graphite hero idea.

Change:

- Its **policy conflicts** (Express, next business day).
- Its hero photo: an illustrative café render shown unlabeled in the hero.
- Its vermilion accent (#FF4D1A), which sits next to Google red (#EA4335) on every product and reads as Google's colour.
- Its invented ring logo: a new brand mark that the owner never approved.

---

## 3. The central creative problem (please read)

The Addendum asks for the **TapReview card as the visual centrepiece**, with "vibrant, brand-matched colours" taken from the physical card.

The physical card's only colours are **Google's four brand colours plus star gold, on white**. Its only logo is Google's.

So, taken literally:

- A giant, rotating, studio-lit card in the hero is a giant Google logo. On a site whose Terms say it is *not affiliated with Google*, that is a trademark-optics and affiliation risk, and it builds Google's brand, not TapReview's.
- "Brand colours from the card" would mean adopting Google's palette.

My recommendation (subject to your answer to Q2):

- **The product supplies the colour; the site supplies the stage.** A graphite and porcelain environment where the card's own colours are the most saturated thing on the screen. That is how premium hardware brands present product: neutral stage, product as the hero.
- **TapReview gets its own single accent, copper**, chosen to be distinct from all four Google hues and from star gold. Copper suggests the antenna coil inside an NFC tag. It is used sparingly: focus rings, the tap "field" in the demo, key numbers in the calculator.
- **The 3D card is shown truthfully** (front artwork as printed) but **framed by TapReview UI**: the headline, the tap field, the phone. The card is not the brand mark.
- Longer term, a TapReview-branded product (even a small "TapReview" wordmark on the card back or the stand base) would fix this at the source.

---

## 4. Proposed visual direction: "Graphite stage, porcelain product, copper signal"

### Colour tokens

Contrast measured with the WCAG formula, against white, porcelain and graphite.

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `--graphite-950` | `#0B0C0E` | Hero, tap demo and calculator stage, footer | Background |
| `--graphite-850` | `#16181C` | Raised dark surfaces | Background |
| `--porcelain` | `#F5F4F0` | Light alternating bands, product stages (matches white acrylic) | Background |
| `--white` | `#FFFFFF` | Cards, page | Background |
| `--ink` | `#111214` | Text on light | 18.7:1 on white |
| `--ink-soft` | `#50555E` | Secondary text on light | 7.5:1 on white, 6.8:1 on porcelain |
| `--mist` | `#A3A9B2` | Secondary text on dark | 8.3:1 on graphite |
| `--copper` | `#C8743A` | Non-text accent: rings, chart bars, rules | 3.5:1 on white (UI ≥ 3:1 OK) |
| `--copper-text` | `#9A4F1C` | Accent text and links on light; primary button background (white label) | 6.0:1 |
| `--copper-glow` | `#E0904F` | Accent on dark; button on dark (graphite label) | 7.7:1 on graphite |
| `--line` | `#E3E2DD` / `#24262B` | Borders, light / dark | — |
| `--ok` | `#0F7B4A` | Valid-input state, always paired with an icon and text | — |

**Gradients:** only one kind, a soft studio light falloff on graphite behind the product, like a photo studio sweep. No purple, no orbs, no gradient text.

### Other tokens

- **Typography:** Geist for display, UI and body, plus Geist Mono for specs and calculator figures. Both are SIL OFL and would be **self-hosted as theme assets**, removing the Google Fonts dependency behind QA D11.
  - Display `clamp(44px, 7vw, 88px)`, weight 600, −0.04em.
  - H2 `clamp(32px, 4.6vw, 52px)`; H3 20px; body 16/1.6; small 13px.
  - Playfair goes.
- **Spacing:** 4-based scale (4/8/12/16/24/32/48/64/96/136). Section padding `clamp(72px, 10vw, 136px)`.
- **Radius:** 10 (inputs) / 18 (cards) / pill (buttons).
- **Shadow:** two-layer contact shadow for products only (tight + ambient). Cards use borders, not shadows.
- **Motion:** 200 ms UI, 500–700 ms reveals, `cubic-bezier(.2,.7,.1,1)`.
  - One ambient motion on the whole page: the hero card's slow float. Everything else moves only in response to scroll or input.
  - Everything is off under `prefers-reduced-motion`.

---

## 5. Proposed homepage

Final copy to be approved. Headline options:

- **A (recommended):** "Your review page, one tap away."
  Sub: "NFC cards, stands and plates, programmed with your Google review link before they ship. Customers tap with an NFC-capable phone and your review page opens. No app. No battery. Pay once."
- B: "Make every good visit easy to review."
- I'd avoid "Make Every Customer Interaction Count" from the brief. It's elegant, but a first-time visitor still doesn't know what the product is.

| # | Section | What it does | Notes and challenges |
|---|---|---|---|
| 1 | Header | Logo, Products, How it works, Calculator, Reviews, Contact, Cart | Transparent over the graphite hero, solid after 40 px of scroll. Mobile: logo, cart and menu only. **Announcement bar:** one line, "Free standard US shipping · One-time purchase", taken from the policy. |
| 2 | **Hero**: 3D card | Headline, sub, Shop TapReview, See how it works. 3D Tap Card under studio light, slow 6° float, pointer tilt on desktop. | Text is HTML, always visible, never over the product. Mobile: text first, card below at 300 px, no tilt. A static AVIF/WebP poster renders first (LCP). See §6. |
| 3 | Fact strip | No app · No battery or charging · NTAG215 NFC chip · Programmed to your link before it ships · iPhone and Android with NFC | Every item is from the Terms. |
| 4 | **Tap demonstration** (sticky scroll, 4 states) | Product on counter → phone approaches → copper field pulse → phone shows a *generic* "review page opened" screen → "Leaving a review is the customer's choice." | Uses the real stand artwork. The phone screen is a neutral mock, not a fake Google review. Caption: "Needs an NFC-capable phone with internet. Illustration." Under reduced motion it becomes 4 stacked frames. |
| 5 | How it works, 3 steps | Choose a product → give us your link (or send it after checkout) → we confirm the destination, program it and ship | This is the *ordering* process, which is different from the demo's *customer* process, so it isn't a repeat of section 4. Text is from Shipping §3. |
| 6 | **Product showcase** | 3 core products on porcelain stages, large. Bundles are a second row of 3, each showing what's in the box. | Prices come from `product.price`. Optional "vs buying separately" line computed live in Liquid (Q9). Hover: 4° tilt + contact-shadow shift. Mobile: full-width cards, no carousel. |
| 7 | Which one fits? (comparison) | Placement-led chooser: "Counter or register → Stand" etc., plus the existing comparison table rebuilt with `<th scope>` | Merges today's compare, compat and why sections. |
| 8 | **Review Growth Calculator** | See §7 | Graphite stage, the second "signature" moment. |
| 9 | Where it fits (business applications) | Café / restaurant / salon / retail / service counter. One image each, captioned "Illustrative render" unless it's a real photo. | **I've merged the brief's §7 Demo and §8 Benefits here**, because the live page shows that separate benefit sections repeat the fact strip. The benefit lines are "reduces friction" style only, with no ranking or sales claims. |
| 10 | Reviews | Judge.me widget plus an honest note: "TapReview is new. Reviews here come only from Judge.me." | Shows what Judge.me shows, nothing hard-coded. Depends on Q5. |
| 11 | FAQ | The 13 questions from the brief, answers quoted or paraphrased from the policies, each linking to the policy | Native `<details>`. FAQPage JSON-LD. |
| 12 | Closing CTA | "Put your review page on the counter." Shop the lineup. | No urgency. |
| 13 | Footer | Products, Support (Contact, FAQ, Shipping, Refunds, Warranty, Privacy, Terms), email, social only if real (Q10) | |

Target: mobile homepage **≤ 11,000 px** (today 16,028).

---

## 6. 3D recommendation

| Option | What it is | Cost | Verdict |
|---|---|---|---|
| **A. CSS 3D card** (`preserve-3d`, front and back faces, thickness edges) with real artwork, a light sheen layer and a contact shadow | A flat card *is* a plane, so this is genuine 3D geometry, honestly rendered, with pointer tilt and float | ~3 KB JS, ~2 KB CSS, two images | **Recommended for the hero and showcase now** |
| B. three.js / `<model-viewer>` with a GLB | Real lighting, reflections, orbit | three.js core ~150 KB gz; model-viewer ~280 KB; plus the model | **Not justified yet.** No 3D model exists, and products are supplier renders. Revisit when you have physical products to photograph or scan. It would load on interaction only. |
| C. Pre-rendered turntable (video or image sequence) | Cinematic, studio-quality | 300 KB–1.5 MB | Good, but needs a real product or a 3D model to render from. |

Option A details:

- The static poster is the LCP image. 3D enhances only after load, only above 768 px or on devices without `prefers-reduced-motion`. Mobile gets the same card with float only.
- It is described in code and copy as an "interactive card", never as a 3D scan.
- **It needs the flat print artwork for the card front and back** (Q3). Today's images are perspective renders and can't be mapped onto a flat face without distortion.

---

## 7. Review Growth Calculator: architecture and formulas

The inputs and formulas follow the Addendum exactly. This **replaces** the current estimator model, which uses customers per day, days open and tap rate of *all* customers. I'd reuse its tested validation, rendering and accessibility code. Its tests would be rewritten for the new model.

### Inputs

Each input has a slider plus a number field. Invalid values show an inline error and hide results; stale numbers are never shown.

| Symbol | Input | Range / step | Validation |
|---|---|---|---|
| C | Customers per month | 0–1,000,000, integer (slider is logarithmic to 100,000; the field accepts up to 1,000,000) | Integer ≥ 0 |
| O | % of customers offered the tap | 0–100, step 0.1 | 0 ≤ O ≤ 100 |
| T | % of those offered who tap | 0–100, step 0.1 | 0 ≤ T ≤ 100 |
| R | % of taps that result in a submitted review | 0–100, step 0.1 | 0 ≤ R ≤ 100 |

### Formulas

All are computed in full precision. Display rounding happens only at the end.

```
Eligible  E = C × O/100
Taps      P = E × T/100
Reviews   M = P × R/100        (monthly)
Annual    Y = M × 12
```

Assumption shown on screen: "Counts every tap as reaching your review page. A tap without NFC enabled or without signal won't open it."

Rounding for display:

- Under 10 → 1 decimal.
- Otherwise a whole number with thousands separators.
- Above 0 but under 0.1 → "less than 0.1".

To limit floating-point artefacts, the result is computed as `C*O*T*R / 1e6` in one expression and then rounded half-up with an epsilon.

Worked example, to show the arithmetic only. **These are not proposed defaults.** C = 2,000, O = 50, T = 10, R = 30 gives E = 1,000, P = 100, M = 30, Y = 360.

### Scenarios

- Conservative / Moderate / Optimistic share C and O, and differ only in T and R.
- All six numbers are visible in a small table and are editable.
- The chart is grouped bars, taps vs reviews per scenario, so the taps-to-reviews drop-off is the visual focus.
- The optimistic scenario is styled the same as the others; there is no highlight.

### Results, chart and labels

- Taps / month, reviews / month and reviews / year.
- A line: "Of 100 taps, about X become reviews at your R%."
- Label: "Illustrative estimate based on your assumptions. Not a forecast or a guarantee. TapReview has no data on tap or review rates."

### Engineering

- `assets/tr-estimator-math.js` is a pure function, unit-tested in Node. It covers the Addendum's list: zeros, 100%, fractions, 1,000,000 customers, invalid entries, reset.
- The UI is `sections/tr-estimator.liquid`. Defaults are theme-editor settings. Multiple instances are safe.
- Playwright covers interaction, mobile, axe and reduced motion.

---

## 8. Files expected (to confirm once the theme is available)

**New files (all namespaced `tr-`; no core Horizon file is replaced):**

- `assets/tr-base.css` (tokens and components)
- `assets/tr-motion.js` (reveal, reduced motion)
- `assets/tr-card3d.js`
- `assets/tr-estimator-math.js` and `assets/tr-estimator.js`
- `assets/geist-*.woff2`
- `snippets/tr-card3d.liquid`, `snippets/tr-product-tile.liquid`, `snippets/tr-icon.liquid`
- `sections/tr-hero.liquid`, `tr-facts`, `tr-tap-demo`, `tr-steps`, `tr-lineup`, `tr-chooser`, `tr-estimator`, `tr-scenes`, `tr-reviews`, `tr-faq`, `tr-cta`

**Existing files modified (in a duplicate theme only):**

- `templates/index.json`: new section order. The old `tr_*` sections are removed from the template, but their files are kept.
- `templates/product.json`: gallery-first mobile order, field labels and help, specs, FAQ.
- `layout/theme.liquid`: load `tr-base.css` and the font preload.
- Header and footer section and group JSON (Horizon uses `sections/header-group.json` and `footer-group.json`).
- Cart drawer: only the copy and line-item property display. **No checkout or cart logic is changed.**
- PDP field block: wherever the custom `properties[...]` inputs live today, to be located in the export.

**Not touched:** policies, prices, variants, shipping settings, payments, apps, the published theme.

---

## 9. Phased plan

| Phase | Output | Gate |
|---|---|---|
| 1. Discovery | This document | Owner answers the questions in §10 |
| 2. Creative direction | One static, clickable direction board in this repo: hero (A), tap demo frames, product tile, calculator, mobile. Built from real assets, screenshotted at 390 / 1440. | Owner approves the look |
| 3. Architecture | File map confirmed against the real theme export; duplicate theme created | Owner OK on scope |
| 4. Build | Order: tokens and fonts → header/footer → hero + 3D card → fact strip + steps → lineup + chooser → calculator → tap demo → scenes → reviews + FAQ → CTA → PDP → cart drawer copy. Each section gets the five-point review, axe, overflow at 320–1920, and Lighthouse. | Per-section screenshots |
| 5. Testing | Functional, calculator unit + UI tests, cart → checkout handoff with properties, real iOS/Android if you can run it | Evidence table |
| 6. Audit | PASS / FAIL / Not tested / Blocked register | You publish when ready |

---

## 10. Questions for the owner, in priority order

1. **Theme access.** Which can you provide?
   - (a) Download a theme file (Online Store → Themes → … → Download theme file) and add the ZIP to this repo.
   - (b) A Theme Access app password (free Shopify app). This lets me push to an unpublished copy and give you preview links.
   - (b) is the only way I can test against real Horizon behaviour.
2. **Product branding.** The products carry Google's logo and no TapReview mark.
   - Is that final, or is TapReview-branded artwork planned?
   - Do you accept "neutral stage + copper accent" rather than building the palette from the card's (Google's) colours?
3. **Assets.** Do you have:
   - flat print artwork for the card front and back
   - real photos of the physical products
   - dimensions and thickness (card, stand, plate)
   - a logo file?
   
   None of these exist on the store.
4. **Shipping.** The policy says standard only, but the homepage says "Optional Express". I'll follow the policy and drop Express from all copy. Is that right?
5. **The one Judge.me review.** Is it from a delivered, verified order? The homepage says no products have arrived yet.
6. **QR codes.** Are the QR codes on the stand and plate programmed to the customer's link? If so, "no QR code" must go and the FAQ should say "tap or scan".
7. **Calculator.** Approve the 4-input model replacing the current per-day estimator. Give the illustrative T/R values for the three scenarios, or approve leaving them blank until you set them.
8. **BrightLocal statistics.** Send the report link, or I remove them.
9. **Bundles.** May bundle tiles show "vs buying separately: $X", computed live from current prices (today $5.99 / $5.99 / $8.98)?
10. **Social accounts.** Which real accounts exist for the footer?
11. **Warranty.** Where is the 30-Day Limited Warranty text published? I need it to link from the FAQ and the PDP.
