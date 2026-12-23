# Work images

Drop your exports here. The page picks them up by file name, nothing to edit.

- Names: `work-01.jpg`, `work-02.jpg` ... `work-08.jpg` (exactly, lower case, two digits).
- Format: JPG, quality about 80. PNG is fine too, but then name the file `.png` and change the
  `src` in index.html from `.jpg` to `.png` for that slot.
- Size: portrait 1200 x 1500 px (4:5) for posters, banners and cards. Landscape 1600 x 900 (16:9)
  for banners and slides. Keep each under 400 KB.
- Until a file exists the slot shows a designed placeholder, so the page never looks broken.

Slots on the page, in order:

| File | Slot | What it should show |
| --- | --- | --- |
| work-01.jpg | 01 | Poster |
| work-02.jpg | 02 | Banner |
| work-03.jpg | 03 | Brochure or flyer |
| work-04.jpg | 04 | Business card |
| work-05.jpg | 05 | Logo |
| work-06.jpg | 06 | Invitation |
| work-07.jpg | 07 | Certificate or worksheet |
| work-08.jpg | 08 | Presentation or chart |

## Logo

Drop your logo at `assets/brand/logo.png` (square, at least 200 x 200, transparent PNG).
It replaces the wordmark in the header automatically. Remove the file and the wordmark comes back.
If you prefer SVG, name it `logo.svg` and change the `src` in the header from `logo.png` to `logo.svg`.
