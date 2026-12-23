# -*- coding: utf-8 -*-
"""Render 36 brochure samples to flat tri-fold images.

Each piece is a real layout: 1600x1131 (A4 landscape flat, three panels),
six visual styles, three composition variants per style.
v2: every panel carries a visual block, not just type.
"""
import html
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from data import PIECES

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_HTML = os.path.join(HERE, "html")
OUT_PNG = os.path.join(HERE, "png")
os.makedirs(OUT_HTML, exist_ok=True)
os.makedirs(OUT_PNG, exist_ok=True)

AR = re.compile(r"[\u0600-\u06FF]")

T = {
    "minimal":   dict(paper="#FBF8F1", ink="#14151C", soft="#6C6A63",
                      disp="'Noto Sans Arabic'", body="'Noto Sans Arabic'",
                      disp_w=300, track=".22em", h1=56),
    "bold":      dict(paper="#FFF4E0", ink="#14151C", soft="#7A3A33",
                      disp="'Noto Kufi Arabic'", body="'Noto Sans Arabic'",
                      disp_w=900, track=".02em", h1=66),
    "corporate": dict(paper="#FFFFFF", ink="#121328", soft="#5C6270",
                      disp="'Noto Sans Arabic'", body="'Noto Sans Arabic'",
                      disp_w=600, track=".16em", h1=50),
    "playful":   dict(paper="#FFF7E8", ink="#1E1A2E", soft="#6B5E7A",
                      disp="'Noto Kufi Arabic'", body="'Noto Sans Arabic'",
                      disp_w=800, track="0", h1=54),
    "editorial": dict(paper="#FBF6EA", ink="#14151C", soft="#5E5A50",
                      disp="'Noto Naskh Arabic'", body="'Noto Naskh Arabic'",
                      disp_w=700, track="0", h1=58),
    "arabic":    dict(paper="#FAF2DB", ink="#1A1A1A", soft="#6A5F4E",
                      disp="'Noto Kufi Arabic'", body="'Noto Sans Arabic'",
                      disp_w=700, track="0", h1=56),
}

GRAIN = ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'>"
         "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/>"
         "</filter><rect width='140' height='140' filter='url(%23n)' opacity='.5'/></svg>\")")


def esc(s):
    return html.escape(s, quote=False)


def head_html(head):
    return "<br>".join(esc(p) for p in head.split("\n"))


def is_ar(p):
    return bool(AR.search(p["head"] + p["brand"] + p["kicker"]))


def ptn(kind):
    """Geometric overlay for the hero block, per style."""
    if kind == "arabic":
        return ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>"
                "<g fill='none' stroke='%23B3111C' stroke-opacity='.30' stroke-width='1.4'>"
                "<path d='M60 4 L116 60 L60 116 L4 60 Z'/><path d='M60 24 L96 60 L60 96 L24 60 Z'/>"
                "<path d='M60 4 V116 M4 60 H116'/><circle cx='60' cy='60' r='15'/></g></svg>\")")
    if kind == "playful":
        return ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'>"
                "<g fill='%23B3111C' fill-opacity='.20'><circle cx='18' cy='22' r='6'/><circle cx='70' cy='12' r='3.5'/>"
                "<circle cx='44' cy='64' r='5'/><circle cx='86' cy='58' r='4'/><circle cx='24' cy='86' r='3'/></g></svg>\")")
    if kind == "bold":
        return ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='46' height='46'>"
                "<path d='M0 46 L46 0' stroke='%23121328' stroke-opacity='.16' stroke-width='8'/></svg>\")")
    if kind == "corporate":
        return ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'>"
                "<g stroke='%23121328' stroke-opacity='.10'><path d='M0 32 H64 M32 0 V64'/></g></svg>\")")
    if kind == "editorial":
        return ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='54' height='54'>"
                "<g stroke='%2314151C' stroke-opacity='.10'><path d='M0 27 H54'/></g></svg>\")")
    return ("url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'>"
            "<circle cx='40' cy='40' r='1' fill='%2314151C' fill-opacity='.22'/></svg>\")")


