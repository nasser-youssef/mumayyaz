/* مُمَيّز — the shared motion layer, taken from the three source heroes:
   the background loop scrubs with horizontal pointer movement, an intro line
   blurs, a mono line types itself with a blinking cursor, and the pill row
   rises shortly after load. Everything is off under prefers-reduced-motion. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce) document.body.classList.add('mf-motion');

  /* 1. background loop scrubbed by horizontal pointer position */
  var bg = document.querySelector('.mf-bg');
  if (bg) {
    if (reduce) {
      bg.removeAttribute('autoplay');
      try { bg.pause(); } catch (e) {}
    } else {
      bg.muted = true;
      bg.setAttribute('muted', '');
      bg.playsInline = true;
      var dur = 0, ready = false, target = 0.5, cur = 0.5;
      function readDur() {
        if (bg.duration && isFinite(bg.duration) && bg.duration > 0) { dur = bg.duration; ready = true; }
      }
      bg.addEventListener('loadedmetadata', readDur);
      readDur();
      var pr = bg.play();
      if (pr && pr.catch) pr.catch(function () {});
      bg.addEventListener('playing', function () { try { bg.pause(); } catch (e) {} readDur(); }, { once: true });
      addEventListener('mousemove', function (e) {
        target = Math.max(0, Math.min(1, e.clientX / (innerWidth || 1)));
      }, { passive: true });
      addEventListener('touchmove', function (e) {
        var t = e.touches && e.touches[0];
        if (t) target = Math.max(0, Math.min(1, t.clientX / (innerWidth || 1)));
      }, { passive: true });
      (function tick() {
        if (ready) {
          cur += (target - cur) * 0.06;
          var t = cur * (dur - 0.06);
          if (Math.abs(bg.currentTime - t) > 0.03) { try { bg.currentTime = t; } catch (e) {} }
        }
        requestAnimationFrame(tick);
      })();
    }
  }

  /* 2. the mono line types itself, cursor blinks */
  Array.prototype.forEach.call(document.querySelectorAll('[data-type]'), function (el) {
    var full = el.getAttribute('data-type') || '';
    el.textContent = '';
    var txt = document.createElement('span');
    var cur = document.createElement('i');
    cur.className = 'mf-cur';
    el.appendChild(txt);
    el.appendChild(cur);
    if (reduce) { txt.textContent = full; cur.style.display = 'none'; return; }
    var i = 0;
    setTimeout(function run() {
      txt.textContent = full.slice(0, ++i);
      if (i < full.length) setTimeout(run, 34 + Math.random() * 38);
    }, 420);
  });

  /* 3. the pill row fades and slides up shortly after load */
  Array.prototype.forEach.call(document.querySelectorAll('[data-enter]'), function (box) {
    Array.prototype.forEach.call(box.children, function (c, i) { c.style.setProperty('--i', i); });
    box.classList.add('mf-enter');
  });

  /* 4. staggered reveal for section children */
  var groups = document.querySelectorAll('.stagger');
  if (groups.length) {
    if (!('IntersectionObserver' in window) || reduce) {
      Array.prototype.forEach.call(groups, function (g) { g.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
      Array.prototype.forEach.call(groups, function (g, gi) {
        Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--i', i % 6); });
        io.observe(g);
      });
    }
  }
})();
