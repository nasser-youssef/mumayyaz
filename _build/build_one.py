import re
from merge import styles, prefix_selectors

def body_inner(fn):
    src=open(fn,encoding='utf-8').read()
    return re.search(r'<body[^>]*>(.*)</body>', src, re.S).group(1)

idx=open('_build/base-index.html',encoding='utf-8').read()
CSP_UNION=("default-src 'none'; img-src 'self' blob: data:; "
 "media-src 'self' blob:; "
 "style-src 'self' 'unsafe-inline'; "
 "script-src 'self' 'unsafe-inline'; "
 "font-src 'self'; "
 "connect-src 'self' blob: https://rgakboerwjsqhogdkevo.supabase.co; "
 "form-action 'none'; base-uri 'none'; frame-ancestors 'none'; worker-src 'self' blob:")
idx=re.sub(r'content="default-src[^"]*"', 'content="'+CSP_UNION+'"', idx, count=1)
work=body_inner('_build/work-src.html')
tools=body_inner('_build/tools-src.html')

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

css_work=prefix_selectors('\n'.join(styles('_build/work-src.html')),'#sec-work')
css_tools=prefix_selectors('\n'.join(styles('_build/tools-src.html')),'#sec-tools')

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
  <video class="bg3d" muted playsinline autoplay loop preload="auto" poster="assets/brand/3d/their-3d-poster.jpg" src="assets/brand/3d/character-1080.mp4" aria-hidden="true"></video>
  <div class="orn orn-frame" aria-hidden="true"></div><div class="orn orn-dots" aria-hidden="true"></div>
  <div class="box">
    <p class="intro">المساعد بيشتغل على شغلك انت — انت بتقود، وهو بينفّذ</p>
    <p class="asst-lead">ارفع شغلك، والمساعد يرتّب النص، يعدّل الصور، ويجهّز البروف.</p>
    <div class="pills"><a class="pill" href="#contact">اطلب المساعد</a><a class="pill" href="#sec-tools">شوف الأدوات</a><a class="pill" href="./assistant.html">الصفحة الكاملة</a><a class="pill o" href="#contact"><span>كلمنا: <u>nassernaser2418514@gmail.com</u></span></a></div>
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
#sec-work { height: 100dvh !important; overflow-y: auto !important; overflow-x: hidden !important; }
#track .wrap.panel { overflow-y: auto !important; }
#sec-work .filters { position: sticky !important; top: 0 !important; z-index: 30 !important;
  background: #F2F0EC !important; backdrop-filter: none !important;
  padding-top: 58px !important; padding-bottom: 12px !important; }
#sec-work .filters .strip { background: transparent !important; }
#sec-work .stage { padding-top: 0 !important; }
#sec-work { padding-top: 0 !important; }
/* the file-type line under each service card: it sits on the dark panel, so it needs light,
   and the old mono + letter-spacing split the Arabic letters apart */
#services .service .s-note { color: rgba(242,240,236,.58) !important; font-family: var(--sans) !important;
  letter-spacing: 0 !important; font-size: 12px !important; line-height: 1.55 !important; white-space: normal !important;
  overflow-wrap: anywhere; }
