// Functional tests for the direction board. BASE=http://localhost:8766 node QA/scripts/board-func.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8766';
const out = []; let fail = 0;
const ok = (id, cond, info = '') => { out.push(`${cond ? 'PASS' : 'FAIL'} ${id}${info ? '  ' + info : ''}`); if (!cond) fail++; };
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(BASE + '/home.html', { waitUntil: 'networkidle' });
  const txt = s => p.locator(s).first().innerText();
  const fillNum = async (k, v) => { await p.fill('#n-' + k, String(v)); };

  // Calculator defaults (example values): moderate 1000 × 50% × 10% × 30%
  ok('C01 default taps', await txt('#k-taps') === '50', await txt('#k-taps'));
  ok('C02 default reviews/mo', await txt('#k-rev') === '15');
  ok('C03 default reviews/yr', await txt('#k-year') === '180');
  ok('C04 chip says example', /example/i.test(await txt('#chip-t')));
  ok('C05 formula shown', (await txt('#m-1')).includes('1,000') && (await txt('#m-3')).includes('15'));
  // Change input → everything updates
  await fillNum('customers', 2000);
  ok('C06 customers 2,000 → taps 100', await txt('#k-taps') === '100');
  ok('C07 → reviews 30 / 360', await txt('#k-rev') === '30' && await txt('#k-year') === '360');
  ok('C08 chip switches to your assumptions', /your/i.test(await txt('#chip-t')));
  ok('C09 slider follows field', Number(await p.inputValue('#r-customers')) > 600);
  // Zero cases
  await fillNum('customers', 0); ok('C10 zero customers → 0', await txt('#k-rev') === '0' && await txt('#k-taps') === '0');
  await fillNum('customers', 1000); await fillNum('tap', 0); ok('C11 zero tap → 0 reviews', await txt('#k-rev') === '0');
  await fillNum('tap', 10); await fillNum('review', 0); ok('C12 zero review → taps stay 50', await txt('#k-rev') === '0' && await txt('#k-taps') === '50');
  // 100 % and fractions
  await fillNum('offered', 100); await fillNum('tap', 100); await fillNum('review', 100);
  ok('C13 100% → reviews = customers', await txt('#k-rev') === '1,000' && await txt('#k-year') === '12,000');
  await fillNum('customers', 300); await fillNum('offered', 33.3); await fillNum('tap', 0.7); await fillNum('review', 12.5);
  ok('C14 fractional → <0.1 reviews, 0.7 taps', await txt('#k-rev') === '<0.1' && await txt('#k-taps') === '0.7', `${await txt('#k-taps')} / ${await txt('#k-rev')}`);
  // Very large volume
  await fillNum('customers', '1,000,000'); await fillNum('offered', 100); await fillNum('tap', 100); await fillNum('review', 100);
  ok('C15 1,000,000 customers', await txt('#k-year') === '12,000,000');
  // Invalid entries hide results, show error, no stale numbers
  for (const [k, v] of [['customers', '-5'], ['customers', 'abc'], ['customers', '12.5'], ['customers', '1000001'], ['tap', '101'], ['review', '']]) {
    await fillNum(k, v);
    const vis = await p.isVisible('#results'), err = await p.isVisible('#e-' + k), inv = await p.getAttribute('#n-' + k, 'aria-invalid');
    ok(`C16 invalid ${k}="${v}"`, !vis && err && inv === 'true', await txt('#e-' + k));
    await fillNum(k, k === 'customers' ? 1000 : 50);
  }
  ok('C17 recovers after fixing input', await p.isVisible('#results') && !(await p.isVisible('#results-bad')));
  // Scenarios
  await p.click('#reset');
  await p.click('.scn button:nth-child(1)'); ok('C18 conservative 25 taps / 5 reviews', await txt('#k-taps') === '25' && await txt('#k-rev') === '5');
  ok('C19 sliders load scenario values', await p.inputValue('#n-tap') === '5' && await p.inputValue('#n-review') === '20');
  await p.click('[data-col="2"]'); ok('C20 chart click selects optimistic', await txt('#k-rev') === '40' && await p.getAttribute('.scn button:nth-child(3)', 'aria-pressed') === 'true');
  await fillNum('tap', 25); ok('C21 editing affects only current scenario', (await txt('[data-row="2"]')).includes('25%') && (await txt('[data-row="1"]')).includes('10%'));
  const rows = await p.$$eval('[data-row] td:nth-child(5)', t => t.map(x => x.textContent)); ok('C22 table rows', JSON.stringify(rows) === '["5","15","50"]', JSON.stringify(rows));
  const h = await p.$$eval('.bar-r', e => e.map(x => parseFloat(x.style.height))); const ht = await p.$$eval('.bar-t', e => e.map(x => parseFloat(x.style.height)));
  ok('C23 reviews bars ≤ taps bars', h.every((v, i) => v <= ht[i] + 1e-9), JSON.stringify([ht, h]));
  await p.click('#reset'); ok('C24 reset', await txt('#k-rev') === '15' && /example/i.test(await txt('#chip-t')) && await p.inputValue('#n-customers') === '1,000');
  // Keyboard on slider
  await p.focus('#r-offered'); await p.keyboard.press('ArrowRight');
  ok('C25 keyboard slider step', await p.inputValue('#n-offered') === '50.5');
  await p.click('#reset');
  ok('C26 disclaimer present', (await txt('.disc')).includes('isn’t a forecast or a guarantee'));

  // Tap demo: steps drive the scene
  await p.locator('[data-step-i="3"]').scrollIntoViewIfNeeded(); await p.evaluate(() => { const e = document.querySelector('[data-step-i="3"]'); scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight / 2 + e.offsetHeight / 2); });
  await p.waitForTimeout(400); ok('T01 scene follows step 3', await p.getAttribute('#scene', 'data-step') === '3');
  ok('T02 illustration label', /illustration/i.test(await txt('.scene-tag')));

  // Lineup + bundle comparisons from data
  const seps = await p.$$eval('#lineup-bundles .sep', e => e.map(x => x.textContent));
  ok('L01 bundle comparisons', seps.join('|').includes('$65.98') && seps.join('|').includes('$5.99 less') && seps.join('|').includes('$98.97') && seps.join('|').includes('$8.98 less'), seps.join(' | '));
  const prices = await p.$$eval('#lineup-core .price', e => e.map(x => x.textContent)); ok('L02 core prices', JSON.stringify(prices) === '["$42.99","$37.99","$32.99"]');
  { const t = (await p.locator('body').textContent()).toLowerCase(); ok('L03 no Express offered; policy wording present', !/(optional express|express is|express shipping|express available|\$15)/.test(t) && t.includes('we don’t offer express')); }
  ok('L04 no BrightLocal stats', !(await p.content()).includes('BrightLocal'));
  ok('L05 no “verified” label on the review', !/verified/i.test(await txt('#reviews .quote figcaption')));
  ok('L06 no QR claim', !/no qr|scan/i.test(await p.locator('main').innerText()));
  await p.click('#lineup-core .tile:nth-child(1) [data-add]'); await p.waitForURL(/product\.html\?p=counter-stand/);
  ok('L07 Choose → product page', p.url().includes('p=counter-stand'));

  // PDP: link fields → cart properties, soft validation, cart controls
  ok('P01 price from data', await txt('.buy .price') === '$42.99');
  await p.fill('#f-link', 'notalink'); await p.locator('#f-link').blur();
  ok('P02 malformed link warns', await p.isVisible('#f-link-w'));
  await p.click('#atc'); ok('P03 malformed link blocks add and focuses field', await p.evaluate(() => document.activeElement.id) === 'f-link' && !(await p.isVisible('#drawer.on')));
  await p.fill('#f-link', 'https://example.com/review'); await p.locator('#f-link').blur();
  ok('P04 non-Google link: soft warning only', (await txt('#f-link-w')).includes('confirm every link'));
  await p.fill('#f-link', 'https://g.page/r/ABC123/review'); await p.locator('#f-link').blur();
  ok('P05 Google link: no warning', !(await p.isVisible('#f-link-w')));
  await p.fill('#f-name', 'Test Café'); await p.click('[data-qd="1"]'); await p.click('#atc');
  await p.waitForSelector('#drawer.on');
  const line = await txt('#drawer .line'); ok('P06 cart shows properties', line.includes('Test Café') && line.includes('g.page/r/ABC123'), line.replace(/\n/g, ' '));
  ok('P07 qty 2 → $85.98', await txt('[data-sub]') === '$85.98');
  ok('P08 count badge', await txt('[data-count]') === '2');
  ok('P09 focus inside drawer', await p.evaluate(() => !!document.activeElement.closest('#drawer')));
  await p.click('#drawer [data-d="1"]'); ok('P10 increase → $128.97', await txt('[data-sub]') === '$128.97');
  await p.keyboard.press('Escape'); ok('P11 Escape closes cart', !(await p.isVisible('#drawer.on')));
  // Checkout without link is allowed
  await p.goto(BASE + '/product.html?p=three-pack'); await p.click('#atc'); await p.waitForSelector('#drawer.on');
  ok('P12 add without link allowed', (await txt('#drawer')).includes('send after checkout'));
  ok('P13 3-Pack comparison', (await txt('.buy .sep')).includes('$98.97') && (await txt('.buy .sep')).includes('$8.98 less'));
  await p.click('#drawer [data-rm="0"]'); await p.click('#drawer [data-rm="0"]');
  ok('P14 remove → empty', (await txt('#drawer .dr-b')).includes('empty') && await p.isDisabled('[data-checkout]'));
  await p.keyboard.press('Escape');
  // Tap Card 3D view + tilt
  await p.goto(BASE + '/product.html?p=tap-card'); await p.click('.thumbs .t3d');
  ok('P15 3D view opens', await p.isVisible('#gal-main .c3d-card'));
  await c.close();

  // Tilt (motion allowed, fine pointer)
  const c2 = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p2 = await c2.newPage();
  await p2.goto(BASE + '/home.html', { waitUntil: 'networkidle' });
  const before = await p2.$eval('.hero .c3d-card', e => getComputedStyle(e).transform);
  await p2.mouse.move(1300, 200, { steps: 8 }); await p2.waitForTimeout(900);
  const after = await p2.$eval('.hero .c3d-card', e => getComputedStyle(e).transform);
  ok('M01 3D card responds to pointer', before !== after);
  const ry = await p2.$eval('.hero .c3d-card', e => parseFloat(e.style.getPropertyValue('--ry')));
  ok('M02 rotation clamped (back face hidden)', Math.abs(ry) <= 28, 'ry=' + ry);
  // Mobile: sticky ATC + menu
  const c3 = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p3 = await c3.newPage();
  await p3.goto(BASE + '/product.html?p=counter-stand'); ok('S01 sticky bar hidden at top', !(await p3.evaluate(() => document.querySelector('.sticky-atc').classList.contains('on'))));
  await p3.evaluate(() => scrollTo(0, 2000)); await p3.waitForTimeout(400);
  ok('S02 sticky bar shows after scroll', await p3.evaluate(() => document.querySelector('.sticky-atc').classList.contains('on')));
  await p3.goto(BASE + '/home.html'); await p3.click('.menu-b'); ok('S03 mobile menu opens', await p3.isVisible('#mnav.on'));
  await p3.click('#mnav a[href="#calculator"]'); await p3.waitForTimeout(500); ok('S04 menu link closes menu', !(await p3.isVisible('#mnav.on')));
  // Board palette switch reaches iframes
  await p2.goto(BASE + '/index.html', { waitUntil: 'networkidle' });
  await p2.click('[data-pal="cobalt"] button'); await p2.waitForTimeout(300);
  const pals = await Promise.all(p2.frames().filter(f => f !== p2.mainFrame()).map(f => f.evaluate(() => document.documentElement.dataset.palette)));
  ok('B01 palette switch updates all previews', pals.length === 4 && pals.every(x => x === 'cobalt'), JSON.stringify(pals));
  await p2.click('[data-pal="obsidian"] button');
  ok('Z01 no JS errors', errs.length === 0, errs.join(';'));
  console.log(out.join('\n')); console.log(`\n${out.length - fail}/${out.length} PASS`);
  await b.close(); process.exit(fail ? 1 : 0);
})();
