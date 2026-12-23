/* Full-screen section deck with a portal transition.
   Wheel, swipe, arrow keys, space and the nav buttons move between sections;
   nothing here touches the tools page or the admin dashboard. */
(function () {
  'use strict';
  var deck = document.getElementById('deck');
  if (!deck) return;

  var panels = Array.prototype.slice.call(deck.querySelectorAll('.panel'));
  if (panels.length < 2) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = window.matchMedia('(max-width: 720px)').matches;
  var DURATION = reduce ? 120 : (mobile ? 420 : 620);
  var current = 0;
  var locked = false;

  var IDS = { 'p-start': '', 'p-services': 'services', 'p-work': 'work', 'p-tools': 'tools', 'p-why': 'why', 'p-contact': 'contact' };

  function indexFromHash() {
    var hash = (location.hash || '').replace('#', '');
    if (!hash) return 0;
    for (var i = 0; i < panels.length; i++) {
      if (IDS[panels[i].id] === hash) return i;
    }
    return 0;
  }

  function setOrigin(x, y) {
    if (typeof x !== 'number') { x = window.innerWidth / 2; y = window.innerHeight / 2; }
    var px = Math.max(0, Math.min(100, (x / window.innerWidth) * 100));
    var py = Math.max(0, Math.min(100, (y / window.innerHeight) * 100));
    panels.forEach(function (panel) {
      panel.style.setProperty('--px', px.toFixed(2) + '%');
      panel.style.setProperty('--py', py.toFixed(2) + '%');
    });
  }

  function activate(index, originX, originY) {
    index = (index + panels.length) % panels.length;
    if (index === current && panels[current].classList.contains('active')) return;
    setOrigin(originX, originY);
    var outgoing = panels[current];
    var incoming = panels[index];

    locked = true;
    panels.forEach(function (panel) { panel.classList.remove('leaving'); });
    outgoing.classList.remove('active');
    outgoing.classList.add('leaving');
    incoming.classList.add('active');
    incoming.scrollTop = 0;
    current = index;

    var slug = IDS[incoming.id];
    try {
      var url = slug ? ('#' + slug) : location.pathname + location.search;
      history.replaceState(null, '', url);
    } catch (e) {}

    paintNav();
    window.setTimeout(function () {
      outgoing.classList.remove('leaving');
      locked = false;
    }, DURATION);
  }

  function next(x, y) { if (!locked) activate(current + 1, x, y); }
  function prev(x, y) { if (!locked) activate(current - 1, x, y); }

  /* ---- wheel ---- */
  var wheelAcc = 0, wheelTimer = null;
  window.addEventListener('wheel', function (event) {
    var panel = panels[current];
    var canScroll = panel.scrollHeight - panel.clientHeight > 8;
    if (canScroll) {
      var atTop = panel.scrollTop <= 0;
      var atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1;
      if ((event.deltaY > 0 && !atBottom) || (event.deltaY < 0 && !atTop)) return;
    }
    if (locked) { event.preventDefault(); return; }
    wheelAcc += event.deltaY;
    if (Math.abs(wheelAcc) < 30) return;
    var direction = wheelAcc > 0 ? 1 : -1;
    wheelAcc = 0;
    if (direction > 0) next(event.clientX, event.clientY); else prev(event.clientX, event.clientY);
    window.clearTimeout(wheelTimer);
  }, { passive: true });

  /* ---- touch ---- */
  var touchStartY = 0, touchStartX = 0, touching = false;
  deck.addEventListener('touchstart', function (event) {
    if (event.touches.length !== 1) { touching = false; return; }
    touching = true;
    touchStartY = event.touches[0].clientY;
    touchStartX = event.touches[0].clientX;
  }, { passive: true });

  deck.addEventListener('touchend', function (event) {
    if (!touching) return;
    touching = false;
    var touch = event.changedTouches[0];
    var dy = touch.clientY - touchStartY;
    var dx = touch.clientX - touchStartX;
    if (Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx) * 1.4) return;
    var panel = panels[current];
    var canScroll = panel.scrollHeight - panel.clientHeight > 8;
    if (canScroll && dy > 0 && panel.scrollTop > 4) return;
    if (canScroll && dy < 0 && panel.scrollTop + panel.clientHeight < panel.scrollHeight - 4) return;
    if (dy < 0) next(touch.clientX, touch.clientY); else prev(touch.clientX, touch.clientY);
  }, { passive: true });

  /* ---- keyboard ---- */
  window.addEventListener('keydown', function (event) {
    var tag = (event.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.target.isContentEditable) return;
    if (event.key === 'ArrowDown' || event.key === 'PageDown') { event.preventDefault(); next(); }
    else if (event.key === 'ArrowUp' || event.key === 'PageUp') { event.preventDefault(); prev(); }
    else if (event.key === ' ' && !event.shiftKey) { event.preventDefault(); next(); }
    else if (event.key === ' ' && event.shiftKey) { event.preventDefault(); prev(); }
    else if (event.key === 'Home') { event.preventDefault(); activate(0); }
    else if (event.key === 'End') { event.preventDefault(); activate(panels.length - 1); }
  });

  /* ---- in-page links (#services, #contact ...) ---- */
  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a[href^="#"]') : null;
    if (!link) return;
    var hash = link.getAttribute('href').slice(1);
    for (var i = 0; i < panels.length; i++) {
      if (IDS[panels[i].id] === hash) {
        event.preventDefault();
        activate(i, event.clientX, event.clientY);
        return;
      }
    }
  });

  /* ---- nav ---- */
  var nav = document.createElement('div');
  nav.className = 'deck-nav';
  var up = document.createElement('button');
  up.type = 'button'; up.textContent = '↑'; up.setAttribute('aria-label', 'القسم اللي فات');
  var down = document.createElement('button');
  down.type = 'button'; down.textContent = '↓'; down.setAttribute('aria-label', 'القسم اللي بعده');
  up.addEventListener('click', function () { prev(); });
  down.addEventListener('click', function () { next(); });
  nav.appendChild(up); nav.appendChild(down);
  document.body.appendChild(nav);

  var dots = document.createElement('div');
  dots.className = 'deck-dots';
  dots.setAttribute('role', 'tablist');
  dots.setAttribute('aria-label', 'أقسام الصفحة');
  panels.forEach(function (panel, index) {
    var dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', panel.getAttribute('aria-label') || ('قسم ' + (index + 1)));
    dot.addEventListener('click', function () { activate(index); });
    dots.appendChild(dot);
  });
  document.body.appendChild(dots);

  function paintNav() {
    Array.prototype.forEach.call(dots.children, function (dot, index) {
      dot.setAttribute('aria-current', index === current ? 'true' : 'false');
    });
    up.disabled = false; down.disabled = false;
  }

  window.MMgoTo = function (selector) {
    var hash = String(selector || '').replace('#', '');
    for (var i = 0; i < panels.length; i++) {
      if (IDS[panels[i].id] === hash) { activate(i); return true; }
    }
    return false;
  };

  panels.forEach(function (panel, index) {
    panel.classList.toggle('active', index === 0);
    if (index === 0) panel.classList.add('active');
  });
  current = 0;
  var start = indexFromHash();
  if (start) { panels[0].classList.remove('active'); panels[start].classList.add('active'); current = start; }
  setOrigin();
  paintNav();
})();