/* the band gives its height back once you are inside the grid */
#sec-work .mmz-mark { transition: font-size .3s cubic-bezier(.2,.8,.2,1); }
#sec-work.mmz-in .mmz-mark { font-size: min(6.4vw, 86px) !important; }
#sec-work .mmz-mark-wrap { transition: margin-block-end .3s cubic-bezier(.2,.8,.2,1); }
#sec-work.mmz-in .mmz-mark-wrap { margin-block-end: 4px !important; }
/* the tail after the last row */
#sec-work .orn-rule { display: none !important; }
#sec-work .stage { padding-bottom: 28px !important; }
#sec-work .grid { padding-bottom: 0 !important; margin-bottom: 20px !important; }
#sec-work { padding-bottom: 0 !important; }
/* the chip row starts flush; the overflow edge fades instead of slicing a chip */
#sec-work .strip { -webkit-mask-image: linear-gradient(to right, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%);
  mask-image: linear-gradient(to right, transparent 0, #000 16px, #000 calc(100% - 16px), transparent 100%); }
#sec-work .stage { margin-top: 0 !important; }
#sec-work .filters::after { content: ''; position: absolute; inset-inline: 0; bottom: -1px; height: 1px; background: rgba(19,19,19,.14); }
#track #manifesto.wrap.panel, #track #services.wrap.panel, #track #process.wrap.panel, #track #contact.wrap.panel { justify-content: safe center !important; }
#sec-work .scene, #sec-work .stage, #sec-work .wall { height: auto !important; min-height: 0 !important; display: block !important; }
#sec-work .mmz-mark { font-size: min(17vw, 230px); }
#sec-work .mmz-mark-wrap { margin: 0 0 18px; }
#sec-work .mf-run { margin: 0 0 34px; }
#sec-tools .hero3d .box, #sec-assistant .hero3d .box { margin-right: auto; margin-left: 0; }
#sec-assistant .hero3d { min-height: 78vh; }
#sec-assistant .asst-lead { font-size: clamp(18px,4vw,26px); line-height: 1.4; margin: 0 0 26px; max-width: 34ch; color: #F2F0EC; }
'''
idx=idx.replace('</head>','<style id="one-page">\n'+css_work+'\n'+css_tools+'\n'+css_asst+'\n'+override+'\n</style>\n</head>')

# ---- horizontal track: the panels sit side by side, the nav moves between them
track_css = """
#track { display: flex; flex-direction: row; direction: ltr; height: 100vh; height: 100dvh;
  overflow-x: auto; overflow-y: hidden; scroll-snap-type: x mandatory;
  scroll-behavior: smooth; scrollbar-width: none; }
#track::-webkit-scrollbar { display: none; }
#track > main { display: contents !important; }
.panel { direction: rtl; flex: 0 0 100vw; width: 100vw; height: 100vh; height: 100dvh;
  overflow-y: auto; overflow-x: hidden; scroll-snap-align: start; scroll-snap-stop: always;
  position: relative; -webkit-overflow-scrolling: touch; }
.panel > * { max-width: 100%; }
#track > *:not(.panel):not(main) { display: none !important; }
#sec-work.panel .hero { height: 100dvh; min-height: 620px; }
#sec-work.panel .bg-video { height: 100dvh; min-height: 620px; }
#sec-tools.panel .hero3d, #sec-assistant.panel .hero3d { min-height: 100%; height: auto; }
html, body { height: 100%; overflow: hidden; }
"""
track_js = """
<script>
(function () {
  var track = document.getElementById('track');
  if (!track) return;
  var panels = [].slice.call(track.querySelectorAll('.panel'));
  function idxOf(el) { return panels.indexOf(el); }
  function go(i, push) {
    i = Math.max(0, Math.min(panels.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: 'smooth' });
    if (push !== false) { try { history.pushState({ panel: i }, '', '#' + (panels[i].id || '')); } catch (e) {} }
  }
  function current() { return Math.round(track.scrollLeft / track.clientWidth); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var t = id && document.getElementById(id);
    if (!t) return;
    var p = t.closest('.panel');
    if (!p) return;
    e.preventDefault();
    go(idxOf(p));
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.target.matches('input, textarea, select, [contenteditable]')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(current() + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(current() - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(panels.length - 1); }
  });
  window.addEventListener('popstate', function (e) {
    var st = e.state && typeof e.state.panel === 'number' ? e.state.panel : null;
    if (st === null) {
      var h = location.hash.slice(1), t = h && document.getElementById(h);
      st = t && t.closest('.panel') ? idxOf(t.closest('.panel')) : 0;
    }
    track.scrollTo({ left: st * track.clientWidth, behavior: 'auto' });
  });
  window.addEventListener('resize', function () {
    track.scrollTo({ left: current() * track.clientWidth, behavior: 'auto' });
  });

  /* their retro clip is scrubbed by the pointer, so on a device with no pointer
     it would sit on its first frame; there it plays on its own instead */
  var wv = document.getElementById('bgVideoW');
  if (wv && wv.play && window.matchMedia('(hover: none)').matches) {
    wv.autoplay = true; wv.loop = true; wv.muted = true;
    var pr = wv.play(); if (pr && pr.catch) pr.catch(function () {});
  }
  var h0 = location.hash.slice(1), t0 = h0 && document.getElementById(h0);
  if (t0 && t0.closest('.panel')) track.scrollTo({ left: idxOf(t0.closest('.panel')) * track.clientWidth, behavior: 'auto' });
  try { history.replaceState({ panel: current() }, ''); } catch (e) {}
})();
</script>
"""
idx = idx.replace('<div class="mmz-asme" id="top"', '<div class="mmz-asme panel" id="top"', 1)
idx = idx.replace('<section id="sec-work" class="mmz-sec', '<section id="sec-work" class="mmz-sec panel', 1)
idx = idx.replace('<section id="sec-tools" class="mmz-sec', '<section id="sec-tools" class="mmz-sec panel', 1)
idx = idx.replace('<section id="sec-assistant" class="mmz-sec', '<section id="sec-assistant" class="mmz-sec panel', 1)
for sid in ['manifesto','services','process','contact']:
    idx = idx.replace('<section id="%s" class="wrap"' % sid, '<section id="%s" class="wrap panel"' % sid, 1)
_f = idx.rfind('<footer>')
if _f != -1:
    idx = idx[:_f] + '<footer class="panel">' + idx[_f+len('<footer>'):]
idx = idx.replace('</head>', '<style id="track-css">' + track_css + '</style>\n</head>', 1)
idx = idx.replace('</body>', track_js + '</body>', 1)
idx = idx.replace('</body>', '<script>(function(){var w=document.getElementById("sec-work");if(!w)return;var on=false;w.addEventListener("scroll",function(){var s=w.scrollTop>40;if(s!==on){on=s;w.classList.toggle("mmz-in",s);}},{passive:true});})();</script></body>', 1)
import re as _r2
idx = _r2.sub(r'(<body[^>]*>)', r'\1<div id="track">', idx, count=1)
_b = idx.rfind('</body>')
idx = idx[:_b] + '</div>' + idx[_b:]

open('index-one.html','w',encoding='utf-8').write(idx)
print('written', len(idx))
