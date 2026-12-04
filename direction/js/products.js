/* Product data for the direction board only.
   Snapshot of https://nis1yv-dw.myshopify.com/products.json taken 2026-12-04.
   In the Shopify theme, every value here comes from live product data (product.price, product.url, images).
   Prices are in cents so comparisons are exact. */
(function (root) {
  'use strict';
  var BASE = 'https://nis1yv-dw.myshopify.com/products/';
  var P = {
    'tap-card': {
      title: 'Tap Card', full: 'TapReview Smart Google Review Tap Card', cents: 3299, img: 'tap-card',
      handle: 'tapreview-nfc-google-review-tap-card', kind: 'core',
      for: 'Hand it to a customer, or keep it at the register.',
      vp: 'A slim NFC card your customers tap with their phone to open your Google review page.',
      form: 'Card', place: 'At the register, or handed to a customer after their visit',
      includes: ['1 × Tap Card, programmed with your Google review link before it ships']
    },
    'counter-stand': {
      title: 'Counter Stand', full: 'TapReview Smart Google Review Counter Stand', cents: 4299, img: 'counter-stand',
      handle: 'tapreview-nfc-google-review-counter-stand', kind: 'core',
      for: 'Stands upright at the counter or reception desk.',
      vp: 'An upright NFC stand for the counter or reception desk, where customers pay or wait.',
      form: 'Upright stand', place: 'On the counter or reception desk, where customers pay or wait',
      includes: ['1 × Counter Stand, programmed with your Google review link before it ships']
    },
    'table-plate': {
      title: 'Table Plate', full: 'TapReview Smart Google Review Table Plate', cents: 3799, img: 'table-plate',
      handle: 'tapreview-nfc-google-review-table-plate', kind: 'core',
      for: 'Lies flat on a table, counter or service station.',
      vp: 'A flat, adhesive-backed NFC plate for tables, café counters and service stations.',
      form: 'Flat plate, white, adhesive-backed', place: 'On a restaurant table, café counter or service station',
      includes: ['1 × Table Plate (white, adhesive-backed), programmed with your Google review link before it ships']
    },
    'two-card-pack': {
      title: 'Two-Card Pack', full: 'TapReview Two-Card Pack', cents: 5999, img: 'two-card-pack',
      handle: 'tapreview-two-card-pack-google-review-tap-cards-2-cards', kind: 'bundle',
      parts: [['tap-card', 2]], for: 'One card at the register, one wherever customers finish up.',
      vp: 'Two Tap Cards, both programmed to the link and business name you enter.',
      includes: ['2 × Tap Card, each programmed with your Google review link before it ships']
    },
    'counter-starter': {
      title: 'Counter Starter', full: 'TapReview Counter Starter', cents: 6999, img: 'counter-starter',
      handle: 'tapreview-counter-starter-google-review-counter-stand-tap-card', kind: 'bundle',
      parts: [['counter-stand', 1], ['tap-card', 1]], for: 'The stand stays at the register; the card goes where the stand can’t.',
      vp: 'A Counter Stand and a Tap Card, both programmed to your Google review link.',
      includes: ['1 × Counter Stand', '1 × Tap Card', 'Both programmed with your Google review link before they ship']
    },
    'three-pack': {
      title: 'Multi-Location 3-Pack', full: 'TapReview Multi-Location 3-Pack', cents: 8999, img: 'three-pack',
      handle: 'tapreview-multi-location-3-pack-google-review-tap-cards-3-cards', kind: 'bundle',
      parts: [['tap-card', 3]], for: 'Three cards, each programmed to a different location’s review link.',
      vp: 'Three Tap Cards. Each can be programmed to a different location’s Google review link.',
      includes: ['3 × Tap Card, each programmed to a location’s Google review link',
        'Enter your first location here; we email you for the others']
    }
  };
  function money(c) { return '$' + (c / 100).toFixed(2); }
  /* Sum of the component products at their own current prices, in cents. */
  function separately(key) {
    var p = P[key]; if (!p.parts) return null;
    return p.parts.reduce(function (s, x) { return s + P[x[0]].cents * x[1]; }, 0);
  }
  function compare(key) {
    var sep = separately(key); if (sep == null) return null;
    return { separately: sep, bundle: P[key].cents, diff: sep - P[key].cents };
  }
  var api = { P: P, money: money, separately: separately, compare: compare, BASE: BASE };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TRP = api;
})(typeof self !== 'undefined' ? self : this);