BASE = """
* { margin:0; padding:0; box-sizing:border-box; }
html,body { width:1600px; height:1131px; overflow:hidden; }
body { background:var(--paper); color:var(--ink); font-family:var(--body);
  font-synthesis:none; -webkit-font-smoothing:antialiased; }
.sheet { position:relative; width:1600px; height:1131px; display:flex; gap:8px; }
.panel { position:relative; width:528px; height:1131px; overflow:hidden;
  padding:50px 44px; display:flex; flex-direction:column; }
.fold { position:absolute; top:0; bottom:0; width:8px; background:var(--paper);
  box-shadow:inset 0 0 0 .5px rgba(0,0,0,.10); z-index:6; }
.fold.a { left:528px; } .fold.b { left:1064px; }
.mark { display:flex; align-items:center; gap:11px; }
.mark .glyph { width:20px; height:20px; background:var(--accent); }
.mark .nm { font-size:14px; font-weight:600; letter-spacing:var(--track);
  text-transform:uppercase; line-height:1.1; }
.kicker { font-size:12px; letter-spacing:.16em; text-transform:uppercase;
  color:var(--soft); font-weight:600; line-height:1.5; }
h1 { font-family:var(--disp); font-weight:var(--disp-w); font-size:var(--h1);
  line-height:1.16; letter-spacing:-.015em; }
.sub { color:var(--soft); font-size:15px; line-height:1.72; }
.rule { height:1px; background:currentColor; opacity:.20; }
.hero { position:relative; overflow:hidden; flex:0 0 auto; height:352px; }
.hero.sm { height:238px; }
.hero.strip { height:150px; }
.hero .pt { position:absolute; inset:0; background-image:var(--pat); background-size:var(--pat-size); }
.hero .grain { position:absolute; inset:0; background-image:__GRAIN__; opacity:.30;
  mix-blend-mode:multiply; }
.rows { list-style:none; display:flex; flex-direction:column; }
.rows li { display:grid; grid-template-columns:1fr auto; gap:3px 16px; padding:15px 0;
  border-bottom:1px solid rgba(0,0,0,.11); align-items:baseline; }
.rows .t { font-size:19px; font-weight:600; }
.rows .d { grid-column:1; font-size:13px; color:var(--soft); line-height:1.45; }
.rows .pr { grid-row:1 / span 2; grid-column:2; font-size:18px; font-weight:700;
  color:var(--accent); white-space:nowrap; }
.facts { display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
.facts div { font-size:11px; color:var(--soft); line-height:1.45; letter-spacing:.02em; }
.facts b { display:block; font-size:21px; color:var(--ink); font-weight:700;
  margin-bottom:3px; letter-spacing:0; }
.qr { width:96px; height:96px;
  background: repeating-conic-gradient(var(--qrc) 0% 25%, transparent 0% 50%) 0 0/14px 14px,
              repeating-conic-gradient(var(--qrc) 0% 25%, transparent 0% 50%) 7px 7px/14px 14px;
  outline:7px solid var(--paper); outline-offset:-7px; }
.fine { font-size:11px; line-height:1.6; color:var(--soft); }
.folio { font-size:11px; letter-spacing:.22em; color:var(--soft); }
"""


