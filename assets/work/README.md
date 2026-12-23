# Work images — naming and folders

The gallery on `work.html` reads one file: `assets/work/manifest.js`. Adding a piece is two steps, no layout code.

## 1. Drop the file

```
assets/work/<category>/<category>-<NN>-<slug>.jpg
```

- `<category>` is one of the folder names below (lower case, with the dash).
- `<NN>` is two digits, in the order you want them shown: `01`, `02`, … `12`, then `13` and up.
- `<slug>` is two or three English words with dashes: `medicine-poster`, `space-talk`, `brand-identity`.
- Format: JPG, quality ~82, longest side 1600 px, under 400 KB. PNG only when it has transparency (logos).
- Optional thumbnail: same name plus `-800` before the extension, 800 px longest side, under 120 KB. The page uses it on phones and in the grid.

Folders:

| Folder | What goes in it |
| --- | --- |
| `poster/` | بوسترات — medicine, engineering, space, events, awareness |
| `presentation/` | عروض تقديمية — slides, decks, charts |
| `brochure/` | بروشورات — flat tri-folds, `a4l` ratio, made by `design/brochure-gen/` |
| `banner/` | بانرات |
| `flyer/` | فلايرز |
| `business-card/` | كروت شخصية |
| `invitation/` | دعوات |
| `logo/` | لوجوهات وهويات |
| `social/` | سوشيال ميديا |
| `video/` | فيديو وريلز — use a still frame as the image |
| `educational/` | مواد تعليمية — worksheets, flashcards, lesson plans |
| `documents/` | ملفات وتقارير — CVs, reports, collages |

## 2. Add one line to the manifest

```js
items: [
  { category: 'poster', file: 'poster/poster-01-medicine.jpg', thumb: 'poster/poster-01-medicine-800.jpg',
    title: 'بوستر حملة توعية طبية', note: 'طباعة A3', ratio: '4:5' },
  { category: 'presentation', file: 'presentation/presentation-01-space-talk.jpg',
    title: 'عرض عن الفضاء', note: '24 سلايد', ratio: '16:9' }
]
```

- `title` shows under the thumbnail and in the big view.
- `note` is optional.
- `ratio` is `4:5` (default), `16:9`, `1:1`, `a4` (portrait) or `a4l` (landscape, for flat tri-fold spreads). It only reserves the space so the grid does not jump while loading.

## Generating the 800 px thumbnail

macOS, one file:

```
sips -Z 800 poster/poster-01-medicine.jpg --out poster/poster-01-medicine-800.jpg
```

ImageMagick, a whole folder:

```
mogrify -path poster -resize 800x800\> -quality 82 -suffix -800 poster/*.jpg
```

Until a category has pieces, its gallery shows a designed empty state, so the page never looks broken.


## The variety rule

No category may be one look repeated. Each category covers six styles, roughly six pieces each by the time it reaches ~35:

| style id | بالعربي |
| --- | --- |
| `minimal` | هادئ ومينيمال |
| `bold` | جريء وملوّن |
| `corporate` | مؤسسي ونظيف |
| `playful` | مرح وخفيف |
| `editorial` | تحريري وتايبوجرافي |
| `arabic` | عربي أولاً — layout designed in Arabic, not a translated Western one |

Tag every piece with one `style` in the manifest. The gallery shows a second filter row for style, with counts, so the mix is visible at a glance and a lopsided category is obvious.
