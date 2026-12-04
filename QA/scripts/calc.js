const {chromium,devices}=require('playwright');const U='http://127.0.0.1:8765/index.html';
let pass=0,fail=0;const ok=(id,c,d='')=>{c?pass++:fail++;console.log(id,'|',c?'PASS':'FAIL','|',d)};
const close=(a,b)=>Math.abs(a-b)<1e-9*Math.max(1,Math.abs(b));
(async()=>{const b=await chromium.launch();let c=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});let p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U);await p.waitForTimeout(300);
// --- pure formula tests
const E=a=>p.evaluate(a=>TRCalc.estimate(a),a),N=x=>p.evaluate(x=>TRCalc.fmtN(x),x);
let r=await E({traffic:300,tapPct:0.5,donePct:30,days:7});
ok('C01 example daily taps 1.5',close(r.taps.day,1.5),r.taps.day);
ok('C02 example weekly taps 10.5',close(r.taps.week,10.5),r.taps.week);
ok('C03 example monthly taps 45.66 (~45.7)',close(r.taps.month,1.5*30.44)&&await N(r.taps.month)==='45.7',r.taps.month+' -> '+await N(r.taps.month));
ok('C04 example reviews day/week/month 0.45/3.15/13.7',[await N(r.rev.day),await N(r.rev.week),await N(r.rev.month)].join('/')==='0.45/3.15/13.7',[r.rev.day,r.rev.week,r.rev.month].join(' / '));
for(const t of [1,37,120,999,2500,100000]){const q=await E({traffic:t,tapPct:0.5,donePct:30,days:7});ok('C05 traffic '+t+' linear',close(q.taps.day,t*0.005)&&close(q.rev.month,t*0.005*30.44*0.3)&&close(q.taps.week,q.taps.day*7),q.rev.month)}
for(const z of [{traffic:0,tapPct:.5,donePct:30},{traffic:300,tapPct:0,donePct:30},{traffic:300,tapPct:.5,donePct:0}]){const q=await E({...z,days:7});ok('C06 zero '+JSON.stringify(z),q.rev.day===0&&q.rev.week===0&&q.rev.month===0&&(z.traffic&&z.tapPct?q.taps.day>0:q.taps.day===0),JSON.stringify(q.rev))}
r=await E({traffic:85,tapPct:0.35,donePct:22.5,days:5});
ok('C07 decimals + 5 days',close(r.taps.day,0.2975)&&close(r.taps.week,1.4875)&&close(r.taps.month,0.2975*5*30.44/7)&&close(r.rev.month,0.2975*5*30.44/7*0.225),JSON.stringify(r));
ok('C08 5-day month = 21.743 open days',close(r.monthDays,5*30.44/7),r.monthDays);
ok('C09 7-day month = 30.44',close((await E({traffic:1,tapPct:1,donePct:1,days:7})).monthDays,30.44),'');
ok('C10 format small',await N(0.004)==='<0.01'&&await N(0)==='0'&&await N(1234.6)==='1,235'&&await N(0.44999999999999996)==='0.45','');
// --- UI
await p.locator('#estimate').scrollIntoViewIfNeeded();
const txt=s=>p.$eval(s,e=>e.textContent.trim());
ok('C11 default UI shows example monthly 45.7 / 13.7',await txt('#k-taps')==='45.7'&&await txt('#k-rev')==='13.7',await txt('#k-taps')+' / '+await txt('#k-rev'));
ok('C12 per-period table',(await txt('#c-per')).replace(/\s+/g,' ')==='Day1.50.45Week10.53.15Month45.713.7'.replace(/\s+/g,' '),await txt('#c-per'));
ok('C13 default labelled hypothetical',/Hypothetical/.test(await txt('#c-chip')),await txt('#c-chip'));
await p.fill('#c-traffic','120');await p.waitForTimeout(100);
const t=await txt('#k-taps'),rv=await txt('#k-rev'),per=await txt('#c-per'),bars=await txt('#c-bars');
ok('C14 traffic change updates all',t==='18.3'&&rv==='5.48'&&/Day0\.60\.18Week4\.21\.26/.test(per)&&/18\.35\.48/.test(bars.replace(/\s+/g,'')),[t,rv,per].join(' | '));
ok('C15 slider follows typed value',await p.$eval('#c-traffic-r',e=>e.value)==='120','');
await p.fill('#c-done','45.5');await p.waitForTimeout(100);
ok('C16 decimal completion rate',await txt('#k-rev')==='8.31',await txt('#k-rev')+' (120*0.005*30.44*0.455=8.310)');
ok('C17 edited -> labelled your assumptions',/your assumptions/.test(await txt('#c-chip')),'');
await p.click('#c-days label:nth-child(5)');await p.waitForTimeout(100);
ok('C18 5 days: day same, week x5, month x21.743',(await txt('#c-per')).replace(/\s/g,'')==='Day0.60.27Week31.37Month135.94',await txt('#c-per')+' (0.6*21.743=13.05, 0.273*21.743=5.94)');
await p.fill('#c-tap','');await p.waitForTimeout(100);
ok('C19 empty input shows error, no stale numbers',await p.$eval('#c-tap-e',e=>!e.hidden)&&await txt('#k-taps')==='—',await txt('#k-taps'));
await p.fill('#c-tap','150');ok('C20 >100% rejected',await p.$eval('#c-tap-e',e=>!e.hidden)&&await txt('#k-rev')==='—','');await p.fill('#c-tap','-1');ok('C20b negative rejected',await p.$eval('#c-tap-e',e=>!e.hidden),'');
await p.fill('#c-tap','0');await p.waitForTimeout(100);ok('C21 zero tap in UI',await txt('#k-taps')==='0'&&await txt('#k-rev')==='0','');
// scenarios editable independently
await p.click('#c-scn label:nth-child(3)');await p.waitForTimeout(100);
ok('C22 scenario switch loads its own rates',await p.$eval('#c-tap',e=>e.value)==='1'&&await p.$eval('#c-done',e=>e.value)==='40','');
await p.fill('#c-tap','2');await p.waitForTimeout(100);
const barsT=(await txt('#c-bars')).replace(/\s+/g,' ');ok('C23 bars show each scenario with own assumptions',/Conservative\s*0\.25% tap · 20% complete/.test(barsT)&&/Estimated\s*0% tap · 45\.5% complete/.test(barsT)&&/Higher engagement\s*2% tap · 40% complete/.test(barsT),barsT);
// consistency: reviews never exceed taps; bars widths
ok('C24 review bar <= tap bar everywhere',await p.$$eval('#c-bars li',ls=>ls.every(l=>{const w=[...l.querySelectorAll('i')].map(i=>parseFloat(i.style.width||i.dataset.w));return w[1]<=w[0]+1e-9})),'');
await p.click('#c-period label:nth-child(1)');await p.waitForTimeout(100);ok('C25 period toggle Day',/per day/.test(await p.$eval('#c-bars [role=img]',e=>e.getAttribute('aria-label'))),'');
await p.click('#c-reset');await p.waitForTimeout(100);ok('C26 reset restores example',await txt('#k-taps')==='45.7'&&await txt('#k-rev')==='13.7'&&await p.$eval('#c-days input:checked',e=>e.value)==='7',[await txt('#k-taps'),await txt('#k-rev'),await p.$eval('#c-days input:checked',e=>e.value),await p.$eval('#c-scn input:checked',e=>e.value),await p.$eval('#c-tap',e=>e.value)].join(' '));
// banned wording scan
const all=await txt('#estimate');ok('C27 no guarantee/“you will get” wording',!/you('|’)ll get|guarantee(?!d)|will get \d|industry average (is|of)/i.test(all.replace(/not guaranteed|no guarantee|or a promise/gi,'')),'');
ok('C28 never calls taps reviews (copy states difference)',/A tap opens your review page\. It is not a review\./.test(all),'');
// keyboard on slider
await p.focus('#c-traffic-r');await p.keyboard.press('ArrowRight');ok('C29 keyboard slider',await p.$eval('#c-traffic',e=>e.value)==='301','');
const ax=await (async()=>{await p.addScriptTag({path:require.resolve('axe-core',{paths:['tools']})});return p.evaluate(async()=>(await axe.run('#estimate',{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']})).violations.map(v=>v.id+':'+v.nodes.length))})();
ok('C30 axe on estimator',ax.length===0,JSON.stringify(ax));
ok('C31 no JS errors',errs.length===0,errs.join(';'));
await c.close();
// animation path (no reduced motion) ends on exact value
c=await b.newContext({viewport:{width:390,height:844}});p=await c.newPage();await p.goto(U+'#estimate');await p.waitForTimeout(400);
await p.fill('#c-traffic','1000');await p.waitForTimeout(120);const mid=await txt('#k-taps');await p.waitForTimeout(600);
ok('C32 animated number settles on exact value',await txt('#k-taps')==='152.2'&&await p.$eval('#k-taps',e=>e.getAttribute('aria-label'))==='152.2','mid-frame '+mid);
for(const w of [320,375,390,430,768,1024,1440]){await p.setViewportSize({width:w,height:900});await p.waitForTimeout(150);
 const o=await p.evaluate(()=>{const s=document.getElementById('estimate');const bad=[...s.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+0.5||r.left<-0.5)}).map(e=>e.id||e.className||e.tagName).slice(0,4);const small=[...s.querySelectorAll('input,button,label')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&e.type!=='radio'&&(r.height<24||r.width<24)}).map(e=>e.id||e.textContent).slice(0,4);return{sw:document.documentElement.scrollWidth,bad,small}});
 ok('C33 layout '+w,o.sw===w&&!o.bad.length&&!o.small.length,JSON.stringify(o));
 await p.locator('#estimate').screenshot({path:`qa/est-${w}.png`})}
await b.close();console.log('PASS',pass,'FAIL',fail)})();