def css_for(p):
    t = T[p["style"]]
    st = p["style"]
    base = BASE.replace("__GRAIN__", GRAIN).replace(
        ":root", ":root", 1)
    extra = ""
    if st == "minimal":
        extra = """
        .hero { border:1px solid rgba(20,21,28,.55); background:linear-gradient(158deg,#EFE7D4 0%,#DCCFB2 55%,#C9B993 100%); }
        .hero .pt { opacity:.9; }
        .hero .tag { position:absolute; left:0; bottom:0; background:var(--accent); color:#fff;
          font-size:10.5px; letter-spacing:.22em; text-transform:uppercase; padding:9px 14px; }
        .p2 .head { font-size:11px; letter-spacing:.24em; text-transform:uppercase; color:var(--soft);
          padding-bottom:12px; }
        """
    elif st == "bold":
        extra = """
        .p1 { background:var(--accent); color:#FFF4E0; }
        .p1 .kicker, .p1 .sub { color:rgba(255,244,224,.85); }
        .p1 .mark .glyph { background:#FFF4E0; }
        .hero { background:#FFF4E0; }
        .p3 { background:var(--accent); color:#FFF4E0; --qrc:#FFF4E0; --paper:var(--accent); }
        .p3 .fine, .p3 .folio, .p3 .kicker { color:rgba(255,244,224,.8); }
        .p3 .mark .glyph { background:#FFF4E0; }
        .p2 { background:#FFF4E0; }
        .sticker { position:absolute; right:34px; bottom:34px; width:118px; height:118px;
          border-radius:50%; background:#FDC403; color:#14151C; display:flex; align-items:center;
          justify-content:center; text-align:center; font-family:var(--disp); font-weight:900;
          font-size:16px; line-height:1.15; transform:rotate(-12deg); z-index:4; }
        .p2 .head { font-size:12px; letter-spacing:.2em; text-transform:uppercase; color:var(--soft); }
        .rows .pr { color:var(--ink); }
        """
    elif st == "corporate":
        extra = """
        .p1 { background:#fff; }
        .p1 .top { position:absolute; left:0; right:0; top:0; height:9px; background:#121328; }
        .p1 .top::after { content:""; position:absolute; left:0; top:0; width:150px; height:9px; background:#FDC403; }
        .hero { background:#F1F3F6; border-top:3px solid #121328; }
        .p2 { background:#EEF1F5; }
        .p2 .head { border-top:3px solid #121328; padding-top:11px; font-size:11px;
          letter-spacing:.2em; text-transform:uppercase; color:var(--soft); }
        .rows .pr { color:#121328; }
        .p3 .bandb { position:absolute; left:0; right:0; bottom:0; height:58px; background:#121328; }
        .p3 .bandb span { position:absolute; left:44px; right:44px; bottom:20px; color:#fff;
          font-size:10.5px; letter-spacing:.22em; text-transform:uppercase; }
        """
    elif st == "playful":
        extra = """
        .p1 { background:#FFF7E8; }
        .hero { border-radius:30px 30px 30px 8px; background:#FDC403; }
        .hero .blob { position:absolute; border-radius:50%; background:#B3111C; opacity:.9; }
        .p2 { background:#fff; }
        .tag { display:inline-block; background:#FDC403; color:#1E1A2E; font-size:12px; font-weight:700;
          padding:6px 14px; border-radius:999px; }
        .rows li { border-bottom:2px dotted rgba(30,26,46,.18); }
        .rows .pr { background:var(--accent); color:#fff; padding:4px 12px; border-radius:999px;
          font-size:14px; }
        .p3 .card { background:#fff; border-radius:24px; padding:24px;
          box-shadow:0 14px 0 rgba(253,196,3,.40); }
        """
    elif st == "editorial":
        extra = """
        .p1 .mast { display:flex; justify-content:space-between; align-items:baseline;
          border-bottom:2px solid var(--ink); padding-bottom:9px; }
        .hero { border:1px solid rgba(20,21,28,.35); background:linear-gradient(158deg,#E9DDC2 0%,#D2C09C 58%,#B7A279 100%); }
        .hero .cap { position:absolute; left:0; right:0; bottom:0; background:#14151C;
          font-size:10.5px; letter-spacing:.08em; color:#F4EDDC; padding:8px 12px; }
        .p2 { background:#F4EDDC; }
        .num { display:grid; grid-template-columns:38px 1fr auto; gap:2px 12px; padding:14px 0;
          border-bottom:1px solid rgba(20,21,28,.18); align-items:baseline; }
        .num .n { font-size:11px; letter-spacing:.16em; color:var(--accent); font-weight:700; }
        .num .t { font-size:17px; font-weight:600; }
        .num .d { grid-column:2; font-size:12.5px; color:var(--soft); line-height:1.45; }
        .num .pr { grid-row:1/span 2; grid-column:3; font-size:14px; font-weight:600; white-space:nowrap; }
        .quote { font-family:var(--disp); font-size:22px; line-height:1.55;
          border-top:1px solid rgba(20,21,28,.22); padding-top:14px; }
        """
    elif st == "arabic":
        extra = """
        .p1 { background:#FAF2DB; }
        .p1 .bandtop { height:8px; background:var(--accent); margin-bottom:30px; }
        .hero { background:#FFFDF7; border:1px solid rgba(179,17,28,.35); }
        .p2 { background:#fff; }
        .p2 .head { font-size:13px; color:var(--accent); font-weight:700;
          border-bottom:2px solid var(--accent); padding-bottom:9px; }
        .p3 { background:var(--accent); color:#FFF4E0; --qrc:#FFF4E0; --paper:var(--accent); }
        .p3 .fine, .p3 .folio, .p3 .kicker { color:rgba(255,244,224,.8); }
        .p3 .mark .glyph { background:#FFF4E0; }
        .p3 .seal { position:absolute; left:44px; bottom:44px; width:120px; height:120px;
          border:2px solid rgba(255,244,224,.7); transform:rotate(45deg); }
        """
    return f"""
    :root {{ --paper:{t['paper']}; --ink:{t['ink']}; --soft:{t['soft']};
      --accent:{p['accent']}; --disp:{t['disp']}; --body:{t['body']};
      --disp-w:{t['disp_w']}; --track:{t['track']}; --h1:{t['h1']}px;
      --pat:{ptn(p['style'])}; --pat-size:{'120px 120px' if p['style']=='arabic' else '100px 100px'};
      --qrc:#14151C; }}
    {base}{extra}
    """


