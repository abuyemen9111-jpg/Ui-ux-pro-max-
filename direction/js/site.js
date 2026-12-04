/* Shared behaviour: palette, header, mobile nav, reveal, 3D card, tap demo, lineup, cart, PDP. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

  /* Palette: ?palette=, else the board's saved choice; the board iframe parent can switch it live. */
  var PALS = ['obsidian', 'cobalt', 'porcelain'];
  function setPalette(p) { if (PALS.indexOf(p) > -1) document.documentElement.dataset.palette = p; }
  var qp = new URLSearchParams(location.search).get('palette');
  try { setPalette(qp || localStorage.getItem('tr-palette') || 'obsidian'); } catch (e) { setPalette(qp || 'obsidian'); }
  addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.palette) setPalette(e.data.palette); });
  addEventListener('storage', function (e) { if (e.key === 'tr-palette') setPalette(e.newValue); });

  /* Header: stage-coloured over the dark hero, solid once scrolled past it. */
  var hdr = $('.hdr'), heroEl = $('[data-hero]');
  function hdrState() {
    if (!hdr) return;
    var past = !heroEl || heroEl.getBoundingClientRect().bottom < 70;
    hdr.classList.toggle('solid', past || window.scrollY > 4 && !heroEl);
    hdr.classList.toggle('on-stage', !past && window.scrollY > 4);
  }
  var ticking = false;
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; hdrState(); sticky(); }); } }, { passive: true });
  hdrState();

  /* Mobile nav */
  var mnav = $('#mnav'), mb = $('.menu-b');
  function nav(open) {
    if (!mnav) return;
    mnav.classList.toggle('on', open); mnav.inert = !open; mb.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('a', mnav).focus(); else mb.focus();
  }
  if (mnav) {
    mnav.inert = true;
    mb.addEventListener('click', function () { nav(true); });
    $('.x', mnav).addEventListener('click', function () { nav(false); });
    $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { nav(false); }); });
  }
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (mnav && mnav.classList.contains('on')) nav(false); if (drawer && drawer.classList.contains('on')) cart(false); } });

  /* Reveal on scroll (once). */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else $$('.rv').forEach(function (el) { el.classList.add('in'); });

  /* 3D card: pointer tilt on fine pointers only. Rotation is clamped so the (unknown) back face is never shown. */
  function initTilt() { $$('[data-card3d]:not([data-ready])').forEach(function (box) {
    box.dataset.ready = '1';
    var card = $('.c3d-card', box), zone = box.closest('[data-tilt-zone]') || box;
    if (!card || reduce.matches || !matchMedia('(pointer:fine)').matches) return;
    var base = { rx: 8, ry: -22 }, cur = { rx: 8, ry: -22 }, tgt = { rx: 8, ry: -22 }, raf = 0;
    function loop() {
      cur.rx += (tgt.rx - cur.rx) * 0.08; cur.ry += (tgt.ry - cur.ry) * 0.08;
      card.style.setProperty('--rx', cur.rx.toFixed(2) + 'deg'); card.style.setProperty('--ry', cur.ry.toFixed(2) + 'deg');
      card.style.setProperty('--sx', (60 - (cur.ry - base.ry) * 2.2).toFixed(1) + '%');
      if (Math.abs(tgt.rx - cur.rx) + Math.abs(tgt.ry - cur.ry) > 0.02) raf = requestAnimationFrame(loop); else raf = 0;
    }
    zone.addEventListener('pointermove', function (e) {
      var r = zone.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      tgt.ry = Math.max(-28, Math.min(28, base.ry + x * 34)); tgt.rx = Math.max(-14, Math.min(18, base.rx - y * 18));
      card.classList.add('live'); if (!raf) raf = requestAnimationFrame(loop);
    });
    zone.addEventListener('pointerleave', function () { tgt.rx = base.rx; tgt.ry = base.ry; if (!raf) raf = requestAnimationFrame(loop); });
  }); }
  initTilt(); window.TRTilt = initTilt;

  /* Tap demonstration: the step in view drives the scene; step buttons work by keyboard too. */
  var scene = $('#scene'), steps = $$('[data-step-i]');
  if (scene && steps.length) {
    var setStep = function (i) {
      scene.dataset.step = i;
      steps.forEach(function (s) { var on = +s.dataset.stepI === i; s.classList.toggle('on', on); });
      var lab = $('#scene-live'); if (lab) lab.textContent = 'Step ' + i + ' of 4: ' + $('h3', steps[i - 1]).textContent;
    };
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setStep(+e.target.dataset.stepI); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { so.observe(s); });
    setStep(1);
  }

  /* Lineup tiles (home). In Liquid these render server-side from live product data. */
  function tile(key, big) {
    var p = TRP.P[key], cmp = TRP.compare(key), url = 'product.html?p=' + key + location.search.replace(/^\?/, '&').replace(/&p=[^&]*/, '');
    var sep = cmp ? '<p class="sep">Bought separately: ' + TRP.money(cmp.separately) + '. This pack: <b>' + TRP.money(cmp.bundle) +
      '</b>, ' + TRP.money(cmp.diff) + ' less.</p>' : '';
    var inc = p.kind === 'bundle' ? '<ul class="inc">' + p.includes.slice(0, p.parts.length).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '';
    return '<article class="tile rv"><div class="tile-img"><img src="img/' + p.img + '-640.webp" srcset="img/' + p.img + '-640.webp 640w, img/' + p.img +
      '.webp 1200w" sizes="(min-width:1000px) ' + (big ? '33vw' : '18vw') + ', (min-width:640px) 50vw, 100vw" width="640" height="640" loading="lazy" decoding="async" alt="' +
      esc(p.full) + ', supplier product image"></div><div class="tile-b"><span class="kicker">' + (p.kind === 'core' ? esc(p.form) : 'Bundle') + '</span><h3><a href="' + url + '">' +
      esc(p.title) + '</a></h3><p class="for">' + esc(p.for) + '</p>' + inc + sep + '<div class="row"><span class="price">' + TRP.money(p.cents) +
      '</span><button class="btn b-ink" type="button" data-add="' + key + '">Choose<span class="sr"> ' + esc(p.title) + '</span><span class="arr" aria-hidden="true">→</span></button></div></div></article>';
  }
  var core = $('#lineup-core'), bun = $('#lineup-bundles');
  if (core) core.innerHTML = ['counter-stand', 'table-plate', 'tap-card'].map(function (k) { return tile(k, true); }).join('');
  if (bun) bun.innerHTML = ['two-card-pack', 'counter-starter', 'three-pack'].map(function (k) { return tile(k, true); }).join('');
  /* "Choose" opens the product page: the review link and business name are entered there. */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b) return;
    location.href = b.closest('.tile').querySelector('h3 a').href;
  });
  $$('.rv').forEach(function (el) { if (io && !el.classList.contains('in')) io.observe(el); });

  /* Cart (prototype): stored locally. In Shopify this is the theme's native cart drawer and /cart/add.js. */
  var drawer = $('#drawer'), scrim = $('#scrim'), lastFocus = null;
  function load() { try { return JSON.parse(localStorage.getItem('tr-cart') || '[]'); } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem('tr-cart', JSON.stringify(c)); } catch (e) {} render(); }
  function render() {
    var c = load(), n = c.reduce(function (s, l) { return s + l.q; }, 0);
    $$('[data-count]').forEach(function (el) { el.textContent = n; el.hidden = !n; });
    if (!drawer) return;
    var body = $('.dr-b', drawer), sub = c.reduce(function (s, l) { return s + l.q * TRP.P[l.k].cents; }, 0);
    body.innerHTML = c.length ? c.map(function (l, i) {
      var p = TRP.P[l.k];
      return '<div class="line"><img src="img/' + p.img + '-640.webp" width="72" height="72" alt=""><div><b>' + esc(p.title) + '</b><div class="props">Business name: ' +
        (l.name ? esc(l.name) : '<em>send after checkout</em>') + '<br>Google review link: ' + (l.link ? esc(l.link) : '<em>send after checkout</em>') +
        '</div><div class="ctl2"><button type="button" data-q="' + i + '" data-d="-1" aria-label="Decrease quantity of ' + esc(p.title) + '">−</button><span aria-live="polite">' + l.q +
        '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="Increase quantity of ' + esc(p.title) + '">+</button><button type="button" class="rm" data-rm="' + i + '">Remove</button></div></div><span class="price">' +
        TRP.money(l.q * p.cents) + '</span></div>';
    }).join('') : '<p class="empty">Your cart is empty.</p>';
    $('[data-sub]', drawer).textContent = TRP.money(sub);
    $('[data-checkout]', drawer).disabled = !c.length;
  }
  function cart(open) {
    if (!drawer) return;
    if (open) lastFocus = document.activeElement;
    drawer.classList.toggle('on', open); scrim.classList.toggle('on', open); drawer.inert = !open;
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) $('.dr-h button', drawer).focus(); else if (lastFocus) lastFocus.focus();
  }
  if (drawer) {
    drawer.inert = true;
    $$('[data-cart]').forEach(function (b) { b.addEventListener('click', function () { cart(true); }); });
    $('.dr-h button', drawer).addEventListener('click', function () { cart(false); });
    scrim.addEventListener('click', function () { cart(false); });
    drawer.addEventListener('click', function (e) {
      var c = load(), t = e.target;
      if (t.dataset.q) { var l = c[+t.dataset.q]; l.q = Math.max(1, Math.min(99, l.q + +t.dataset.d)); save(c); }
      if (t.dataset.rm) { c.splice(+t.dataset.rm, 1); save(c); $('.dr-h button', drawer).focus(); }
    });
    $('[data-checkout]', drawer).addEventListener('click', function () {
      alert('Prototype: checkout is Shopify’s own and is not part of this board. In the theme this button goes to /checkout.');
    });
  }
  render();
  window.TRCart = { add: function (k, q, name, link) {
    var c = load(), ex = c.filter(function (l) { return l.k === k && l.name === name && l.link === link; })[0];
    if (ex) ex.q = Math.min(99, ex.q + q); else c.push({ k: k, q: q, name: name, link: link });
    save(c); cart(true);
  } };

  /* Sticky add-to-cart (PDP, mobile): shows once the main button scrolls away. */
  var sbar = $('.sticky-atc'), mainAtc = $('#atc');
  function sticky() { if (sbar && mainAtc) { var on = mainAtc.getBoundingClientRect().bottom < 0; sbar.classList.toggle('on', on); sbar.inert = !on; } }
  if (sbar) { sbar.inert = true; sticky(); }
})();
