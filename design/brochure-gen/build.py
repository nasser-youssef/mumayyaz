# -*- coding: utf-8 -*-
"""Build the brochure category: render, optimise, name, and emit manifest rows."""
import json
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen
from data import PIECES

HERE = os.path.dirname(os.path.abspath(__file__))
PNG = os.path.join(HERE, "png")
SITE = "/workspace/mumayyaz/assets/work/brochure"

# round-robin across styles so the grid never shows six of the same look in a row,
# with the Arabic tri-fold opening the category
STYLE_ORDER = ["arabic", "minimal", "bold", "corporate", "playful", "editorial"]
by_style = {s: [p for p in PIECES if p["style"] == s] for s in STYLE_ORDER}
ordered = []
for i in range(6):
    for s in STYLE_ORDER:
        if i < len(by_style[s]):
            ordered.append(by_style[s][i])

TITLES = {
    "pizza-mumayyaz": ("بروشور مطعم بيتزا", "ثلاثي الطي · عربي أولاً"),
    "dental-clinic": ("بروشور عيادة أسنان", "ثلاثي الطي · خدمات وأسعار"),
    "training-center": ("بروشور مركز تدريب", "ثلاثي الطي · دورات"),
    "real-estate": ("بروشور مشروع سكني", "ثلاثي الطي · وحدات وأسعار"),
    "pharmacy-services": ("بروشور صيدلية", "ثلاثي الطي · خدمات"),
    "seafood-menu": ("قائمة مطعم بحري", "ثلاثي الطي · موسمي"),
    "skin-clinic": ("Brochure, skin clinic", "Tri-fold · rates"),
    "art-gallery": ("Brochure, gallery exhibition", "Tri-fold · programme"),
    "photo-studio": ("Brochure, photo studio", "Tri-fold · services"),
    "accounting-office": ("Brochure, accounting office", "Tri-fold · fees"),
    "calm-gym": ("Brochure, training studio", "Tri-fold · sessions"),
    "software-house": ("Brochure, software studio", "Tri-fold · process"),
    "fight-gym": ("Gym opening brochure", "Tri-fold · bold"),
    "music-festival": ("Festival brochure", "Tri-fold · programme"),
    "burger-joint": ("Burger menu brochure", "Tri-fold · prices"),
    "sneaker-drop": ("Sneaker drop brochure", "Tri-fold · announcement"),
    "awareness-campaign": ("حملة توعية صحية", "ثلاثي الطي · توعية"),
    "sale-week": ("Sale week brochure", "Tri-fold · retail"),
    "business-bank": ("Business banking brochure", "Tri-fold · rates"),
    "insurance-plan": ("Corporate insurance brochure", "Tri-fold · cover"),
    "food-factory": ("Contract manufacturing brochure", "Tri-fold · capacity"),
    "logistics-company": ("Freight brochure", "Tri-fold · tariffs"),
    "business-school": ("Executive education brochure", "Tri-fold · modules"),
    "solar-company": ("Solar brochure", "Tri-fold · systems"),
    "nursery": ("بروشور حضانة", "ثلاثي الطي · أسعار"),
    "ice-cream-shop": ("Ice cream shop brochure", "Tri-fold · menu"),
    "kids-library": ("Library brochure", "Tri-fold · membership"),
    "play-city": ("Indoor play brochure", "Tri-fold · passes"),
    "bakery": ("بروشور مخبز", "ثلاثي الطي · قائمة"),
    "summer-club": ("Summer camp brochure", "Tri-fold · programme"),
    "culture-magazine": ("ملف مجلة ثقافية", "ثلاثي الطي · تحريري"),
    "book-fair": ("بروشور معرض كتاب", "ثلاثي الطي · برنامج"),
    "literary-conference": ("بروشور مؤتمر أدبي", "ثلاثي الطي · جلسات"),
    "museum-guide": ("دليل زائر متحف", "ثلاثي الطي · قاعات"),
    "theatre-season": ("بروشور موسم مسرحي", "ثلاثي الطي · عروض"),
    "medical-journal": ("ملف مجلة طبية", "ثلاثي الطي · مراجعة"),
}


def sh(*args):
    r = subprocess.run(args, capture_output=True, text=True)
    if r.returncode:
        print("FAIL", args[0], r.stderr[:300])
    return r.returncode == 0


def main():
    os.makedirs(SITE, exist_ok=True)
    items = []
    for n, p in enumerate(ordered, 1):
        src = os.path.join(PNG, f"{PIECES.index(p)+1:02d}-{p['style']}-{p['slug']}.png")
        if not os.path.exists(src):
            # render on demand
            gen.main(f"{PIECES.index(p)+1:02d}-")
        slug = f"brochure-{n:02d}-{p['slug']}"
        big = os.path.join(SITE, slug + ".jpg")
        thumb = os.path.join(SITE, slug + "-800.jpg")
        sh("magick", src, "-resize", "1600x1600>", "-quality", "82", "-strip",
           "-interlace", "Plane", big)
        sh("magick", src, "-resize", "800x800>", "-quality", "80", "-strip",
           "-interlace", "Plane", thumb)
        t, note = TITLES.get(p["slug"], (p["brand"], p["kicker"]))
        items.append(dict(category="brochure", style=p["style"],
                          file=f"brochure/{slug}.jpg", thumb=f"brochure/{slug}-800.jpg",
                          title=t, note=note, ratio="a4l"))
    json.dump(items, open(os.path.join(HERE, "items.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    kb = sum(os.path.getsize(os.path.join(SITE, i["file"].split("/")[1])) for i in items) / 1024
    tkb = sum(os.path.getsize(os.path.join(SITE, i["thumb"].split("/")[1])) for i in items) / 1024
    print(f"{len(items)} pieces · full {kb:.0f} KB · thumbs {tkb:.0f} KB")
    from collections import Counter
    print(Counter(i["style"] for i in items))


if __name__ == "__main__":
    main()