def hero(kind, label="", small=False):
    """The visual block that gives each panel weight."""
    if kind == "minimal":
        return (f'<div class="hero"><div class="pt"></div>'
                f'<div style="position:absolute;left:0;top:0;width:64px;height:64px;'
                f'background:var(--accent)"></div>'
                f'<div style="position:absolute;inset:0;display:flex;align-items:center;'
                f'justify-content:center;font-size:58px;font-weight:200;letter-spacing:.02em;'
                f'color:rgba(20,21,28,.28);text-align:center;padding:0 26px;line-height:1.15">'
                f'{label}</div></div>')
    if kind == "bold":
        return (f'<div class="hero"><div class="pt"></div>'
                f'<div style="position:absolute;left:0;top:0;width:64px;height:64px;'
                f'background:var(--accent)"></div>'
                f'<div style="position:absolute;inset:0;display:flex;align-items:center;'
                f'justify-content:center;font-family:var(--disp);font-weight:900;font-size:{64 if small else 120}px;'
                f'color:var(--accent);letter-spacing:-.05em">{label}</div></div>')
    if kind == "corporate":
        bars = "".join(
            f'<div style="flex:1;height:{h}px;background:{"#FDC403" if i==4 else "#121328"};'
            f'opacity:{0.25+i*0.18:.2f}"></div>' for i, h in enumerate([38, 62, 84, 118, 150]))
        return (f'<div class="hero"><div style="position:absolute;inset:0;display:flex;'
                f'align-items:flex-end;gap:12px;padding:26px">{bars}</div></div>')
    if kind == "playful":
        return ('<div class="hero"><div class="blob" style="width:150px;height:150px;'
                'right:-40px;top:-40px"></div><div class="blob" style="width:70px;height:70px;'
                'left:30px;bottom:26px;background:#B3111C;opacity:.55"></div>'
                '<div class="pt"></div></div>')
    if kind == "editorial":
        return (f'<div class="hero"><div class="pt"></div>'
                f'<div style="position:absolute;left:50%;top:50%;width:96px;height:96px;'
                f'margin:-48px 0 0 -48px;border:1px solid rgba(20,21,28,.28);'
                f'transform:rotate(45deg)"></div>'
                f'<div class="cap">{label}</div></div>')
    return f'<div class="hero"><div class="pt"></div><div class="grain"></div></div>'


