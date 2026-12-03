# TapReview storefront redesign

Design work for the TapReview Shopify store (https://nis1yv-dw.myshopify.com), made with the
[UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) skill (MIT).

| Path | What it is |
|---|---|
| `demo/` | Clickable demo of the full redesigned store: homepage, shop page, product pages with the review-link form, working cart, video. Open `demo/index.html`. |
| `redesign/index.html` | Redesigned homepage. Open it in a browser. It uses the store's real product photos and copy. |
| `design-system/tapreview/MASTER.md` | The design system: audit of the current site, colors, fonts, spacing, components, checklist. |
| `.claude/skills/ui-ux-pro-max/` | The UI UX Pro Max skill, so Claude Code can use it in this repo. |

## Applying it to Shopify (Horizon theme)

The live theme is Horizon 4.5.0 with custom `tr_*` homepage sections. To apply the redesign:

1. In Shopify admin, go to **Online Store → Themes → … → Duplicate** to make a safe copy of the live theme.
2. **Theme settings → Typography**: set headings and body to *Plus Jakarta Sans*.
3. **Theme settings → Colors**: use the tokens in `MASTER.md` §3 (background `#FAFAF7`, text `#0F172A`, primary button `#1D4ED8`).
4. Rebuild the homepage in the section order from `MASTER.md` §6. Remove the duplicate video "how it works" section, the
   "Why" and "Compatibility" sections (merged into the bento), and the placeholder review boxes.
5. Preview the duplicate on a phone before you publish it.

If you give Claude a theme export (or a Shopify CLI access token), it can turn `redesign/index.html` into real Liquid sections.
