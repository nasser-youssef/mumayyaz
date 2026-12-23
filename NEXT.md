# Next work on this site

## 1. Background removal ("magic layer") - own page, on demand
- Page: `cutout.html`, linked from the tools page and the home services list. Never loaded from the home page.
- Model: `@imgly/background-removal` (~40MB ONNX model, cached by the browser after the first download). Show the download size, a progress bar and a cancel before it starts.
- After cut-out: checkerboard canvas, controls for hue / saturation / brightness / contrast / scale / flip, and a tint fill that respects alpha. Export transparent PNG at a chosen size.
- Hard rule: if the model cannot run (no WASM, out of memory, download failed), say so and stop. Never return the original image as if it were cut out.
- Must be measured on a real phone before it ships: model download time, peak memory, time per image at 1000px and 2000px. If it cannot finish a 12MP photo on a mid-range phone, cap the input size and say so on the page.

## 2. Video compression
- ffmpeg.wasm core is ~31MB. Load only after a video is chosen, warn about mobile data, show an estimate before starting.
- Refuse files above a measured safe size instead of hanging the tab.
- Needs the same phone measurement as above before it is enabled.

## 3. Waiting on him
- `assets/work/work-01.jpg` … `work-08.jpg` (4:5 portrait 1200x1500 or 16:9 1600x900, under 400KB).
- A replacement logo at `assets/brand/logo.png` if he wants a different mark.

## Measured so far (headless Chrome, deployed code)
- imagesToPdf: 3 images 670KB -> 631KB, 80ms
- compressImage: 220KB -> 96KB at q60, 32ms
- upscale: 1600x1200 -> 3200x2400 with sharpen 0.6, 487ms
- merge 2x4 pages -> 8 pages, 17ms
- extract 2-3 -> 2 pages, 9ms
- rotate/delete -> 3 pages, 8ms
- pdfToImages 4 pages at 1.5x -> 217ms
- compressPdf on a 104KB text PDF: 232KB at 110dpi (+123%), 525KB at 150dpi (+404%) - the tool refuses to present that as a win.