def p1(p):
    st = p["style"]
    label = {"minimal": "", "bold": "%", "corporate": "2026", "playful": "",
             "editorial": "صورة توضيحية", "arabic": ""}[st]
    if st == "bold":
        label = {"fight-gym": "24/7", "music-festival": "12", "burger-joint": "2x",
                 "sneaker-drop": "100", "awareness-campaign": "0", "sale-week": "70%"}.get(p["slug"], "NEW")
    if st == "minimal":
        label = p["c"]["name"]
    if st == "editorial":
        label = f"{p['c']['name']} · {p['kicker']}"
    top = '<div class="bandtop"></div>' if st == "arabic" else (
        '<div class="top"></div>' if st == "corporate" else "")
    if st == "editorial":
        mast = (f'<div class="mast"><span class="nm" style="font-size:13px;letter-spacing:.26em;'
                f'text-transform:uppercase">{esc(p["brand"])}</span>'
                f'<span class="folio">{esc(p["kicker"])}</span></div>')
    else:
        mast = (f'<div class="mark"><span class="glyph"></span>'
                f'<span class="nm">{esc(p["brand"])}</span></div>')
    sticker = '<div class="sticker">جديد<br>NEW</div>' if st == "bold" else ""
    kick = "" if st == "editorial" else f'<div class="kicker" style="margin-top:26px">{esc(p["kicker"])}</div>'
    return f"""<section class="panel p1">{top}{mast}{kick}
      {hero(st, label)}
      <h1 style="margin-top:26px">{head_html(p['head'])}</h1>
      <p class="sub" style="margin-top:14px">{esc(p['sub'])}</p>
      <div style="margin-top:auto;padding-top:18px">
        <div class="rule" style="margin-bottom:11px"></div>
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <span style="font-size:15px;font-weight:600;letter-spacing:.02em">{esc(p['c']['phone'])}</span>
          <span class="folio">{esc(p['c']['site'])}</span>
        </div>
      </div>{sticker}
    </section>"""


def p2(p):
    st = p["style"]
    head = {"bold": "الأسعار · PRICES", "corporate": "Rates and terms",
            "playful": "الأسعار", "arabic": "قائمة الأسعار",
            "minimal": "Rates", "editorial": "المحتوى"}[st]
    if st == "editorial":
        body = []
        for i, (t, d, pr) in enumerate(p["items"], 1):
            body.append(f"""<div class="num"><span class="n">{i:02d}</span>
              <span class="t">{esc(t)}</span><span class="pr">{esc(pr)}</span>
              <span class="d">{esc(d)}</span></div>""")
        inner = f"""<div class="kicker" style="margin-bottom:14px">{head}</div>
          {''.join(body)}
          <div style="margin-top:auto"><div class="quote">{esc(p['sub'])}</div></div>"""
    else:
        rows = "".join(
            f'<li><span class="t">{esc(t)}</span><span class="d">{esc(d)}</span>'
            f'<span class="pr">{esc(pr)}</span></li>' for t, d, pr in p["items"])
        if st == "corporate":
            headhtml = f'<div class="head">{head}</div>'
        elif st == "arabic":
            headhtml = f'<div class="head">{head}</div>'
        elif st == "minimal":
            headhtml = f'<div class="head">{head}</div>'
        elif st == "playful":
            headhtml = f'<div style="margin-bottom:14px"><span class="tag">{head}</span></div>'
        else:
            headhtml = f'<div class="head">{head}</div>'
        ar = is_ar(p)
        facts = [(str(len(p["items"])), "خدمات" if ar else "services"),
                 (p.get("hours", "٩ — ١١" if ar else "9 — 9"), "المواعيد" if ar else "open"),
                 (p["c"]["addr"].split("،")[0][:14], "الموقع" if ar else "where")]
        striplabel = {"bold": head.split("·")[0].strip(), "minimal": p["c"]["name"],
                      "corporate": ""}.get(st, "")
        strip = "" if st in ("editorial", "playful") else hero(st, striplabel, small=True).replace('class="hero"', 'class="hero strip"')
        inner = f"""{headhtml}
          {strip}
          <ul class="rows">{rows}</ul>
          <div style="margin-top:auto;padding-top:22px">
            <div class="rule" style="margin-bottom:16px"></div>
            <div class="facts">
              {''.join(f'<div><b>{esc(b)}</b>{esc(l)}</div>' for b, l in facts)}
            </div>
          </div>"""
    return f'<section class="panel p2">{inner}</section>'


