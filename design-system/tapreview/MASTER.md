# TapReview — Design System (Master)

Source of truth for the TapReview storefront (https://nis1yv-dw.myshopify.com, Shopify **Horizon 4.5.0** theme).
Built with the **UI UX Pro Max** skill data (`.claude/skills/ui-ux-pro-max/data`).

## 1. Product read

| | |
|---|---|
| Product type | E-commerce, single-brand, B2B-to-small-business (cafés, restaurants, salons, retail, hotels) |
| Buyer | Busy owner/manager, mostly on mobile, price-aware, skeptical of gadgets and subscriptions |
| Job | "Get more Google reviews without effort" |
| Catalog | 3 core products ($32.99–$42.99) + 3 bundles ($59.99–$89.99) |

Skill matches used: `products.csv` → *E-commerce* + *Hyperlocal Services* (Conversion-Optimized + Trust colors);
`ui-reasoning.csv` → E-commerce anti-pattern **"Text-heavy pages"**; `landing.csv` → *Hero + Features + CTA* and
*Funnel (3-step)*; `typography.csv` → *Friendly SaaS* (Plus Jakarta Sans); `colors.csv` → *B2B Service* (navy + blue CTA).

## 2. Audit of the current homepage (what to fix)

| # | Priority (skill category) | Problem today | Fix |
|---|---|---|---|
| 1 | Accessibility — CRITICAL | Hero headline and body text sit **on top of** a blurred review-card image; text collides with the image's "TapReview" / review text (mobile especially) | Split hero: text left, product photo right (stacked on mobile). No text over images. |
| 2 | Touch & Interaction — CRITICAL | Mobile shows **four** CTAs at once (sticky "How It Works" + "Shop Now" bar over hero "Shop TapReview" + "See How It Works"), and the sticky bar covers hero content | One sticky "Shop now" bar that appears only after the hero buttons scroll away |
| 3 | Style Selection — HIGH | Playfair Display + Inter is the skill's *Classic Elegant* pairing for **luxury/spa/fashion**. Wrong signal for a practical small-business tool | Plus Jakarta Sans (headings 800, body 400–600) |
| 4 | Layout — HIGH | Mobile homepage is ~17,000px tall with 15 sections; benefits, "why", compatibility and businesses all repeat the same points | 10 sections, ~11,800px on mobile (≈30% shorter). Merge benefits/why/compat/businesses into one bento grid |
| 5 | Style Selection — HIGH | "How it works" appears twice (steps section **and** video section repeat the same 3 steps and images) | One 3-step section + a "Watch the demo" link |
| 6 | Typography — MEDIUM | Stats repeat the number in the sentence ("47% … 47% of consumers…") | Big number + short sentence + small source line |
| 7 | Trust — HIGH | "First customer photo / review — reserved" dashed placeholder boxes look unfinished | One compact "We're new — and we won't fake it" panel with 3 trust badges |
| 8 | Conversion | Products only reachable via horizontal carousel cut off at the edge; "View Product" on every card | Grid of 3 core products with "Best for" line, price and **Add to cart**; bundles as compact chips |
| 9 | Color | Mixed palettes: cream + gold + navy + blue (#2563EB) + black buttons | One palette (below); blue only for primary actions |
| 10 | Navigation | 8 top-level nav items (Home, Products, How It Works, For Businesses, About, Reviews, Contact, Shop Now) | 4 items + one "Shop now" button; About/Reviews/Contact move to footer |

## 3. Tokens

```css
:root{
  /* color */
  --ink:#0F172A;        /* headings, dark surfaces */
  --ink-2:#334155;      /* secondary text */
  --muted:#475569;      /* body muted — 7.4:1 on --bg */
  --bg:#FAFAF7;         /* page (warm off-white, keeps the existing cream feel) */
  --surface:#FFFFFF;    /* cards */
  --sand:#F3EFE7;       /* alternating section bg */
  --border:#E5E1D8;
  --primary:#1D4ED8;    /* primary CTA only — white text 6.7:1 */
  --primary-hover:#1E40AF;
  --star:#F5A524;       /* rating stars only, never text */
  --success:#047857; --success-bg:#ECFDF5;
  /* type */
  --font:'Plus Jakarta Sans',system-ui,sans-serif;
  /* radius */
  --radius-sm:10px; --radius:16px; --radius-lg:24px;
  /* spacing (low density) */
  --space-1:4px; --space-2:8px; --space-3:12px; --space-4:16px; --space-5:24px;
  --space-6:32px; --space-7:48px; --space-8:64px; --space-9:96px;
}
```

Type scale: H1 `clamp(36px,6vw,60px)/800`, H2 `clamp(28px,4vw,40px)/800`, H3 `19–20px/700`,
body `16px/1.6`, lead `18–20px`, eyebrow `13px/700 uppercase +0.08em`. Letter-spacing −0.02em on headings.

## 4. Components

- **Buttons**: pill, min-height 48px (44px in dense spots). Primary = blue, Dark = ink (Add to cart), Ghost = 2px border.
- **Cards**: white, 1px border, 16px radius, hover lift 3px + shadow (200ms). Whole card is a link; inner button stays clickable.
- **Icons**: inline SVG, 2px stroke (Lucide style). **No emoji.** Decorative icons get `aria-hidden`.
- **FAQ**: native `<details>/<summary>`, 56px rows, plus icon rotates 45° when open.
- **Sticky mobile CTA**: one action, appears after hero CTAs leave the viewport, respects safe-area inset.

## 5. Motion

Subtle tier (skill dial `--motion 3`): 12px fade-up reveal, 500ms, once per element; hover 180–200ms.
Everything is disabled under `prefers-reduced-motion`.

## 6. Section order (homepage)

1. Announcement bar → 2. Header (4 links + Shop now) → 3. Hero (split) → 4. Trust strip (price, setup, phones, shipping)
→ 5. Problem stats (3 cards) → 6. How it works (3 steps + demo link) → 7. Products (3) + bundles
→ 8. Who it's for + benefits (bento) → 9. Compare table → 10. Honest reviews panel → 11. FAQ → 12. Final CTA → Footer

## 7. Pre-delivery checklist

- [x] Text contrast ≥ 4.5:1 everywhere (blue CTA 6.7:1, muted 7.4:1)
- [x] No text over images
- [x] Touch targets ≥ 44px
- [x] Visible focus rings (`:focus-visible` 3px blue)
- [x] Skip link, landmarks, alt text, `scope` on table headers
- [x] Image width/height set (no layout shift); below-the-fold images lazy-loaded
- [x] No horizontal scroll at 390px (comparison table scrolls inside its own region)
- [x] Reduced-motion respected
