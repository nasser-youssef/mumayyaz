import re
from merge import styles, prefix_selectors

def body_inner(fn):
    src=open(fn,encoding='utf-8').read()
    return re.search(r'<body[^>]*>(.*)</body>', src, re.S).group(1)

idx=open('_build/base-index.html',encoding='utf-8').read()
CSP_UNION=("default-src 'none'; img-src 'self' blob: data:; "
 "media-src 'self' https://d8j0ntlcm91z4.cloudfront.net blob:; "
 "style-src 'self' 'unsafe-inline' https://db.onlinewebfonts.com; "
 "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com; "
 "font-src 'self' https://db.onlinewebfonts.com; "
 "connect-src 'self' blob: https://rgakboerwjsqhogdkevo.supabase.co; "
 "form-action 'none'; base-uri 'none'; frame-ancestors 'none'; worker-src 'self' blob:")
idx=re.sub(r'content="default-src[^"]*"', 'content="'+CSP_UNION+'"', idx, count=1)
work=body_inner('work.html')
tools=body_inner('tools.html')

# unique ids across the merged document
work=work.replace('id="bgVideo"','id="bgVideoW"')
# the wordmark and the running band come out of the hero and sit under it, in
# their own block, so neither the object nor the band can cross the wordmark
import re as _re
_mark = _re.search(r'\n?\s*<div class="wrap mmz-mark-wrap".*?</div>\s*</div>', work, _re.S)
_band = _re.search(r'\n?\s*<div class="mf-run".*?</div>\s*</div>', work, _re.S)
if _mark and _band:
    m=_mark.group(0); b=_band.group(0)
    work = work.replace(m,'').replace(b,'')
    work = work.replace('<div class="strip"', m+b+'\n<div class="strip"', 1)

work=work.replace("getElementById('bgVideo')","getElementById('bgVideoW')").replace('getElementById("bgVideo")','getElementById("bgVideoW")')
work=work.replace('#bgVideo','#bgVideoW')

css_work=prefix_selectors('\n'.join(styles('work.html')),'#sec-work')
css_tools=prefix_selectors('\n'.join(styles('tools.html')),'#sec-tools')

override = """
/* one page: the inner fixed navs and the duplicate footers come out, the
   template videos become absolute inside their own section */
#sec-work, #sec-tools { position: relative; isolation: isolate; }
#sec-work .nav, #sec-work .mobile-menu, #sec-work footer,
#sec-tools nav, #sec-tools #ov3, #sec-tools .burger, #sec-tools footer { display: none !important; }
#sec-work .bg-video { position: absolute !important; top: 0; left: 0; right: 0; bottom: auto !important; height: 92vh; min-height: 620px; }
#sec-work #scrub, #sec-work #aura { position: absolute !important; }
#sec-work .hero { height: 92vh; min-height: 620px; }
#sec-tools .hero3d { min-height: 88vh; }
.mmz-sec { scroll-margin-top: 8px; }
"""

assistant = """<section id="sec-assistant" class="mmz-sec v2 v2felt" aria-label="المساعد">
  <section class="hero3d">
  <video class="bg3d" muted playsinline preload="auto" poster="assets/brand/3d/their-3d-poster.jpg" src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260826_041744_63efcd78-bf7d-4039-99e2-2461e8a61903.mp4" aria-hidden="true"></video>
  <div class="orn orn-frame" aria-hidden="true"></div><div class="orn orn-dots" aria-hidden="true"></div>
  <div class="box">
    <p class="intro">المساعد بيشتغل على شغلك انت — انت بتقود، وهو بينفّذ</p>
    <p class="asst-lead">ارفع شغلك، والمساعد يرتّب النص، يعدّل الصور، ويجهّز البروف.</p>
    <div class="pills"><a class="pill" href="#contact">اطلب المساعد</a><a class="pill" href="#sec-tools">شوف الأدوات</a><a class="pill" href="./assistant.html">الصفحة الكاملة</a><a class="pill o" href="#contact"><span>كلمني: <u>nassernaser2418514@gmail.com</u></span></a></div>
  </div>
</section>
</section>
"""
new_sections = ('<section id="sec-work" class="mmz-sec v2 v2work" aria-label="الأعمال">'
                + work + '</section>\n'
                + '<section id="sec-tools" class="mmz-sec v2 v2felt v2tools" aria-label="الأدوات">'
                + tools + '</section>\n'
                + assistant)

# insert the two sections where the old work/tools summary sections were
# the new sections go straight after the hero, in his order: work, tools,
# assistant, then manifesto, services, process, contact
anchor=idx.index('  <section id="manifesto" class="wrap">')
idx = idx[:anchor] + new_sections + idx[anchor:]
# the old summary blocks for work and tools are replaced by the real sections
for sid in ['work','tools']:
    tag='  <section id="%s" class="wrap">'%sid
    if tag in idx:
        a=idx.index(tag); b=idx.index('  </section>', a)+len('  </section>\n')
        idx = idx[:a] + idx[b:]

# nav links become in-page anchors
for old,new in [('./work.html','#sec-work'),('./tools.html','#sec-tools'),('./assistant.html','#sec-assistant')]:
    idx=idx.replace('href="%s"'%old,'href="%s"'%new)

css_asst=css_tools.replace('#sec-tools','#sec-assistant')
override += '''
#sec-work { overflow: visible !important; height: auto !important; }
#sec-work .scene, #sec-work .stage, #sec-work .wall { height: auto !important; min-height: 0 !important; display: block !important; }
#sec-work .mmz-mark { font-size: min(17vw, 230px); }
#sec-work .mmz-mark-wrap { margin: 0 0 18px; }
#sec-work .mf-run { margin: 0 0 34px; }
#sec-tools .hero3d .box, #sec-assistant .hero3d .box { margin-right: auto; margin-left: 0; }
#sec-assistant .hero3d { min-height: 78vh; }
#sec-assistant .asst-lead { font-size: clamp(18px,4vw,26px); line-height: 1.4; margin: 0 0 26px; max-width: 34ch; color: #fff; }
'''
idx=idx.replace('</head>','<style id="one-page">\n'+css_work+'\n'+css_tools+'\n'+css_asst+'\n'+override+'\n</style>\n</head>')
open('index-one.html','w',encoding='utf-8').write(idx)
print('written', len(idx))
