// Verifies bundle comparisons against the live-price snapshot and against /products.json if present.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const T = require('../js/products.js');

test('bundle vs separate prices (snapshot 2026-12-04)', () => {
  assert.deepEqual(T.compare('two-card-pack'), { separately: 6598, bundle: 5999, diff: 599 });
  assert.deepEqual(T.compare('counter-starter'), { separately: 7598, bundle: 6999, diff: 599 });
  assert.deepEqual(T.compare('three-pack'), { separately: 9897, bundle: 8999, diff: 898 });
  assert.equal(T.compare('tap-card'), null);
});

test('snapshot matches live products.json when supplied', { skip: !process.env.PRODUCTS_JSON }, () => {
  const live = JSON.parse(fs.readFileSync(process.env.PRODUCTS_JSON, 'utf8')).products;
  for (const p of Object.values(T.P)) {
    const l = live.find(x => x.handle === p.handle);
    assert.ok(l, 'missing ' + p.handle);
    assert.equal(l.variants.length, 1);
    assert.equal(Math.round(Number(l.variants[0].price) * 100), p.cents, p.handle);
    assert.equal(l.variants[0].compare_at_price, null, 'no compare-at price on ' + p.handle);
  }
});
