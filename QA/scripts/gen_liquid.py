import re, os
src = open('/home/user/Ui-ux-pro-max-/demo/index.html').read()
css = src[src.index('/* review estimator */'):src.index('.rv{opacity:0')]
html = src[src.index(' <section class="band est" id="estimate"'):]
html = html[:html.index('</section>') + len('</section>')]
js = src[src.index('/* review estimator: pure maths first'):src.index('/* router */')]

# ---------- CSS: prefix every selector with .tr-est root
def prefix_rules(block):
    out = []; i = 0
    while i < len(block):
        j = block.find('{', i)
        if j < 0: break
        sel = block[i:j].strip()
        if sel.startswith('/*'):
            sel = re.sub(r'/\*.*?\*/', '', sel, flags=re.S).strip()
        if sel.startswith('@media'):
            depth = 1; k = j + 1
            while depth:
                if block[k] == '{': depth += 1
                elif block[k] == '}': depth -= 1
                k += 1
            out.append(sel + '{' + prefix_rules(block[j+1:k-1]) + '}')
            i = k; continue
        k = block.index('}', j)
        body = block[j+1:k]
        sels = []
        for s in sel.split(','):
            s = s.strip()
            if s == '.est': sels.append('.tr-est')
            elif s.startswith('.est '): sels.append('.tr-est ' + s[5:])
            else: sels.append('.tr-est ' + s)
        out.append(','.join(sels) + '{' + body + '}')
        i = k + 1
    return '\n'.join(out)

base = """.tr-est{--r:18px;--signal:#FF4D1A;--ease:cubic-bezier(.2,.7,.1,1);--soft:#A3A9B2;padding:clamp(72px,10vw,136px) 0}
.tr-est *{box-sizing:border-box;min-width:0}
.tr-est .wrap{max-width:1240px;margin:0 auto;padding:0 max(5vw,20px)}
.tr-est h2{margin:0;font-size:clamp(32px,4.6vw,52px);font-weight:600;letter-spacing:-.035em;line-height:1.04;text-wrap:balance;color:inherit}
.tr-est h3{margin:0;font-size:17px;font-weight:600;letter-spacing:-.015em;line-height:1.25;color:inherit}
.tr-est p{margin:0}
.tr-est .mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;letter-spacing:0}
.tr-est .lead{color:#A3A9B2;font-size:clamp(17px,1.6vw,19px);max-width:56ch}
.tr-est .head{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px 48px;align-items:end;margin-bottom:clamp(40px,5vw,64px)}
@media(max-width:860px){.tr-est .head{grid-template-columns:1fr}}
.tr-est .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.tr-est :focus-visible{outline:2px solid var(--signal);outline-offset:3px}
@media(prefers-reduced-motion:reduce){.tr-est *{transition:none!important;animation:none!important}}
"""
css_out = base + prefix_rules(css).replace('Geist Mono', 'ui-monospace').replace("'ui-monospace',ui-monospace", 'ui-monospace')

# ---------- HTML
h = html.replace(' class="band est" id="estimate"', ' class="tr-est" id="tr-est-{{ section.id }}" data-p="{{ section.id }}-"')
h = h.replace(' rv"', '"').replace('class="rv"', '')
h = h.replace('<div class="fine rv">', '<div class="fine">')
def pid(m):
    attr, val = m.group(1), m.group(2)
    return f'{attr}="' + ' '.join('{{ section.id }}-' + t for t in val.split()) + '"'
h = re.sub(r'\b(id|for|aria-describedby|aria-labelledby)="([^"{]+)"', pid, h)
h = h.replace('{{ section.id }}-tr-est-', 'tr-est-')
# editable copy
h = h.replace('<h2 id="{{ section.id }}-est-h">Run the numbers for your business.</h2>', '<h2 id="{{ section.id }}-est-h">{{ section.settings.heading | escape }}</h2>')
cfg = """<script type="application/json" data-cfg>{"traffic":{{ section.settings.traffic | json }},"days":{{ section.settings.days | json }},"sc":[{"tap":{{ section.settings.low_tap | json }},"done":{{ section.settings.low_done | json }}},{"tap":{{ section.settings.mid_tap | json }},"done":{{ section.settings.mid_done | json }}},{"tap":{{ section.settings.high_tap | json }},"done":{{ section.settings.high_done | json }}}]}</script>"""
h = h.replace('</section>', ' ' + cfg + '\n </section>')

# ---------- JS: scope to section root
j = js
j = j.replace("window.TRCalc={estimate,fmtN};\n(()=>{const F=$('#calcForm');if(!F)return;",
 "window.TRCalc=window.TRCalc||{estimate,fmtN};\ndocument.querySelectorAll('.tr-est:not([data-ready])').forEach(root=>{root.dataset.ready=1;const P=root.dataset.p;"
 "const q=s=>s.replace(/#([\\w-]+)/g,(m,i)=>'#'+CSS.escape(P+i));const $=s=>root.querySelector(q(s)),$$=s=>[...root.querySelectorAll(q(s))];const F=$('#calcForm');if(!F)return;")
