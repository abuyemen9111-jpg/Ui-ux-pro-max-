# TapReview direction board (v1, 2026-12-04)

A clickable design direction for owner review **before** any Shopify section is built. Nothing here is installed on the store.

**Open:** serve this folder (`python3 -m http.server -d direction 8766`) and open `http://localhost:8766/`. The board page shows the palettes and live desktop and mobile previews. `home.html` and `product.html?p=<key>` are the full pages.

| Owner review item | Where |
|---|---|
| Homepage hero | `home.html` · `screenshots/01-hero-*.jpg` |
| 3D TapReview card | Hero (move the pointer) · `product.html?p=tap-card` → "3D" thumb · `screenshots/07-*` |
| NFC tap demonstration | `home.html#how` (scroll) · `screenshots/02-*, 03-*, 09-*` |
| Product showcase | `home.html#products` · `screenshots/04-*, 12-*` |
| Calculator | `home.html#calculator` · `screenshots/05-*, 10-*` |
| Product page | `product.html?p=counter-stand` (any of the 6 keys) · `screenshots/06-*` |
| Mobile homepage / product page | Board previews · `screenshots/08-*, 11-*` |
| Palette comparison | Board page · `screenshots/00-palettes-compared.jpg` |

## Palettes (choose one)

All three come from the product artwork: star gold `#F6BA2A`; G blue `#1E7ED2`, green `#4EA266` and red `#F65A36`; plate cobalt `#1266EA`; and the white acrylic surface. The four-colour **spectrum rule** copies the stripe on the Counter Stand's base. It is used only as a thin line.

| | Stage | Accent | Character | Trade-off |
|---|---|---|---|---|
| **A · Obsidian** | `#07080B` near-black | Star gold | Cinematic, luxury hardware | Dark-mode heavy |
| **B · Cobalt** | `#06163F` (from the plate band) | Star gold | Most vibrant; closest to the product | Reads as Google-blue at a glance |
| **C · Porcelain** | `#EEEDE8` white-acrylic | Graphite / deep gold `#8A5A00` | Scientific, calm | Least dramatic; the white card needs an added shadow to stand out on a light stage |

## The 3D card

- **What it is:** CSS 3D: a real plane with thickness layers, a light sheen and a contact shadow. No 3D library is used.
- **Cost:** ~3 KB of JS for pointer tilt. Under reduced motion or on touch devices, it's a static angled card.
- **Artwork:** the face is the supplier's Tap Card render, straightened by a perspective transform. Nothing was redrawn.
- **Proportions:** 1.49 : 1. This was measured from the render twice: once from the perspective geometry, and once by making the round "G" logo round. It is **not** assumed to be a standard credit-card size.
- **Rotation:** limited to ±28°, because the back of the card is unknown.
- **Limits:** the face is soft on large retina screens, so the flat print artwork is needed (see `ASSETS-NEEDED.md`).
- **Why not three.js or model-viewer:** they cost 150–280 KB and need a 3D model that doesn't exist yet.

## Calculator

- **Inputs:** monthly customers, % offered, tap %, and review %.
- **Formulas:**
  - eligible = customers × offered%
  - taps = eligible × tap%
  - reviews = taps × review%
  - annual = reviews × 12
- **Precision:** results are unrounded until display.
- **Scenarios:** three, sharing customers and offered %, each with its own editable tap and review rates. The chart compares taps with submitted reviews.
- **Example values (need owner approval):** 1,000 customers, 50% offered. Scenarios at 5/20, 10/30 and 20/40 (tap % / review %). They are labelled "Example assumptions · not data".
- **Files:** math in `js/estimator-math.js`, interface in `js/estimator-ui.js`.

## Honesty rules applied

- **No Express shipping offered**, matching the Shipping Policy.
- **No BrightLocal statistics.**
- **No QR claims.** QR codes appear in the product images only because they are printed on the artwork.
- **The one Judge.me review** is shown verbatim, without a verified label.
- **No invented dimensions:** shown as "Awaiting confirmation".
- **No social links.**
- **The warranty is linked, not paraphrased.**
- **Bundle comparisons** are calculated in whole cents from current single-product prices. They say "less than buying separately" and are never called a discount; none of the products has a compare-at price.
- **Inaccurate imagery excluded:** the old café scenes are not used, because their stand artwork differs from the product sold.
- **"Not affiliated with Google"** appears in the footer, quoted from Terms §4.
- **Orange dashed tags** are board notes and must not ship.

## Test results (2026-12-04, Chromium/Playwright, local server)

| Suite | Result |
|---|---|
| `direction/tests/*.test.js`: calculator math (12) + bundle prices vs live `products.json` (2) | **14/14 PASS** |
| `QA/scripts/board-func.js`: calculator UI, tap demo, lineup, PDP fields → cart properties, cart, 3D tilt, mobile sticky bar and menu, palette switching | **63/63 PASS** |
| `QA/scripts/board-qa.js`: 5 pages × 9 widths (320–1920) for overflow, touch targets, duplicate IDs and console errors; axe-core 4.14.1 WCAG 2.2 AA in all 3 palettes at 390 and 1440 | **61/61 PASS** |
| Lighthouse 12, `home.html`, mobile / desktop (1 run each) | Perf 100 / 100 · A11y 100 / 100 · Best practices 100 / 100 · SEO 63 (only because of the deliberate `noindex`) · LCP 1.6 s / 0.4 s · CLS 0 / 0.001 |

### Not tested / known limits

- **Real devices:** iOS Safari and Android Chrome were not tested; everything used Chromium emulation.
- **Mobile homepage height:** 13,534 px. That is 16% shorter than the live site's 16,028 px, but it misses my 11,000 px target. The "Photo needed" slots and the calculator are the largest contributors.
- **Fonts:** loaded from Google Fonts on the board; they will be self-hosted in the theme.
- **Checkout:** the prototype cart stops before checkout. The real cart and checkout are Shopify's own.
