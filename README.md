# مُمَيّز — Mumayyaz

Arabic-first 3D services and design showcase for the مُمَيّز freelance brand.

Static site: `index.html` plus `assets/` (self-hosted fonts, logo, work images). No build step, no trackers, no third-party requests.

## Editing

- **Your work images:** drop files at `assets/work/work-01.jpg` … `work-08.jpg`. Sizes and naming are in `assets/work/README.md`.
- **Your logo:** `assets/brand/logo.png` (the current one is cut out from the file you sent; `logo-source.jpg` keeps the original).
- **Copy:** all text lives in `index.html`, in Arabic, RTL.

## Contact

The contact form composes a `mailto:` message in the visitor's own mail app. Nothing is submitted to a server, because GitHub Pages serves static files only. See `SECURITY.md` for the exact behaviour and what a real form backend would need.

## Tools page

`tools.html` - PDF and image utilities that run entirely in the browser (pdf-lib and pdf.js, both vendored in `assets/vendor/`, loaded only when a tool is used).

| Tool | How it works | Honest limit |
| --- | --- | --- |
| Images to PDF | canvas re-encode, then pdf-lib pages | JPEG/PNG/WebP only |
| Compress images | canvas re-encode at chosen quality | real re-encode, shows before/after |
| Upscale + sharpen | high-quality resampling plus unsharp mask | resampling, not invented detail |
| Merge PDF | pdf-lib copyPages | 300 pages total |
| Extract pages | pdf-lib, range parser | - |
| Rotate / delete pages | pdf-lib | cannot leave zero pages |
| PDF to images | pdf.js render | first 30 pages per run |
| Compress PDF | renders pages to JPEG at chosen dpi | text becomes an image; refuses when it makes the file bigger |

Measured on a 4-page 104KB text PDF: compress at 110dpi produced 232KB, at 150dpi 525KB - the page reports that instead of pretending it worked. Video compression is not enabled: it needs ffmpeg.wasm (~31MB) and has not been measured on a phone yet.
