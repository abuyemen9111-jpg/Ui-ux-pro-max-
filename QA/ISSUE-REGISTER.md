# TapReview — QA and issue register

Date of testing: 2026-12-04. Tester: Claude Code (automated, from a cloud container).

**Scope and limits:**

- I have no Shopify admin or theme access.
- Nothing in this repository is installed on the live store.
- Every "live" result below was measured on the current storefront (https://nis1yv-dw.myshopify.com) from outside.
- Every "demo" result was measured on `demo/index.html` served locally.
- A PASS on the demo is **not** evidence that the live store is fixed.

No overall "100/100" score is claimed. Scores below are Lighthouse 12.8.2 lab numbers on a simulated device. Real-user data (CrUX) was not available.

## 1. Measured results

| Target | Run | Performance | Accessibility | Best practices | SEO | FCP | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|---|
| Live homepage, mobile | 1 run, before | 68 | 91 | 96 | 92 | — | 6.8 s | — | — |
| Live homepage, desktop | 1 run, before | 97 | 94 | 96 | 92 | — | — | — | — |
| Demo, mobile | 3 runs, final build | 89 / 99 / 99 (median 99) | 100 | 100 | 100 | 2.9 / 1.1 / 1.1 s | 3.0 / 1.8 / 1.8 s | 0 | 0–10 ms |
| Demo, desktop | 1 run, final build | 100 | 100 | 100 | 100 | 0.3 s | 0.5 s | 0.001 | 0 ms |

Notes:

- The demo's slow first mobile run is most likely the Google Fonts fetch on a cold cache.
- The demo still has unaddressed Lighthouse opportunities: long cache TTL, text compression and responsive-image savings. These depend on the server (local `python -m http.server`). Shopify's CDN handles caching, compression and image sizing differently, so they are not meaningful here.
- Raw reports: `QA/lh-*.json`.

| Automated suite (demo) | Result |
|---|---|
| `QA/scripts/func.js`, functional Q01–Q33: navigation, tabs, gallery, PDP form, cart, focus, mobile menu, sticky bar | **33 / 33 PASS** |
| `QA/scripts/calc.js`, review estimator C01–C33: formula, rounding, zero/decimal inputs, scenarios, a11y, layout | **47 / 47 PASS** |
| `QA/scripts/qa.js` at 320, 375, 390, 430, 768, 1024, 1440 and 1920 px, home + 2 PDPs: horizontal overflow, axe-core 4.14.1 (WCAG 2.0/2.1/2.2 A+AA) at 390 and 1440 | **24 / 24 PASS**: no overflow, 0 axe violations |
| `QA/scripts/liq.js`, Liquid estimator section rendered with default settings, 2 instances on one page | PASS: independent state, no duplicate IDs, 0 axe violations, no JS errors. **Not tested inside a real Horizon theme.** |

## 2. Issue register

Severity: **Critical** blocks purchase or breaks law/trust. **High** hurts conversion or accessibility. **Medium** is noticeable. **Low** is polish.

### 2a. Live storefront: found by audit, not fixable without theme access

These stay **OPEN** until they are fixed on the live theme and retested there.

| ID | Issue | Severity | Evidence | Proposed fix | Status |
|---|---|---|---|---|---|
| L01 | Mobile LCP 6.8 s; LCP image has no `fetchpriority`; several images unsized and not lazy-loaded | High | Lighthouse mobile, `QA/lh-home-mobile.json` | Hero image `fetchpriority="high"` with width/height set; lazy-load below the fold; serve via `image_url` with widths | OPEN |
| L02 | Gold eyebrow text fails contrast | High | Lighthouse/axe `color-contrast` on the live homepage | Use a text colour ≥ 4.5:1 (see the demo tokens) | OPEN |
| L03 | Hero/LCP image missing `alt` | High | Lighthouse `image-alt` | Add a descriptive alt | OPEN |
| L04 | Comparison table has no `<th>` headers | Medium | DOM inspection | Use `<th scope="col">` / `scope="row"` | OPEN |
| L05 | DOM of 3,241 elements on the homepage | Medium | Lighthouse `dom-size` | Merge the repeated sections (see MASTER.md §2) | OPEN |
| L06 | Two Product JSON-LD blocks on the counter stand page | Medium | Page source | Keep one (the theme's), remove the custom duplicate | OPEN |
| L07 | No `og:image` on non-product pages; no meta description on contact and policy pages | Medium | Crawl, `crawl.json` in the audit scratch folder (not committed) | Set the theme social image; add descriptions | OPEN |
| L08 | PDP field labels show character counters instead of names ("0/250") | High | PDP screenshot and DOM | Visible labels "Business name" and "Google review link", with help text | OPEN |
| L09 | Shipping regions differ between product pages | Medium | Product descriptions, `store/products.json` | One shipping statement from the shipping policy | OPEN |
| L10 | Reviews page meta implies reviews exist; there are none yet | Medium | `/pages/reviews` meta vs content | Honest meta text | OPEN |
| L11 | Two different support emails (refund policy vs FAQ) | High (trust) | Policy page vs FAQ | Owner to choose one and update both | OPEN: owner decision |
| L12 | Product copy says "no QR code" but the product photos show QR codes | High (accuracy) | Product description vs images | Owner to confirm; correct the copy | OPEN: owner decision |
| L13 | Homepage video shows a stand design that differs from the products sold | Medium (accuracy) | Video frames vs product photos | Replace or remove the video | OPEN: owner decision |
| L14 | BrightLocal statistics on the site are not linked to a source; I could not verify them | Medium (claims) | Homepage stats | Link the exact report, or remove | OPEN: unverified |
| L15 | Checkout path | — | 2026-12-04: `POST /cart/add.js` (Counter Starter ×2, with Business Name and Google Review Link properties) 200; `/cart.js` shows both properties; `change.js` to qty 3 makes total 209.97; `/checkout` 302 to Shop Pay checkout; cart cleared afterwards | — | **PASS** (API level; payment pages not exercised) |

### 2b. Demo (`demo/index.html`): found and fixed during QA

| ID | Issue | Severity | Evidence | Fix | Verification | Status |
|---|---|---|---|---|---|---|
| D01 | Duplicate IDs: SVG `<symbol id="menu">` collided with the menu drawer, so the drawer didn't open | Critical (demo) | Duplicate-ID check; func.js Q28 failed | Renamed symbols (`ic-menu`) | Duplicate-ID check returns `[]`; Q28 PASS | PASS |
| D02 | 320 px PDP overflowed horizontally | High | qa.js: scrollWidth > 320 | Hide the price inside the button under 380 px (the price is still shown above) | qa.js 320 PASS | PASS |
| D03 | Nav links were 22 px tall (touch target) | Medium | qa.js target-size check | `padding:10px 0` | qa.js PASS | PASS |
| D04 | axe `aria-hidden-focus` on the hidden sticky buy bar | High | axe at 390 | Use `inert` instead of `aria-hidden` | axe 0 violations | PASS |
| D05 | Sticky buy bar never appeared on mobile (IntersectionObserver didn't fire) | High | func.js Q31 FAIL; debug: button top −52 px, class unchanged | Replaced with a rAF-throttled passive scroll check | Q31, Q32 PASS | PASS |
| D06 | Mistyped review link: the error appeared on blur, pushed "Add to cart" down, and the click missed (nothing happened) | High | func.js Q17 FAIL; focus log showed no submit event | Skip blur validation when focus moves to the add button; submit validates and focuses the field | Q17 PASS | PASS |
| D07 | Q25/Q26 expected a cart count of 3; the correct count after removing the first line is 1 | — (test error) | Manual trace: 3 stands + 1 card, remove stands → 1 | Corrected the test | Q25, Q26 PASS | PASS (test fixed, not product) |
| D08 | Removed a "Most chosen for counters" badge: no data supports it | High (claims) | Copy review | Removed | Visual check | PASS |
| D09 | Product photo smudges on Counter Stand and Counter Starter | Low | Visual review | Pixel clean-up on background-only areas | Visual check | PASS |
| D10 | Lighthouse: footer `h4` skipped a heading level; favicon 404 | Low | Lighthouse `heading-order`, `errors-in-console` | Footer headings are now `h2.fh`; inline SVG favicon | Lighthouse a11y 100, best practices 100 | PASS |
| D11 | Google Fonts stylesheet blocked rendering (mobile FCP 2.9 s on a cold run) | Medium | Lighthouse `render-blocking-resources` | Preload + non-blocking stylesheet with `<noscript>` fallback | 2 of 3 mobile runs FCP 1.1 s; 1 cold run still 2.9 s | PARTIAL: font host is outside our control; on Shopify, self-host the fonts via theme settings |

### 2c. Review estimator: built to the 2026-12-04 brief

| ID | Requirement | Evidence | Status |
|---|---|---|---|
| E01 | Example 300 customers, 0.5%, 7 days, 30% gives taps 1.5 / 10.5 / 45.7 and reviews 0.45 / 3.15 / 13.7 | C01–C04, C11, C12 | PASS |
| E02 | Monthly days: 30.44 when open 7 days, otherwise days × 30.44 ÷ 7 (shown to the user) | C08, C09, C18 | PASS |
| E03 | Formula is linear across traffic levels 1 to 100,000 | C05 ×6 | PASS |
| E04 | Zero customers, zero tap rate or zero completion rate gives zero reviews | C06 ×3, C21 | PASS |
| E05 | Decimal percentages and fractional results; no intermediate rounding | C07, C16 (display rounding only: <10 → 2 decimals, <1,000 → 1, else whole; values below 0.01 show "<0.01") | PASS |
| E06 | One input change updates every dependent result (KPIs, formula, table, bars) | C14, C18 | PASS |
| E07 | Invalid, empty, negative or >100% input shows an error and hides numbers instead of showing stale ones | C19, C20, C20b | PASS |
| E08 | Three scenarios, each with its own visible, editable assumptions | C22, C23 | PASS |
| E09 | Reviews never exceed taps (inputs capped at 100%); bars consistent | C24 | PASS |
| E10 | Animated numbers settle on the exact value; off under reduced motion; screen readers get a debounced summary | C32, `aria-live` region | PASS |
| E11 | Wording: no guarantees, taps ≠ reviews, Google may not publish, illustrative values labelled "Hypothetical", no industry averages | C27, C28, copy review | PASS |
| E12 | Layout at 320–1440 px: no overflow, controls ≥ 24 px; axe 0 violations | C30, C33 ×7 | PASS |
| E13 | The illustrative rates (0.25/20, 0.5/30, 1/40 %) are TapReview's own examples, not data. The owner should replace them with real numbers once tap tracking exists. | — | OPEN: owner decision |

## 3. Not tested / assumptions

- Nothing has been installed on, or verified in, the live Horizon theme. `shopify/sections/tr-review-estimator.liquid` was tested only as rendered HTML with default settings.
- Real devices (iOS Safari, Android Chrome) were not tested. All tests used Chromium emulation.
- The demo's "Checkout" stops at a prototype dialog. The real checkout was checked at API level only (L15).
- Analytics and pixel events were not inspected (no admin access).
- Product facts in the demo (prices, specs, shipping, returns) come from the live store's product JSON and policies as fetched on 2026-12-04. No prices or product facts were changed.
