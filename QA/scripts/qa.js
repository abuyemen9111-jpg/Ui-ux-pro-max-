const { chromium } = require('playwright');
const fs=require('fs');const AXE=fs.readFileSync(require.resolve('/tmp/claude-0/-home-user-Ui-ux-pro-max-/daab00c5-0091-5fac-a102-88493305e7bf/scratchpad/tools/node_modules/axe-core/axe.min.js'),'utf8');
const U='http://127.0.0.1:8765/index.html';
const widths=[320,375,390,430,768,1024,1440,1920];
(async()=>{
 const b=await chromium.launch();
 const res={};
 for(const w of widths){for(const view of ['','#counter-stand','#three-pack']){
  const c=await b.newContext({viewport:{width:w,height:w<800?800:900},hasTouch:w<800,isMobile:w<800,deviceScaleFactor:1,reducedMotion:'reduce'});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto(U+view,{waitUntil:'networkidle'});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const W=innerWidth;const over=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width)return false;const s=getComputedStyle(e);if(e.closest('.slides,.thumbs,.drawer,.bg-rings,.rings,.sr,.skip'))return false;return r.right>W+1||r.left<-1}).slice(0,5).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right));
   const small=[...document.querySelectorAll('a,button,input,summary')].filter(e=>{const r=e.getBoundingClientRect();if(!r.width||e.closest('[hidden],.drawer,footer,.legal'))return false;if(e.matches('p a, li a, td a, .crumb a, footer a'))return false;return r.height<24||r.width<24}).slice(0,6).map(e=>(e.getAttribute('aria-label')||e.textContent.trim()).slice(0,30)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height));
   const tiny=[...document.querySelectorAll('p,span,a,li,td,th,small,b,dd,dt,summary,label,button')].filter(e=>e.offsetParent&&!e.closest('.sr,svg')&&e.textContent.trim()&&parseFloat(getComputedStyle(e).fontSize)<12).length;
   return {sw:document.documentElement.scrollWidth,W,over,small,tiny}});
  if(w===390||w===1440){await p.addScriptTag({content:AXE});const ax=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return r.violations.map(v=>v.id+'('+v.impact+') x'+v.nodes.length+': '+v.nodes[0].target.join(' '))});r.axe=ax;
   await p.screenshot({path:`qa/s-${w}${view.replace('#','-')}.png`,fullPage:true});}
  if(w===320||w===768) await p.screenshot({path:`qa/s-${w}${view.replace('#','-')}.png`,fullPage:true});
  r.errs=errs;res[w+view]=r;await c.close();
 }}
 for(const [k,v] of Object.entries(res)) console.log(k.padEnd(18),'scrollW',v.sw,'/',v.W,v.over.length?'OVERFLOW '+v.over.join(' | '):'', v.small.length?'SMALL '+v.small.join(' | '):'', v.tiny?'tinytext '+v.tiny:'',v.axe?'AXE '+JSON.stringify(v.axe):'',v.errs.length?'ERR '+v.errs.join(';'):'');
 await b.close();
})();
