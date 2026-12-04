/* Review Growth Calculator UI. All math comes from estimator-math.js (unit-tested). */
(function () {
  'use strict';
  var root = document.getElementById('calc'); if (!root) return;
  var E = window.TREstimator, $ = function (s) { return root.querySelector(s); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var st = { customers: E.EXAMPLE.customers, offered: E.EXAMPLE.offered, sc: clone(E.EXAMPLE.scenarios), cur: 1, bad: {} };

  /* Customers slider is logarithmic (0 and 10 → 100,000); the number field accepts up to 1,000,000. */
  var LOGMAX = 5;
  function toSlider(k, v) { if (k !== 'customers') return v; return v <= 0 ? 0 : Math.min(1000, Math.log10(Math.max(1, v)) / LOGMAX * 1000); }
  function fromSlider(k, p) {
    if (k !== 'customers') return Math.round(p * 10) / 10;
    if (p <= 0) return 0; var v = Math.pow(10, p / 1000 * LOGMAX), m = Math.pow(10, Math.max(0, Math.floor(Math.log10(v)) - 1));
    return Math.round(v / m) * m;   // two significant figures
  }
  function get(k) { return k === 'customers' || k === 'offered' ? st[k] : st.sc[st.cur][k]; }
  function set(k, v) { if (k === 'customers' || k === 'offered') st[k] = v; else st.sc[st.cur][k] = v; }
  function showNum(k, v) { return k === 'customers' ? v.toLocaleString('en-US') : String(v); }
  function paint(r, v) { var p = (toSlider(r.dataset.k, v) - r.min) / (r.max - r.min) * 100; r.style.setProperty('--p', p + '%'); r.setAttribute('aria-valuetext', showNum(r.dataset.k, v) + (r.dataset.k === 'customers' ? ' customers' : ' percent')); }

  var KEYS = ['customers', 'offered', 'tap', 'review'];
  function fill() {
    KEYS.forEach(function (k) {
      var r = $('#r-' + k), n = $('#n-' + k), v = get(k);
      r.value = toSlider(k, v); paint(r, v); n.value = showNum(k, v);
      n.closest('.num').classList.remove('bad'); n.removeAttribute('aria-invalid'); $('#e-' + k).hidden = true; delete st.bad[k];
    });
  }

  /* Number tween; exact final value; instant under reduced motion. */
  var shown = {};
  function tween(el, to) {
    var id = el.id, from = shown[id] == null ? to : shown[id]; shown[id] = to;
    if (reduce.matches || from === to) { el.textContent = E.format(to); return; }
    var t0 = performance.now(), d = 450;
    (function f(t) { var k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3);
      el.textContent = k < 1 ? E.format(E.clean(from + (to - from) * e)) : E.format(to);
      if (k < 1 && shown[id] === to) requestAnimationFrame(f); })(t0);
  }

  var liveT;
  function render() {
    var bad = Object.keys(st.bad).length > 0;
    root.classList.toggle('is-bad', bad);
    $('#results').hidden = bad; $('#results-bad').hidden = !bad;
    if (bad) return;
    var cur = st.sc[st.cur];
    var r = E.estimate({ customers: st.customers, offered: st.offered, tap: cur.tap, review: cur.review });
    tween($('#k-taps'), r.taps); tween($('#k-rev'), r.reviews); tween($('#k-year'), r.annual);
    $('#k-per100').textContent = E.format(cur.review);
    $('#m-1').innerHTML = '<b>' + st.customers.toLocaleString('en-US') + '</b> customers × <b>' + st.offered + '%</b> offered = <b>' + E.format(r.eligible) + '</b> eligible';
    $('#m-2').innerHTML = '<b>' + E.format(r.eligible) + '</b> × <b>' + cur.tap + '%</b> tap = <b>' + E.format(r.taps) + '</b> taps';
    $('#m-3').innerHTML = '<b>' + E.format(r.taps) + '</b> × <b>' + cur.review + '%</b> review = <b>' + E.format(r.reviews) + '</b> reviews a month';
    $('#m-4').innerHTML = '<b>' + E.format(r.reviews) + '</b> × 12 = <b>' + E.format(r.annual) + '</b> a year <span>(calculated before rounding)</span>';

    var all = st.sc.map(function (s) { return E.estimate({ customers: st.customers, offered: st.offered, tap: s.tap, review: s.review }); });
    var max = Math.max.apply(null, all.map(function (x) { return x.taps; })) || 1;
    st.sc.forEach(function (s, i) {
      var col = root.querySelector('[data-col="' + i + '"]');
      col.setAttribute('aria-pressed', i === st.cur);
      col.querySelector('.bar-t').style.height = (all[i].taps / max * 100) + '%';
      col.querySelector('.bar-r').style.height = (all[i].reviews / max * 100) + '%';
      col.setAttribute('aria-label', s.name + ': ' + E.format(all[i].taps) + ' taps, ' + E.format(all[i].reviews) + ' reviews a month. Show this scenario.');
      root.querySelector('[data-lab="' + i + '"]').innerHTML = '<b>' + s.name + '</b>' + E.format(all[i].taps) + ' taps · ' + E.format(all[i].reviews) + ' reviews';
      var row = root.querySelector('[data-row="' + i + '"]');
      row.className = i === st.cur ? 'cur' : '';
      row.innerHTML = '<td>' + s.name + '</td><td>' + s.tap + '%</td><td>' + s.review + '%</td><td>' + E.format(all[i].taps) + '</td><td>' + E.format(all[i].reviews) + '</td><td>' + E.format(all[i].annual) + '</td>';
    });
    $$('.scn button').forEach(function (b, i) { b.setAttribute('aria-pressed', i === st.cur); });

    var isEx = st.customers === E.EXAMPLE.customers && st.offered === E.EXAMPLE.offered &&
      st.sc.every(function (s, i) { return s.tap === E.EXAMPLE.scenarios[i].tap && s.review === E.EXAMPLE.scenarios[i].review; });
    $('#chip-t').textContent = isEx ? 'Example assumptions · not data' : 'Your assumptions · estimate';
    clearTimeout(liveT);
    liveT = setTimeout(function () {
      $('#calc-live').textContent = cur.name + ' scenario: about ' + E.format(r.taps) + ' taps and ' + E.format(r.reviews) + ' reviews a month, ' + E.format(r.annual) + ' a year. Estimate only.';
    }, 700);
  }
  function $$(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }

  KEYS.forEach(function (k) {
    var r = $('#r-' + k), n = $('#n-' + k), e = $('#e-' + k);
    r.addEventListener('input', function () {
      var v = fromSlider(k, +r.value); set(k, v); paint(r, v); n.value = showNum(k, v);
      n.closest('.num').classList.remove('bad'); n.removeAttribute('aria-invalid'); e.hidden = true; delete st.bad[k]; render();
    });
    n.addEventListener('input', function () {
      var p = E.parse(k, n.value);
      if (p.ok) { set(k, p.value); r.value = toSlider(k, p.value); paint(r, p.value); delete st.bad[k]; e.hidden = true; n.removeAttribute('aria-invalid'); n.closest('.num').classList.remove('bad'); }
      else { st.bad[k] = 1; e.textContent = p.error; e.hidden = false; n.setAttribute('aria-invalid', 'true'); n.closest('.num').classList.add('bad'); }
      render();
    });
    n.addEventListener('blur', function () { if (!st.bad[k]) n.value = showNum(k, get(k)); });
  });
  function pick(i) { if (Object.keys(st.bad).length) return; st.cur = i; fill(); render(); }
  $$('.scn button').forEach(function (b, i) { b.addEventListener('click', function () { pick(i); }); });
  $$('[data-col]').forEach(function (c) { c.addEventListener('click', function () { pick(+c.dataset.col); }); });
  $('#reset').addEventListener('click', function () {
    st.customers = E.EXAMPLE.customers; st.offered = E.EXAMPLE.offered; st.sc = clone(E.EXAMPLE.scenarios); st.cur = 1; st.bad = {};
    fill(); render(); $('#calc-live').textContent = 'Reset to the example assumptions.';
  });
  fill(); render();
})();
