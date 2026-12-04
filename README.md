# TapReview storefront redesign

Design work for the TapReview Shopify store (https://nis1yv-dw.myshopify.com), made with the
[UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) skill (MIT).

| Path | What it is |
|---|---|
| `direction/` | **Current: direction board v1 (2026-12-04)** for owner review: 3 product-derived palettes, 3D card, tap demo, calculator, product page, mobile. See `direction/README.md` and `direction/ASSETS-NEEDED.md`. |
| `DISCOVERY.md` | Phase 1 discovery and decisions. |
| `demo/` | Earlier design (v2), superseded. **Contains policy conflicts (Express shipping, next-day dispatch); do not reuse its copy.** Clickable demo of the whole store: cinematic hero, lineup, how it works, benefits, review estimator, honest reviews panel, comparison, buying assurances, FAQ, product pages with the review-link form, cart. Open `demo/index.html`. |
| `shopify/sections/tr-review-estimator.liquid` | The review estimator as a Horizon section. It is self-contained (scoped CSS and JS) and its illustrative defaults are editable in the theme editor. |
| `QA/ISSUE-REGISTER.md` | Audit findings, QA results and issue register (PASS/FAIL/OPEN), with what was and wasn't tested. |
| `QA/scripts/` | The Playwright test suites used (`func.js`, `qa.js`, `calc.js`, `liq.js`) and the section generator. |
| `QA/lh-*.json` | Lighthouse reports: live store (before) and demo. |
| `redesign/index.html` | First homepage mockup (v1). Superseded by `demo/`. |
| `design-system/tapreview/MASTER.md` | v1 audit and tokens. The audit (§2) still applies. The tokens are superseded by v2 (graphite/white, Geist), documented at the top of `demo/index.html`. |
| `.claude/skills/ui-ux-pro-max/` | The UI UX Pro Max skill, so Claude Code can use it in this repo. |

## Review estimator: how it calculates

- Taps per day = customers per day × tap rate.
- Taps per week = taps per day × days open.
- Taps per month = taps per day × days open × 30.44 ÷ 7, which is 30.44 days when open every day.
- Completed reviews = taps × review completion rate.

Nothing is rounded until display. The three scenario rates (0.25 %/20 %, 0.5 %/30 %, 1 %/40 %) are illustrative examples, labelled "Hypothetical" on the page. They are not measured data or industry averages.

## Adding the estimator to the live theme

1. In Shopify admin, open **Online Store → Themes → … → Duplicate** to make a safe copy of the live theme.
2. On the copy, choose **… → Edit code → Sections → Add a new section**, name it `tr-review-estimator`, and paste the file's contents.
3. Open **Customize → Home page → Add section → Review estimator**. Place it after the benefits section.
4. Preview on a phone, then publish. Retest per `QA/ISSUE-REGISTER.md` §2c on the live theme.

The rest of the v2 design still needs to become Liquid sections. For that, give Claude a theme export (or a Shopify CLI theme access token) so the work can be built and verified against the real Horizon theme.
