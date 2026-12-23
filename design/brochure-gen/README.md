# Brochure samples — how they are made

Every image in `assets/work/brochure/` comes out of these three files. Nothing is
hand-exported, so a change to a style is a change to one place.

```
python3 gen.py      # writes html/ + renders each piece to png/ at 3200x2262
python3 build.py    # resizes to 1600 + 800 thumbs, names them, writes items.json
```

- `data.py` — the 36 pieces: brand, headline, four priced rows, contact block.
  Adding a piece is one dict. Arabic pieces set their own copy; the renderer
  switches to RTL when the headline contains Arabic.
- `gen.py` — the layout. One flat tri-fold per piece: three 528 px panels,
  1600x1131 in total (A4 landscape, the flat size of a tri-fold). Six styles
  (`minimal`, `bold`, `corporate`, `playful`, `editorial`, `arabic`), each with
  its own type, colour and panel furniture.
- `build.py` — the running order (round robin across the six styles, Arabic
  tri-fold first) and the manifest rows.

Needs `google-chrome` and ImageMagick. Fonts are the system Noto Arabic
families, so nothing is downloaded at render time.
