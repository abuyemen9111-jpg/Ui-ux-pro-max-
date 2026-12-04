// Direction board QA: horizontal overflow, console errors, touch targets, axe-core (WCAG 2.2 AA) per palette.
// Usage: AXE=/path/to/axe.min.js BASE=http://localhost:8766 OUT=/tmp/shots node QA/scripts/board-qa.js
const { chromium } = require('playwright');
const fs = require('fs');
const AXE = fs.readFileSync(process.env.AXE, 'utf8');
const BASE = process.env.BASE || 'http://localhost:8766';
const OUT = process.env.OUT || '.';
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const pages = ['home.html', 'product.html?p=counter-stand', 'product.html?p=tap-card', 'product.html?p=three-pack', 'index.html'];
const palettes = ['obsidian', 'cobalt', 'porcelain'];
let fails = 0;
(async () => {
  const b = await chromium.launch();
  for (const pg of pages) for (const w of widths) {
    const axeRun = (w === 390 || w === 1440) && pg !== 'index.html';
    for (const pal of axeRun ? palettes : ['obsidian']) {
      const c = await b.newContext({ viewport: { width: w, height: w < 800 ? 844 : 900 }, isMobile: w < 800, hasTouch: w < 800, reducedMotion: 'reduce' });
      const p = await c.newPage(); const errs = [];
      p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
      const sep = pg.includes('?') ? '&' : '?';
      await p.goto(`${BASE}/${pg}${sep}palette=${pal}`, { waitUntil: 'networkidle' });
      await p.waitForTimeout(250);
      const r = await p.evaluate(() => {
        scrollTo(400, 0); const sx = scrollX; scrollTo(0, 0);
        const small = [...document.querySelectorAll('a,button,input,summary,select')].filter(e => {
          const q = e.getBoundingClientRect(); if (!q.width || e.closest('[hidden],.drawer,.mnav,.sticky-atc,.sr')) return false;
          if (e.matches('p a,li a,td a,.crumbs a,.tlink,.skip,input[type=range]')) return false;
          return q.height < 24 || q.width < 24;
        }).map(e => (e.getAttribute('aria-label') || e.textContent.trim()).slice(0, 24));
        const ids = [...document.querySelectorAll('[id]')].map(e => e.id); const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
        return { sx, small, dup };
      });
      let ax = [];
      if (axeRun) {
        // reveal everything so axe sees final colours
        await p.evaluate(() => document.querySelectorAll('.rv').forEach(e => e.classList.add('in')));
        await p.addScriptTag({ content: AXE });
        ax = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }))
          .violations.map(v => `${v.id}(${v.impact}) x${v.nodes.length}: ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(' | ')}`));
      }
      const bad = r.sx > 0 || r.small.length || r.dup.length || errs.length || ax.length;
      if (bad) fails++;
      console.log(`${bad ? 'FAIL' : 'PASS'} ${pg.padEnd(30)} ${String(w).padStart(4)} ${pal.padEnd(9)}` +
        (r.sx ? ` hscroll=${r.sx}` : '') + (r.small.length ? ` small=${JSON.stringify(r.small)}` : '') + (r.dup.length ? ` dupIds=${r.dup}` : '') +
        (errs.length ? ` errors=${JSON.stringify(errs)}` : '') + (ax.length ? `\n     axe: ${ax.join('\n     axe: ')}` : '') + (axeRun ? ' [axe]' : ''));
      await c.close();
    }
  }
  console.log(fails ? `\n${fails} failing runs` : '\nAll runs pass');
  await b.close();
  process.exit(fails ? 1 : 0);
})();
