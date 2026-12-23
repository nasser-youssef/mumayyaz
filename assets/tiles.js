/* Tile transition between the homepage and the samples page.
   A grid of square tiles, each carrying one of his real pieces, animates in on
   the way out and lifts away on the way in.

   Rules this file keeps:
   - it never blocks navigation: the click always navigates, at the latest when
     the deadline passes, whether or not a single thumbnail ever loaded;
   - reduced motion, save-data, a 2G-class connection or a low-memory phone get
     a plain quick fade instead of the grid;
   - the back button is never trapped: the overlay never touches history, and a
     page restored from the back/forward cache drops it immediately;
   - with JS off nothing happens at all: plain links, plain navigation. */
(function () {
  'use strict';

  var KEY = 'mmz:tiles';
  var root = document.documentElement;
  var params = new URLSearchParams(location.search);
  var mode = params.get('tiles') || '';
  try { if (mode) sessionStorage.setItem('mmz:mode', mode); else mode = sessionStorage.getItem('mmz:mode') || ''; } catch (e) {}
  if (mode === 'off') return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn = navigator.connection || {};
  var slowNet = !!conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '');
  var lowMem = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
  var plain = reduced || slowNet || lowMem;
  if (mode === 'slow' || mode === 'on') plain = false;   /* dev hook: force the grid at normal speed (on) or stretched (slow) */
  var SPEED = mode === 'slow' ? 6 : 1;               /* dev hook: stretch it for a photograph */
  var T = function (ms) { return Math.round(ms * SPEED); };

  var OUT_MS = plain ? 120 : T(300);                 /* tiles land */
  var OUT_NAV = plain ? 90 : T(330);                 /* navigate here, loaded or not */
  var IN_MS = plain ? 140 : T(380);                  /* tiles lift away */
  var READY_CAP = plain ? 90 : 260;                  /* longest we wait for pictures to decode */

  var stats = { frames: 0, ms: 0, tiles: 0, plain: plain, skipped: 0 };
  window.__mmzTiles = stats;

  /* ---------- the pictures ---------- */
  function thumbs() {
    var out = [], w = window.MUMAYYAZ_WORK;
    if (w && w.items) {
      for (var i = 0; i < w.items.length && out.length < 18; i++) {
        var it = w.items[i];
        if (it && it.thumb) out.push('assets/work/' + it.thumb);
      }
    }
    if (!out.length) {
      out = ['assets/brand/3d/chain.webp', 'assets/brand/3d/star.webp', 'assets/brand/3d/slabs.webp'];
    }
    return out;
  }

  /* ---------- warm the pictures before they are needed ---------- */
  function warm() {
    var pics = thumbs();
    for (var i = 0; i < pics.length; i++) {
      var im = new Image();
      im.decoding = 'async';
      im.src = pics[i];
    }
  }
  if (document.readyState === 'complete') setTimeout(warm, 350);
  else window.addEventListener('load', function () { setTimeout(warm, 250); });

  /* ---------- the grid ---------- */
  function layout() {
    var w = window.innerWidth || 1024, h = window.innerHeight || 768;
    var cols = w < 560 ? 3 : (w < 900 ? 4 : 5);
    var pad = Math.max(6, Math.min(14, Math.round(w * 0.009)));
    var gap = pad;
    var cellW = (w - pad * 2 - gap * (cols - 1)) / cols;
    var fit = Math.max(2, Math.floor((h - pad * 2 + gap) / (cellW + gap)));
    /* 5x3 on desktop; on a narrow screen keep the 3 columns and take as many
       rows as the height holds, so the wall fills the screen instead of
       floating in a band of cream. */
    var rows = cols >= 5 ? 3 : (cols === 4 ? Math.min(3, fit) : Math.max(3, fit));
    var cellH = (h - pad * 2 - gap * (rows - 1)) / rows;
    var cell = Math.floor(Math.min(cellW, cellH));   /* square, and it fits both ways */
    return { cols: cols, rows: rows, count: cols * rows, cell: cell, pad: pad, gap: gap };
  }

  function style() {
    if (document.getElementById('mmz-tiles-css')) return;
    var s = document.createElement('style');
    s.id = 'mmz-tiles-css';
    s.textContent = [
      'html.mmz-entering body{opacity:0!important}',
      '.mmz-tiles{position:fixed;inset:0;z-index:9999;display:grid;overflow:hidden;',
      '  background:#FAF2DB;pointer-events:none;align-content:center;',
      '  gap:var(--gap,10px);padding:var(--pad,10px);',
      '  grid-template-columns:repeat(var(--c,5),var(--cell,20vw));',
      '  grid-auto-rows:var(--cell,20vw);justify-content:center;}',
      '.mmz-tiles .scrim{position:absolute;inset:0;background:rgba(24,16,10,.16);',
      '  pointer-events:none;z-index:2;}',
      '.mmz-tiles .t{position:relative;overflow:hidden;background:#EFE3C6;',
      '  transform:scale(.62);opacity:0;will-change:transform,opacity;',
      '  transition:transform ' + (plain ? 90 : T(300)) + 'ms cubic-bezier(.22,.9,.24,1),',
      '             opacity ' + (plain ? 90 : T(220)) + 'ms linear;}',
      '.mmz-tiles .t img{width:100%;height:100%;object-fit:cover;display:block;',
      '  filter:saturate(1.02) contrast(1.02);}',
      '.mmz-tiles.on .t{transform:scale(1);opacity:1}',
      '.mmz-tiles.out .t{transform:scale(1.14);opacity:0;',
      '  transition:transform ' + (plain ? 120 : T(380)) + 'ms cubic-bezier(.4,0,.2,1),',
      '             opacity ' + (plain ? 120 : T(300)) + 'ms linear;}',
      '.mmz-tiles.out{transition:opacity ' + (plain ? 120 : T(240)) + 'ms linear;opacity:0}',
      '@media (prefers-reduced-motion: reduce){.mmz-tiles .t,.mmz-tiles.out .t{transform:none!important}}'
    ].join('');
    (document.head || root).appendChild(s);
  }

  function build() {
    style();
    var L = layout(), pics = thumbs();
    var box = document.createElement('div');
    box.className = 'mmz-tiles';
    box.setAttribute('aria-hidden', 'true');
    box.style.setProperty('--c', L.cols);
    box.style.setProperty('--cell', L.cell + 'px');
    box.style.setProperty('--gap', L.gap + 'px');
    box.style.setProperty('--pad', L.pad + 'px');
    var frag = document.createDocumentFragment();
    for (var i = 0; i < L.count; i++) {
      var t = document.createElement('div');
      t.className = 't';
      t.style.transitionDelay = plain ? '0ms' : T(Math.min(240, i * 7)) + 'ms';
      var im = document.createElement('img');
      im.alt = '';
      im.decoding = 'async';
      im.loading = 'eager';
      im.src = pics[i % pics.length];
      im.addEventListener('error', function () { this.style.display = 'none'; });
      t.appendChild(im);
      frag.appendChild(t);
    }
    box.appendChild(frag);
    var scrim = document.createElement('div');
    scrim.className = 'scrim';
    box.appendChild(scrim);
    stats.tiles = L.count;
    return box;
  }

  /* ---------- frame accounting, for the report ---------- */
  function watch(box, ms) {
    var t0 = performance.now(), last = t0, frames = 0;
    function tick(now) {
      frames++;
      last = now;
      stats.frames = frames;                       /* live, so a probe can read mid-flight */
      stats.ms = Math.round(now - t0);
      if (now - t0 < ms) requestAnimationFrame(tick);
      else {
        stats.frames = frames;
        stats.ms = Math.round(now - t0);
        stats.skipped = Math.max(0, Math.round((now - t0) / 16.7) - frames);
      }
    }
    requestAnimationFrame(tick);
  }

  /* ---------- going out ---------- */
  var leaving = false;

  function isInternal(a) {
    if (!a || !a.href) return false;
    if (a.target && a.target !== '_self') return false;
    if (a.hasAttribute('download')) return false;
    var u;
    try { u = new URL(a.href, location.href); } catch (e) { return false; }
    if (u.origin !== location.origin) return false;
    var name = u.pathname.split('/').pop() || 'index.html';
    if (name === '') name = 'index.html';
    return name === 'index.html' || name === 'work.html' || name === 'tools.html' || name === 'assistant.html';
  }

  function leave(href) {
    leaving = true;
    var navAt = OUT_NAV;
    try { sessionStorage.setItem(KEY, String(Date.now())); } catch (e) {}

    if (plain) {
      var veil = document.createElement('div');
      veil.className = 'mmz-tiles';
      veil.setAttribute('aria-hidden', 'true');
      veil.style.setProperty('--c', '1');
      veil.style.opacity = '0';
      veil.style.transition = 'opacity ' + OUT_MS + 'ms linear';
      document.body.appendChild(veil);
      requestAnimationFrame(function () { veil.style.opacity = '1'; });
      setTimeout(function () { location.href = href; }, navAt);
      return;
    }

    var box = build();
    document.body.appendChild(box);
    /* the tiles are only worth showing with pictures in them: wait for the first
       few to decode, but never past READY_CAP */
    var imgs = box.querySelectorAll('img');
    var ready = 0, need = Math.min(imgs.length, 6), t0 = performance.now();
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].complete && imgs[i].naturalWidth) ready++;
      else imgs[i].addEventListener('load', function () { ready++; });
    }
    (function wait() {
      var waited = performance.now() - t0;
      if (ready >= need || waited >= READY_CAP) {
        box.classList.add('on');
        watch(box, OUT_MS + 120);
        setTimeout(function () { location.href = href; }, Math.max(60, navAt - waited));
        return;
      }
      requestAnimationFrame(wait);
    })();
  }

  document.addEventListener('click', function (e) {
    if (leaving || e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!isInternal(a)) return;
    var u = new URL(a.href, location.href);
    var here = (location.pathname.split('/').pop() || 'index.html');
    var there = (u.pathname.split('/').pop() || 'index.html');
    if (here === there) return;   /* same page: let anchors scroll, logo click is a no-op */
    e.preventDefault();
    leave(u.href);
  }, true);

  /* ---------- arriving ---------- */
  function arrive() {
    var fresh = 0;
    try { fresh = +sessionStorage.getItem(KEY) || 0; } catch (e) {}
    var isFresh = fresh && Date.now() - fresh < 5000;
    try { sessionStorage.removeItem(KEY); } catch (e) {}

    root.classList.remove('mmz-entering');
    if (!isFresh) return;

    if (plain) {
      var veil = document.createElement('div');
      veil.className = 'mmz-tiles';
      veil.setAttribute('aria-hidden', 'true');
      veil.style.setProperty('--c', '1');
      veil.style.background = '#FAF2DB';
      document.body.appendChild(veil);
      requestAnimationFrame(function () { veil.style.transition = 'opacity ' + IN_MS + 'ms linear'; veil.style.opacity = '0'; });
      setTimeout(function () { if (veil.parentNode) veil.parentNode.removeChild(veil); }, IN_MS + 80);
      return;
    }

    var box = build();
    box.classList.add('on');
    document.body.appendChild(box);
    /* one frame at full strength, then lift away */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        box.classList.add('out');
        watch(box, IN_MS + 80);
        setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, IN_MS + 120);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrive);
  else arrive();

  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    leaving = false;
    root.classList.remove('mmz-entering');
    var old = document.querySelectorAll('.mmz-tiles');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
  });
})();