assert 'root.dataset.ready' in j
j = j.replace("const D={traffic:300,days:7,sc:SC.map(x=>({tap:x.tap,done:x.done}))};",
 "const C=JSON.parse(root.querySelector('[data-cfg]').textContent);const ok=(v,mx,d)=>{v=parseFloat(v);return isFinite(v)&&v>=0&&v<=mx?v:d};SC.forEach((x,i)=>{x.tap=ok(C.sc[i].tap,100,x.tap);x.done=ok(C.sc[i].done,100,x.done)});const D={traffic:ok(C.traffic,100000,300),days:Math.round(ok(C.days,7,7))||7,sc:SC.map(x=>({tap:x.tap,done:x.done}))};")
assert 'data-cfg' in j
j = j.replace('<input type="radio" name="${name}"', '<input type="radio" name="${P+name}"')
j = j.replace("$$('#c-days input').forEach(i=>i.checked=+i.value===7)", "$$('#c-days input').forEach(i=>i.checked=+i.value===D.days)")
j = j.replace("st.cur=1;st.period='month';", "st.cur=1;st.period='month';")
j = j.rstrip()
assert j.endswith('fillInputs();render()})();'), j[-60:]
j = j[:-len('})();')] + '});'
j = "(()=>{\n" + j + "\n})();"
# helpers used from the demo
j = j.replace("(()=>{\n", "(()=>{\n", 1)

schema = r'''{% schema %}
{
  "name": "Review estimator",
  "tag": "section",
  "class": "section-tr-est",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Run the numbers for your business." },
    { "type": "paragraph", "content": "Starting values are illustrative and are labelled as hypothetical on the page. Customers can change every value. Do not replace them with figures you cannot support with your own data." },
    { "type": "number", "id": "traffic", "label": "Default customers per day", "default": 300 },
    { "type": "range", "id": "days", "label": "Default days open per week", "min": 1, "max": 7, "step": 1, "default": 7 },
    { "type": "header", "content": "Conservative (illustrative)" },
    { "type": "text", "id": "low_tap", "label": "Tap rate %", "default": "0.25" },
    { "type": "text", "id": "low_done", "label": "Review completion rate %", "default": "20" },
    { "type": "header", "content": "Estimated (illustrative)" },
    { "type": "text", "id": "mid_tap", "label": "Tap rate %", "default": "0.5" },
    { "type": "text", "id": "mid_done", "label": "Review completion rate %", "default": "30" },
    { "type": "header", "content": "Higher engagement (illustrative)" },
    { "type": "text", "id": "high_tap", "label": "Tap rate %", "default": "1" },
    { "type": "text", "id": "high_done", "label": "Review completion rate %", "default": "40" }
  ],
  "presets": [{ "name": "Review estimator" }]
}
{% endschema %}'''

liquid = ("{%- comment -%} TapReview review estimator. Assumption-based projection: taps and completed reviews are "
          "calculated separately; nothing is guaranteed. Generated from demo/index.html (tested in QA/calc.js). {%- endcomment -%}\n"
          "<style>\n" + css_out + "\n</style>\n" + h.strip() + "\n<script>\n" + j + "\n</script>\n\n" + schema + "\n")
os.makedirs('/home/user/Ui-ux-pro-max-/shopify/sections', exist_ok=True)
open('/home/user/Ui-ux-pro-max-/shopify/sections/tr-review-estimator.liquid', 'w').write(liquid)

# a plain-HTML render for testing (Liquid tags substituted the way Shopify would with defaults)
t = liquid.split('{% schema %}')[0]
t = re.sub(r'\{%-? comment -?%\}.*?\{%-? endcomment -?%\}', '', t, flags=re.S)
sub = {'section.id': 'template--1__est', 'section.settings.heading | escape': 'Run the numbers for your business.',
       'section.settings.traffic | json': '300', 'section.settings.days | json': '7',
       'section.settings.low_tap | json': '"0.25"', 'section.settings.low_done | json': '"20"',
       'section.settings.mid_tap | json': '"0.5"', 'section.settings.mid_done | json': '"30"',
       'section.settings.high_tap | json': '"1"', 'section.settings.high_done | json': '"40"'}
t = re.sub(r'\{\{ (.*?) \}\}', lambda m: sub[m.group(1)], t)
assert '{{' not in t and '{%' not in t
test = ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        '<title>Section test</title><style>body{margin:0;font:16px/1.6 system-ui,sans-serif;background:#fff;color:#111}'
        '.pan,.seg,.chip,.kpi,.num{all:revert}</style></head><body><main><h1 class="sr">Test</h1>' + t + t.replace('template--1__est', 'template--2__est') + '</main></body></html>')
open('/tmp/claude-0/-home-user-Ui-ux-pro-max-/daab00c5-0091-5fac-a102-88493305e7bf/scratchpad/qa/liquid-test.html', 'w').write(test)
print('ok', len(liquid))
