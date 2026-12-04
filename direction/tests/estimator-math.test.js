// Run: node --test direction/tests/
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../js/estimator-math.js');

const est = (customers, offered, tap, review) => E.estimate({ customers, offered, tap, review });

test('worked example: 2,000 × 50% × 10% × 30%', () => {
  assert.deepEqual(est(2000, 50, 10, 30), { eligible: 1000, taps: 100, reviews: 30, annual: 360 });
});

test('example defaults per scenario', () => {
  const c = E.EXAMPLE.customers, o = E.EXAMPLE.offered;
  const r = E.EXAMPLE.scenarios.map(s => est(c, o, s.tap, s.review));
  assert.deepEqual(r.map(x => x.taps), [25, 50, 100]);
  assert.deepEqual(r.map(x => x.reviews), [5, 15, 40]);
  assert.deepEqual(r.map(x => x.annual), [60, 180, 480]);
});

test('zero customers / zero tap / zero review / zero offered → zero reviews', () => {
  assert.equal(est(0, 50, 10, 30).reviews, 0);
  assert.equal(est(1000, 50, 0, 30).reviews, 0);
  assert.equal(est(1000, 50, 10, 0).reviews, 0);
  assert.equal(est(1000, 0, 10, 30).taps, 0);
  assert.equal(est(1000, 50, 10, 0).taps, 50, 'taps unaffected by review rate');
});

test('100% everywhere: every customer taps and reviews', () => {
  assert.deepEqual(est(1234, 100, 100, 100), { eligible: 1234, taps: 1234, reviews: 1234, annual: 14808 });
});

test('reviews never exceed taps, taps never exceed eligible', () => {
  for (let i = 0; i < 2000; i++) {
    const r = est(Math.floor(Math.random() * 1e6), Math.random() * 100, Math.random() * 100, Math.random() * 100);
    assert.ok(r.taps <= r.eligible + 1e-9 && r.reviews <= r.taps + 1e-9);
  }
});

test('fractional percentages, no float noise', () => {
  const r = est(300, 33.3, 0.7, 12.5);
  assert.equal(r.eligible, 99.9);
  assert.equal(r.taps, 0.6993);
  assert.equal(r.reviews, 0.0874125);
  assert.equal(est(10, 10, 10, 30).reviews, 0.03); // 0.1*0.3 is 0.030000000000000002 in raw floats
});

test('very large volume: 1,000,000 customers is exact', () => {
  assert.deepEqual(est(1000000, 100, 100, 100).annual, 12000000);
  assert.equal(est(1000000, 37.5, 12.3, 41.7).reviews, 19234.125);
});

test('linear in customers', () => {
  const a = est(1000, 40, 8, 25).reviews;
  assert.equal(E.clean(est(10000, 40, 8, 25).reviews), E.clean(a * 10));
});

test('estimate() rejects out-of-range values', () => {
  assert.throws(() => est(-1, 50, 10, 30), RangeError);
  assert.throws(() => est(10.5, 50, 10, 30), RangeError);
  assert.throws(() => est(100, 101, 10, 30), RangeError);
  assert.throws(() => est(100, 50, NaN, 30), RangeError);
  assert.throws(() => est(1000001, 50, 10, 30), RangeError);
});

test('parse(): valid inputs', () => {
  assert.deepEqual(E.parse('customers', '1,500'), { ok: true, value: 1500 });
  assert.deepEqual(E.parse('customers', ' 0 '), { ok: true, value: 0 });
  assert.deepEqual(E.parse('tap', '12.5%'), { ok: true, value: 12.5 });
  assert.deepEqual(E.parse('review', '.5'), { ok: true, value: 0.5 });
  assert.deepEqual(E.parse('offered', '100'), { ok: true, value: 100 });
});

test('parse(): invalid inputs give a message', () => {
  for (const [f, v] of [['customers', ''], ['customers', 'abc'], ['customers', '-5'], ['customers', '12.5'],
    ['customers', '1000001'], ['tap', '100.1'], ['tap', '-0.1'], ['review', '1e3'], ['offered', '5..2'], ['tap', null]]) {
    const r = E.parse(f, v);
    assert.equal(r.ok, false, `${f}=${v}`);
    assert.ok(r.error.length > 0);
  }
});

test('format(): display rounding', () => {
  assert.equal(E.format(0), '0');
  assert.equal(E.format(0.04), '<0.1');
  assert.equal(E.format(0.0874125), '<0.1');
  assert.equal(E.format(0.1), '0.1');
  assert.equal(E.format(4.45), '4.5');
  assert.equal(E.format(5), '5');
  assert.equal(E.format(9.96), '10');   // rounds up past 10: no "10.0"
  assert.equal(E.format(15), '15');
  assert.equal(E.format(1234.5), '1,235');
  assert.equal(E.format(12000000), '12,000,000');
});
