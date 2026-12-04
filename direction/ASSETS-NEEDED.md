# TapReview: asset audit and the assets I need from you

Date: 2026-12-04. Every existing image was compared against the supplier product renders currently on the store.

## A. Existing assets: what I use and why

| Asset | What it shows | Used on the board? | Reason |
|---|---|---|---|
| `supplier-tap-card` | Tap Card render | **Yes**: product tiles and PDP | It's the store's own product image. *I can't confirm it matches the physical card until you have the card in hand.* |
| `supplier-counter-stand` | Counter Stand render | **Yes**: tiles, PDP, tap demo | Same caveat |
| `supplier-table-plate` | Table Plate render (blue band) | **Yes** | Same caveat |
| `supplier-two-card-pack`, `-counter-starter`, `-three-pack` | Bundle renders | **Yes** | Same caveat. The bundle images show the correct item counts. |
| `card-front.webp` (new, derived) | Card front, geometrically straightened from `supplier-tap-card` | **Yes**: 3D card | Perspective transform only, with nothing redrawn. Proportions (1.49 : 1, height : width) were measured two independent ways: perspective geometry, and making the round "G" logo round. **The physical size is still unconfirmed.** The resolution limits sharpness on large retina displays. |
| `scene-plate` | Plate on a restaurant table (render) | **Yes, labelled "Illustrative render"** | The plate artwork matches the product render |
| `scene-stand`, `tr-how-step1`, `tr-how-step2` | Stand in a café (render) | **No** | **The stand artwork differs from the stand you sell.** The QR code is centred, and the "Tap / or / Scan" row has a different layout. |
| `tr-how-step3` | Phone showing a Google "Write a review" screen for "Maison Noir Café · 4.7 · 132 reviews" | **No** | An invented business and invented review figures inside an imitation of Google's interface |
| Live hero background (`tapreview-google-review-card.png`) | Mock Google review, "Alex R. … flawless" | **No** | Reads as a fabricated testimonial |
| Homepage video | Tap flow (renders) | **No** | The stand design differs from the product (audit L13) |
| Ring logo mark (from the earlier v2 demo) | Concentric-circle icon | **No** | Invented, never approved. The board uses a text wordmark only. |

## B. Assets I need, in priority order

| # | Asset | Why it matters | Used where | Without it |
|---|---|---|---|---|
| 1 | **Physical dimensions and thickness** of the card, stand (with base depth) and plate, plus materials if known | The brief asks visitors to "understand physical dimensions". None are published. | PDP specs, 3D card proportions, "Which one fits?" | The board shows *"Dimensions: awaiting confirmation"*. Specs omit size. |
| 2 | **Supplier confirmation of the QR codes** on the stand and plate: are they programmed per order, fixed, or decorative? | Decides whether copy may say "tap or scan", and whether "no QR code" must go | Product copy, FAQ, tap demo | The board makes no QR claim either way |
| 3 | **Flat print artwork**, card front **and back** (PDF/SVG/PNG ≥ 1600 px tall) | A sharp, exact 3D card. The back face is currently unknown, so the 3D card never rotates far enough to show it. | Hero, PDP | The derived front image, with rotation limited to ±28° |
| 4 | **Real photos of the physical products**: studio shots on a plain background, all three products, several angles and close-ups | "Beautiful product photography" that is verifiably the real product | Tiles, PDP gallery (currently 1 image per product) | Supplier renders, one per product |
| 5 | **Real in-situ photos**: the products on a real counter, table, salon desk or retail checkout, with the business's permission | The "Where it fits" section | Homepage, PDP | Board slots marked *"Photo needed"*. Only the plate render is used, labelled. |
| 6 | **Logo files**, if any exist (SVG preferred) | The header currently uses a text wordmark | Header, footer, favicon | Text wordmark "TapReview" in the site font |
| 7 | **A short real tap video** (phone tapping the real product and opening a review page) | Optional upgrade of the tap demonstration | Tap demo | Animated illustration, labelled |
| 8 | **Confirmation that the one Judge.me review** comes from a delivered order | Decides whether it may carry a "Verified buyer" label | Reviews | Shown without any verified label. The live Judge.me widget's label needs checking in the theme step. |
| 9 | **Owner approval of the calculator example values**: 1,000 customers/month, 50% offered; scenarios 5/20, 10/30 and 20/40 (% tap / % review) | These are illustrative only, not data | Calculator | Labelled "Example assumptions, not data" |
