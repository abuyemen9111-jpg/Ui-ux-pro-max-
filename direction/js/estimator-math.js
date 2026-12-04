/* TapReview review estimator: pure math, no DOM.
   Formulas (all percentages entered as 0–100):
     eligible = customers × offered%
     taps     = eligible  × tap%
     reviews  = taps      × review%      (per month)
     annual   = reviews   × 12
   Values are kept unrounded; only format() rounds, for display. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TREstimator = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var FIELDS = {
    customers: { label: 'Customers per month', min: 0, max: 1000000, integer: true },
    offered:   { label: 'Offered the tap',      min: 0, max: 100 },
    tap:       { label: 'Tap rate',             min: 0, max: 100 },
    review:    { label: 'Review rate',          min: 0, max: 100 }
  };

  /* Illustrative example values only, not data. The owner approves these before launch. */
  var EXAMPLE = {
    customers: 1000,
    offered: 50,
    scenarios: [
      { id: 'conservative', name: 'Conservative', tap: 5,  review: 20 },
      { id: 'moderate',     name: 'Moderate',     tap: 10, review: 30 },
      { id: 'optimistic',   name: 'Optimistic',   tap: 20, review: 40 }
    ]
  };

  /* Removes binary floating-point noise (e.g. 14.999999999999998 → 15). */
  function clean(v) { return Number(v.toPrecision(12)); }

  /* Parses user text into a number, or returns an error message. */
  function parse(field, raw) {
    var f = FIELDS[field];
    if (!f) throw new Error('Unknown field ' + field);
    var s = String(raw == null ? '' : raw).replace(/[\s,]/g, '').replace(/%$/, '');
    if (s === '') return { ok: false, error: 'Enter a number.' };
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return { ok: false, error: 'Use digits only.' };
    var v = Number(s);
    if (!isFinite(v)) return { ok: false, error: 'Use digits only.' };
    if (v < f.min) return { ok: false, error: 'Can’t be below ' + f.min + '.' };
    if (v > f.max) return { ok: false, error: f.integer ? 'Maximum is 1,000,000.' : 'Can’t be more than 100%.' };
    if (f.integer && v !== Math.floor(v)) return { ok: false, error: 'Use a whole number of customers.' };
    return { ok: true, value: v };
  }

  function estimate(i) {
    ['customers', 'offered', 'tap', 'review'].forEach(function (k) {
      var v = i[k], f = FIELDS[k];
      if (typeof v !== 'number' || !isFinite(v) || v < f.min || v > f.max || (f.integer && v !== Math.floor(v)))
        throw new RangeError(k + ' out of range: ' + v);
    });
    var eligible = clean(i.customers * i.offered / 100);
    var taps = clean(i.customers * i.offered * i.tap / 1e4);
    var reviews = clean(i.customers * i.offered * i.tap * i.review / 1e6);
    return { eligible: eligible, taps: taps, reviews: reviews, annual: clean(reviews * 12) };
  }

  /* Display rounding: 0 → "0"; >0 and <0.1 → "<0.1"; <10 → one decimal; else whole number with separators. */
  function format(v) {
    if (v === 0) return '0';
    if (v < 0.1) return '<0.1';
    var one = Math.round(clean(v) * 10) / 10;
    if (one < 10) return one.toFixed(1).replace(/\.0$/, '');
    return Math.round(clean(v)).toLocaleString('en-US');
  }

  return { FIELDS: FIELDS, EXAMPLE: EXAMPLE, parse: parse, estimate: estimate, format: format, clean: clean };
});
