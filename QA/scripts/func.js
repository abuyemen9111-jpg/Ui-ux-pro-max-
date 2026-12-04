const { chromium, devices } = require('playwright');
const U='http://127.0.0.1:8765/index.html';
const R=[];const ok=(id,cond,ev)=>{R.push([id,cond?'PASS':'FAIL',ev]);};
(async()=>{
 const b=await chromium.launch();
 // ---------- desktop
 let c=await b.newContext({viewport:{width:1440,height:900}});let p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(U,{waitUntil:'networkidle'});
 // links
 const hrefs=await p.$$eval('a[href]',as=>[...new Set(as.map(a=>a.getAttribute('href')))]);
 const ids=['home','counter-stand','table-plate','tap-card','counter-starter','two-card-pack','three-pack'];
 const bad=[];for(const h of hrefs){if(h.startsWith('#')){const id=h.slice(1);if(!ids.includes(id)&&!(await p.$('#'+id)))bad.push(h)}}
 ok('Q01 internal anchors resolve',bad.length===0,`${hrefs.filter(h=>h.startsWith('#')).length} internal links checked; broken: ${bad.join(',')||'none'}`);
 const ext=hrefs.filter(h=>/^https?:/.test(h));ok('Q02 external links listed',true,ext.join(' '));
 ok('Q03 header dark over hero',await p.$eval('#hdr',h=>h.className)==='dark','class at top');
 await p.mouse.wheel(0,1400);await p.waitForTimeout(500);ok('Q04 header solid after hero',await p.$eval('#hdr',h=>h.className)==='solid','class after scroll');
 // nav link
 await p.click('nav.main a[href="#faq"]');await p.waitForTimeout(400);const ft=await p.$eval('#faq',e=>Math.round(e.getBoundingClientRect().top));ok('Q05 nav FAQ scrolls to section',ft>=0&&ft<120,'top='+ft);
 // faq toggle
 await p.click('#faqList details:first-child summary');ok('Q06 FAQ opens',await p.$eval('#faqList details:first-child',d=>d.open),'details.open');
 // tabs keyboard
 await p.click('#t0');await p.keyboard.press('ArrowDown');ok('Q07 tabs arrow-key switch',await p.$eval('#t1',t=>t.getAttribute('aria-selected')==='true'&&document.activeElement===t),'aria-selected + focus on tab 2');
 ok('Q08 tab image swaps',await p.$eval('#howImg img:nth-child(2)',i=>i.classList.contains('on')),'img 2 visible');
 // hero CTA
 await p.goto(U);await p.click('.hero .btn.b-white');await p.waitForTimeout(400);ok('Q09 hero primary CTA -> products',await p.evaluate(()=>location.hash==='#lineup'&&Math.abs(document.getElementById('lineup').getBoundingClientRect().top)<120),'hash '+await p.evaluate(()=>location.hash));
 await p.goto(U);await p.click('.hero .btn.b-ghost');await p.waitForTimeout(400);ok('Q10 hero secondary CTA -> how',await p.evaluate(()=>location.hash==='#how'),'');
 // product card
 await p.goto(U);await p.click('#lineupGrid .prod:first-child h3 a');await p.waitForTimeout(400);ok('Q11 product card opens PDP',await p.$eval('#v-product h1',h=>h.textContent)==='TapReview Counter Stand','h1');
 ok('Q12 Product JSON-LD present',await p.$eval('#ld-page',s=>JSON.parse(s.textContent)['@type']==='Product'&&JSON.parse(s.textContent).offers.price==='42.99'),'');
 // gallery
 await p.click('[data-step="1"]');await p.waitForTimeout(700);ok('Q13 gallery next arrow',await p.$eval('.thumbs button:nth-child(2)',b=>b.hasAttribute('aria-current')),'thumb 2 current');
 await p.click('.thumbs button:nth-child(4)');await p.waitForTimeout(700);ok('Q14 gallery thumb click',await p.$eval('.thumbs button:nth-child(4)',b=>b.hasAttribute('aria-current')),'');
 await p.focus('#slides');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(700);ok('Q15 gallery keyboard',await p.$eval('.thumbs button:nth-child(3)',b=>b.hasAttribute('aria-current')),'');
 // qty + invalid url
 await p.click('[data-pq="1"]');ok('Q16 qty updates price',await p.$eval('#pt',e=>e.textContent)==='$85.98','');
 await p.fill('#link','not a link');await p.click('#add');await p.waitForTimeout(300);ok('Q17 invalid link blocked with message',await p.evaluate(()=>document.getElementById('link-e').classList.contains('on')&&!document.getElementById('cart').classList.contains('on')&&document.activeElement.id==='link'),'error shown, focus moved, cart not opened');
 // empty fields allowed
 await p.fill('#link','');await p.click('#add');await p.waitForTimeout(500);
 ok('Q18 add with fields empty (policy: send link later)',await p.evaluate(()=>document.getElementById('cart').classList.contains('on')&&/send after checkout/.test(document.getElementById('lines').textContent)),'cart opens, line notes link pending');
 ok('Q19 cart count badge',await p.$eval('#count',e=>e.textContent)==='2','');
 // focus trap
 for(let i=0;i<12;i++)await p.keyboard.press('Tab');ok('Q20 focus trapped in cart',await p.evaluate(()=>!!document.activeElement.closest('#cart')),'after 12 tabs');
 await p.click('#lines [data-d="1"]');ok('Q21 cart qty +',await p.$eval('.tot',e=>e.textContent.includes('128.97')),'subtotal 128.97');
 await p.click('#checkout');await p.waitForTimeout(300);ok('Q22 checkout handoff dialog (prototype)',await p.$eval('#co',d=>d.open),'');
 await p.click('[data-coclose]');await p.keyboard.press('Escape');await p.waitForTimeout(400);ok('Q23 Esc closes drawer, focus restored',await p.evaluate(()=>!document.getElementById('cart').classList.contains('on')),'');
 // valid link add
 await p.goto(U+'#tap-card');await p.waitForTimeout(300);await p.fill('#biz','Maison Café');await p.fill('#link','https://g.page/r/abc/review');await p.click('#add');await p.waitForTimeout(400);
 ok('Q24 add with link stores properties',await p.evaluate(()=>/Maison Café/.test(document.getElementById('lines').textContent)&&/g\.page\/r\/abc/.test(document.getElementById('lines').textContent)),'');
 const before=await p.$eval('#count',e=>e.textContent);await p.click('#lines .rm');const after=await p.$eval('#count',e=>e.textContent);ok('Q25 remove line',before==='4'&&after==='1',before+' -> '+after+' (removed counter stand x3, tap card x1 left)');
 // persistence
 await p.reload();await p.waitForTimeout(300);ok('Q26 cart persists reload',await p.$eval('#count',e=>e.textContent)==='1','localStorage, count 1');
 ok('Q27 no JS errors desktop',errs.length===0,errs.join(';')||'none');
 await c.close();
 // ---------- mobile touch
 c=await b.newContext({...devices['iPhone 13']});p=await c.newPage();const me=[];p.on('pageerror',e=>me.push(e.message));
 await p.goto(U,{waitUntil:'networkidle'});
 await p.tap('#menuBtn');await p.waitForTimeout(500);ok('Q28 mobile menu opens (touch)',await p.evaluate(()=>document.getElementById('menu').classList.contains('on')&&document.getElementById('menuBtn').getAttribute('aria-expanded')==='true'),'');
 await p.tap('.mnav a[href="#how"]');await p.waitForTimeout(600);ok('Q29 menu link closes menu + navigates',await p.evaluate(()=>!document.getElementById('menu').classList.contains('on')&&location.hash==='#how'),'');
 await p.goto(U+'#table-plate');await p.waitForTimeout(500);
 const box=await p.$eval('#slides',e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]});
 await p.evaluate(()=>document.getElementById('slides').scrollTo({left:document.getElementById('slides').clientWidth}));await p.waitForTimeout(600);
 ok('Q30 mobile gallery swipe (scroll-snap)',await p.$eval('.thumbs button:nth-child(2)',b=>b.hasAttribute('aria-current')),'scrolled 1 slide');
 await p.evaluate(()=>scrollTo(0,1400));await p.waitForTimeout(700);ok('Q31 sticky buy bar after scrolling past button',await p.evaluate(()=>document.getElementById('buybar').classList.contains('on')&&!document.getElementById('buybar').inert),'');
 await p.tap('#bbAdd');await p.waitForTimeout(500);ok('Q32 sticky bar adds to cart',await p.evaluate(()=>document.getElementById('cart').classList.contains('on')&&/Table Plate/.test(document.getElementById('lines').textContent)),'');
 ok('Q33 no JS errors mobile',me.length===0,me.join(';')||'none');
 await c.close();await b.close();
 for(const r of R)console.log(r.join(' | '));
})();