def p3(p):
    st = p["style"]
    c = p["c"]
    if st == "corporate":
        return f"""<section class="panel p3">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <div class="mark"><span class="glyph" style="background:#FDC403"></span>
              <span class="nm">{esc(c['name'])}</span></div>
            <div class="qr"></div>
          </div>
          {hero('corporate').replace('class="hero"','class="hero sm"')}
          <div style="margin-top:auto">
            <div class="kicker">Contact</div>
            <div style="font-size:31px;font-weight:600;margin:8px 0 6px">{esc(c['phone'])}</div>
            <div class="fine">{esc(c['site'])} · {esc(c['addr'])}</div>
          </div>
          <div class="bandb"><span>{esc(c['name'])} · {esc(p['kicker'])}</span></div>
        </section>"""
    if st == "playful":
        return f"""<section class="panel p3">
          <div class="mark"><span class="glyph" style="border-radius:999px"></span>
            <span class="nm">{esc(c['name'])}</span></div>
          {hero('playful').replace('class="hero"','class="hero sm"')}
          <div style="margin-top:auto"><div class="card">
            <div class="kicker" style="margin-bottom:8px">{esc(p['kicker'])}</div>
            <div style="font-size:27px;font-weight:800;margin-bottom:7px">{esc(c['phone'])}</div>
            <div class="fine">{esc(c['addr'])}<br>{esc(c['site'])}</div>
          </div></div>
        </section>"""
    if st == "editorial":
        return f"""<section class="panel p3">
          <div class="mast" style="display:flex;justify-content:space-between;
            border-bottom:2px solid var(--ink);padding-bottom:9px">
            <span class="nm" style="font-size:13px;letter-spacing:.26em;text-transform:uppercase">
              {esc(c['name'])}</span><span class="folio">03</span></div>
          {hero('editorial', 'صورة من الأرشيف').replace('class="hero"','class="hero sm"')}
          <div style="margin-top:auto">
            <div style="font-size:24px;font-weight:600">{esc(c['phone'])}</div>
            <div class="fine" style="margin-top:7px">{esc(c['addr'])}<br>{esc(c['site'])}</div>
            <div class="fine" style="margin-top:18px;border-top:1px solid rgba(0,0,0,.2);padding-top:11px">
              نموذج تصميم · مُمَيّز</div>
          </div>
        </section>"""
    seal = '<div class="seal"></div>' if st == "arabic" else ""
    return f"""<section class="panel p3">
      <div class="mark"><span class="glyph"></span><span class="nm">{esc(c['name'])}</span></div>
      {hero(st, p['brand'].split()[0]).replace('class="hero"','class="hero sm"')}
      <div style="margin-top:auto">
        <div class="kicker" style="margin-bottom:10px">{esc(p['kicker'])}</div>
        <div style="font-size:33px;font-weight:700;margin-bottom:9px">{esc(c['phone'])}</div>
        <div class="fine">{esc(c['addr'])}<br>{esc(c['site'])}</div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:24px">
          <div class="qr"></div><span class="folio">03</span>
        </div>
      </div>{seal}
    </section>"""


def render_html(p):
    d = "rtl" if is_ar(p) else "ltr"
    return f"""<!DOCTYPE html><html lang="{'ar' if d=='rtl' else 'en'}" dir="{d}"><head>
<meta charset="utf-8"><title>{esc(p['brand'])}</title><style>{css_for(p)}</style></head>
<body class="st-{p['style']}"><div class="sheet">
{p1(p)}{p2(p)}{p3(p)}
<div class="fold a"></div><div class="fold b"></div>
</div></body></html>"""


def main():
    only = sys.argv[1] if len(sys.argv) > 1 else None
    for i, p in enumerate(PIECES, 1):
        path = os.path.join(OUT_HTML, f"{i:02d}-{p['style']}-{p['slug']}.html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(render_html(p))
        if only and only not in path:
            continue
        png = os.path.join(OUT_PNG, f"{i:02d}-{p['style']}-{p['slug']}.png")
        subprocess.run([
            "google-chrome", "--headless=new", "--disable-gpu", "--hide-scrollbars",
            "--force-device-scale-factor=2", "--window-size=1600,1131",
            "--virtual-time-budget=2000", f"--screenshot={png}", f"file://{path}"
        ], capture_output=True, timeout=90)
        print(("ok  " if os.path.exists(png) else "FAIL") + f" {i:02d} {p['style']}", flush=True)


if __name__ == "__main__":
    main()
