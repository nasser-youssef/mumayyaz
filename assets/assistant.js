/* مُمَيّز assistant - guided, offline, no API.
   Answers only from the copy that exists on the site; never invents a price or a deadline. */
(function () {
  'use strict';
  if (window.__mmAssistant) return;
  window.__mmAssistant = true;

  var PATHS = {
    poster:      { service: 'تصميم',            label: 'بوستر أو تصميم',  covers: 'بوسترات، بانرات، بروشورات، كروت شخصية، دعوات، لوجوهات وهويات — طباعة أو سوشيال.', summary: 'محتاج تصميم: ' },
    presentation:{ service: 'عروض وجداول',      label: 'عرض تقديمي',      covers: 'عروض PowerPoint وGoogle Slides، جداول ورسوم بيانية، ترتيب المحتوى وتنسيقه.', summary: 'محتاج عرض تقديمي: ' },
    documents:   { service: 'ملفات وتقارير',    label: 'بحث أو تقرير أو CV', covers: 'أبحاث وتقارير، سيرة ذاتية، ملفات PDF، تجميع صور (Photo Collage).', summary: 'محتاج ملف/تقرير: ' },
    educational: { service: 'شغل تعليمي',       label: 'مادة تعليمية',    covers: 'شهادات، أوراق عمل، Flashcards، خطط دروس، جداول حصص.', summary: 'محتاج مادة تعليمية: ' },
    video:       { service: 'فيديوهات',         label: 'فيديو أو ريل',    covers: 'فيديوهات إعلانية أو تعليمية، Reels، تحريك صور.', summary: 'محتاج فيديو: ' },
    website:     { service: 'صفحات ومواقع',     label: 'صفحة أو موقع',    covers: 'صفحات Link in Bio، مواقع تعريفية بسيطة، صفحات تعليمية.', summary: 'محتاج صفحة/موقع: ' }
  };

  var KEYWORDS = [
    { id: 'poster', words: ['بوستر', 'بوسترات', 'بوستره', 'بستر', 'poster', 'posters', 'تصميم', 'لوجو', 'logo', 'هوية', 'بروشور', 'بروشورات', 'brochure', 'بانر', 'بانرات', 'banner', 'فلاير', 'فلايرات', 'flyer', 'كارت', 'كروت', 'card', 'دعوة', 'دعوات', 'invitation', 'سوشيال', 'social'] },
    { id: 'presentation', words: ['عرض', 'عروض', 'بريزنتيشن', 'presentation', 'powerpoint', 'بوربوينت', 'سلايد', 'سلايدات', 'slide', 'slides', 'chart', 'رسم بياني', 'جدول', 'جداول'] },
    { id: 'documents', words: ['بحث', 'ابحاث', 'أبحاث', 'تقرير', 'تقارير', 'report', 'research', 'cv', 'سيرة', 'سيره', 'resume', 'pdf', 'كولاج', 'collage', 'ملف', 'ملفات', 'document'] },
    { id: 'educational', words: ['تعليمي', 'تعليمية', 'مادة', 'مواد', 'درس', 'دروس', 'خطة', 'خطط', 'فلاش', 'flashcard', 'شهادة', 'شهادات', 'certificate', 'ورقة عمل', 'مدرسة'] },
    { id: 'video', words: ['فيديو', 'فيديوهات', 'video', 'فديو', 'ريل', 'ريلز', 'reel', 'reels', 'مونتاج', 'تحريك', 'animation', 'ads', 'إعلان', 'اعلان'] },
    { id: 'website', words: ['موقع', 'مواقع', 'website', 'صفحة', 'صفحه', 'page', 'لينك', 'link', 'bio', 'landing'] },
    { id: 'tools', words: ['أداة', 'أدوات', 'ادوات', 'tool', 'tools', 'ضغط', 'compress', 'دمج', 'merge', 'تحويل', 'convert', 'تكبير', 'upscale'] }
  ];


  var ROUTES = {
    poster: 'work.html?c=poster',
    presentation: 'work.html?c=presentation',
    documents: 'work.html?c=documents',
    educational: 'work.html?c=educational',
    video: 'work.html?c=video',
    website: 'work.html?c=website',
    tools: 'tools.html'
  };

  var CONFIRM = {
    poster: 'تمام، دي أعمال التصميم. هوديك على قسم البوسترات تشوف النماذج.',
    presentation: 'تمام، دي العروض التقديمية. هوديك على قسم العروض.',
    documents: 'تمام، دي ملفات وتقارير. هوديك على القسم.',
    educational: 'تمام، ده الشغل التعليمي. هوديك على القسم.',
    video: 'تمام، ده الفيديو. هوديك على قسم الفيديو.',
    website: 'تمام، دي الصفحات والمواقع. هوديك على القسم.',
    tools: 'تمام، دي أدوات PDF والصور. هوديك عليها.'
  };

  var STEPS = {
    welcome: { text: 'أهلاً وسهلاً يا فندم 👋 أنا مساعد مُمَيّز. تحب أناديك بإيه؟', askName: true },
    root: {
      text: 'أهلاً 👋 اكتبلي محتاج إيه (بوستر، بريزنتيشن، بحث، سيرة، فيديو...) أو اختار من الأقسام.',
      input: true,
      options: [
        { label: 'بوستر أو تصميم', go: 'poster' },
        { label: 'عرض تقديمي', go: 'presentation' },
        { label: 'بحث أو تقرير أو CV', go: 'documents' },
        { label: 'مادة تعليمية', go: 'educational' },
        { label: 'فيديو أو ريل', go: 'video' },
        { label: 'صفحة أو موقع', go: 'website' },
        { label: 'أدوات PDF والصور', go: 'tools' },
        { label: 'حاجة تانية', go: 'other' }
      ]
    },
    other: {
      text: 'اكتبلي في سطر إيه اللي محتاجه، وأنا أقولك ده يتبع إيه.',
      input: true
    }
  };

  function matchFreeText(text) {
    var value = String(text || '').toLowerCase();
    var best = null, bestScore = 0;
    KEYWORDS.forEach(function (entry) {
      var score = 0;
      entry.words.forEach(function (word) {
        if (value.indexOf(word.toLowerCase()) !== -1) score += word.length;
      });
      if (score > bestScore) { bestScore = score; best = entry.id; }
    });
    return best;
  }

  var css = ''
    + '.mm-as { position: fixed; inset-inline-end: 16px; bottom: 16px; z-index: 60; font-family: var(--sans, system-ui); }'
    + '.mm-as-btn { display: inline-flex; align-items: center; gap: 9px; padding: 12px 16px; border-radius: 999px; border: 1px solid rgba(253,196,3,.55);'
    + ' background: linear-gradient(150deg, #B3111C, #7C0B13); color: #FAF2DB; font-family: inherit; font-size: 14px; font-weight: 700; cursor: pointer;'
    + ' box-shadow: 0 14px 34px -16px rgba(0,0,0,.9); }'
    + '.mm-as-btn:hover { border-color: #FDC403; }'
    + '.mm-as-btn .dot { width: 9px; height: 9px; border-radius: 50%; background: #FDC403; box-shadow: 0 0 0 0 rgba(253,196,3,.6); animation: mm-pulse 2.6s ease-out infinite; }'
    + '@keyframes mm-pulse { 0% { box-shadow: 0 0 0 0 rgba(253,196,3,.55); } 70% { box-shadow: 0 0 0 12px rgba(253,196,3,0); } 100% { box-shadow: 0 0 0 0 rgba(253,196,3,0); } }'
    + '.mm-as-panel { position: absolute; inset-inline-end: 0; bottom: 62px; width: min(360px, calc(100vw - 32px)); max-height: min(70vh, 520px); overflow: auto;'
    + ' background: #14152B; border: 1px solid #2B2D4F; border-radius: 18px; padding: 16px; color: #FAF2DB; box-shadow: 0 24px 60px -24px #000; }'
    + '.mm-as-panel[hidden] { display: none; }'
    + '.mm-as-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }'
    + '.mm-as-head b { font-size: 14px; letter-spacing: .04em; }'
    + '.mm-as-x { background: transparent; border: 1px solid #2B2D4F; color: #C9BFA1; border-radius: 999px; width: 30px; height: 30px; cursor: pointer; font-size: 16px; line-height: 1; }'
    + '.mm-as-msg { font-size: 14.5px; line-height: 1.7; margin: 0 0 12px; color: #FAF2DB; }'
    + '.mm-as-opts { display: flex; flex-wrap: wrap; gap: 8px; }'
    + '.mm-as-opt { padding: 9px 13px; border-radius: 11px; border: 1px solid #2B2D4F; background: #1C1E3D; color: #FAF2DB; font-family: inherit; font-size: 13.5px; cursor: pointer; text-align: start; }'
    + '.mm-as-opt:hover, .mm-as-opt:focus-visible { border-color: #FDC403; color: #FDC403; }'
    + '.mm-as-row { display: flex; gap: 8px; margin-top: 10px; }'
    + '.mm-as-row input { flex: 1; padding: 10px 12px; border-radius: 11px; border: 1px solid #2B2D4F; background: #101226; color: #FAF2DB; font-family: inherit; font-size: 14px; }'
    + '.mm-as-row button { padding: 10px 14px; border-radius: 11px; border: 0; background: #FDC403; color: #121328; font-weight: 700; font-family: inherit; cursor: pointer; }'
    + '.mm-as-link { display: inline-block; margin-top: 10px; color: #FDC403; font-size: 13.5px; }'
    + '.mm-as-foot { margin-top: 12px; font-size: 12px; color: #8E8467; }'
    + '.mm-as.min .mm-as-panel { display: none; }'
    + '@media (prefers-reduced-motion: reduce) { .mm-as-btn .dot { animation: none; } }';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var NAME_KEY = 'mm_name';
  var VOICE_KEY = 'mm_voice';
  var visitor = '';
  try { visitor = localStorage.getItem(NAME_KEY) || ''; } catch (e) {}
  var voiceOn = false;
  try { voiceOn = localStorage.getItem(VOICE_KEY) === '1'; } catch (e) {}
  var arabicVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i++) {
      if ((voices[i].lang || '').toLowerCase().indexOf('ar') === 0) { arabicVoice = voices[i]; return arabicVoice; }
    }
    return null;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }
  function speak(text) {
    if (!voiceOn || !text || !('speechSynthesis' in window)) return;
    var voice = arabicVoice || pickVoice();
    if (!voice) return;
    try {
      window.speechSynthesis.cancel();
      var utter = new SpeechSynthesisUtterance(text);
      utter.voice = voice; utter.lang = voice.lang; utter.rate = 0.98;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  }
  function stopSpeech() {
    if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  }
  function withName(text) { return visitor ? (text + ' يا ' + visitor) : text; }

  var root = document.createElement('div');
  root.className = 'mm-as';
  root.innerHTML = ''
    + '<div class="mm-as-panel" id="mm-as-panel" role="dialog" aria-label="مساعد مُمَيّز" hidden>'
    + '  <div class="mm-as-head"><b>مساعد مُمَيّز</b>'
    + '    <span style="margin-inline-start:auto; display:inline-flex; gap:6px;">'
    + '      <button class="mm-as-x" type="button" id="mm-as-voice" aria-pressed="false" aria-label="شغّل الصوت">🔈</button>'
    + '      <button class="mm-as-x" type="button" id="mm-as-close" aria-label="اقفل المساعد">×</button>'
    + '    </span></div>'
    + '  <div id="mm-as-body"></div>'
    + '  <p class="mm-as-foot">مساعد آلي بيجاوب من كلام الصفحة بس. الاسم بيتحفظ على جهازك انت بس، مش بيتبعت لأي مكان. والصوت مقفول لحد ما تشغله.</p>'
    + '</div>'
    + '<button class="mm-as-btn" type="button" id="mm-as-toggle" aria-expanded="false" aria-controls="mm-as-panel"><span class="dot" aria-hidden="true"></span> مساعد مُمَيّز</button>';
  document.body.appendChild(root);

  var panel = document.getElementById('mm-as-panel');
  var body = document.getElementById('mm-as-body');
  var toggle = document.getElementById('mm-as-toggle');
  var closeBtn = document.getElementById('mm-as-close');
  var opened = false;

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function open() {
    opened = true;
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    render(visitor ? 'root' : 'welcome');
    var first = panel.querySelector('button');
    if (first) first.focus();
  }

  function close() {
    opened = false;
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.focus();
  }

  function show(node) {
    body.innerHTML = '';
    body.appendChild(node);
    var first = body.querySelector('.mm-as-msg');
    if (first) speak(first.textContent);
  }

  function answer(id, note) {
    var path = PATHS[id];
    var wrap = document.createDocumentFragment();
    if (!path) {
      var unknown = el('div');
      unknown.appendChild(el('p', 'mm-as-msg', 'مش متأكد من الإجابة دي. أحسن حاجة تسأل على واتساب مباشرة، وهيرد عليك بنفسه.'));
      var wa = el('a', 'mm-as-link', 'افتح واتساب');
      wa.href = 'https://wa.me/201554044718?text=' + encodeURIComponent('السلام عليكم، عايز أسأل عن شغل تصميم');
      wa.target = '_blank'; wa.rel = 'noopener';
      unknown.appendChild(wa);
      wrap.appendChild(unknown);
      show(wrap);
      return;
    }
    var msg = el('p', 'mm-as-msg', path.covers);
    wrap.appendChild(msg);
    var price = el('p', 'mm-as-msg', 'السعر بيتحدد بعد ما نعرف المقاس والتفاصيل وعدد الصفحات أو الملفات — مفيش رقم ثابت أقدر أقولك عليه من غير ما أشوف الشغل. ابعت الطلب وهنرد عليك برقم ومدة واضحة قبل ما نبدأ.');
    wrap.appendChild(price);
    var opts = el('div', 'mm-as-opts');
    var start = el('button', 'mm-as-opt', 'ابدأ الطلب بالتفاصيل دي');
    start.type = 'button';
    start.addEventListener('click', function () { startRequest(id, note); });
    var more = el('button', 'mm-as-opt', 'سؤال تاني');
    more.type = 'button';
    more.addEventListener('click', function () { render('root'); });
    opts.appendChild(start);
    if (id === 'tools') {
      var tools = el('a', 'mm-as-link', 'افتح أدوات PDF والصور');
      tools.href = 'tools.html';
      wrap.appendChild(tools);
    }
    opts.appendChild(more);
    wrap.appendChild(opts);
    show(wrap);
  }

  function route(id) {
    var target = ROUTES[id];
    var wrap = document.createDocumentFragment();
    wrap.appendChild(el('p', 'mm-as-msg', withName(CONFIRM[id] || 'تمام.')));
    if (target) {
      var go = el('button', 'mm-as-opt', 'افتح القسم دلوقتي');
      go.type = 'button';
      go.addEventListener('click', function () { location.href = target; });
      var stay = el('button', 'mm-as-opt', 'أفضل هنا');
      stay.type = 'button';
      stay.style.marginInlineStart = '8px';
      stay.addEventListener('click', function () { window.clearTimeout(timer); render('root'); });
      wrap.appendChild(go);
      wrap.appendChild(stay);
      show(wrap);
      var timer = window.setTimeout(function () { location.href = target; }, 1100);
    } else {
      show(wrap);
    }
  }

  function startRequest(id, note) {
    var path = PATHS[id];
    try {
      sessionStorage.setItem('mm_request', JSON.stringify({
        service: path.service,
        brief: (path.summary || '') + (note || '')
      }));
    } catch (e) {}
    var here = location.pathname.indexOf('index.html') !== -1 || /\/$/.test(location.pathname);
    if (here) {
      applyPrefill();
      close();
      if (window.MMgoTo && window.MMgoTo('#contact')) { /* deck moved to the contact section */ }
      else {
        var contact = document.getElementById('contact');
        if (contact) contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      location.href = 'index.html#contact';
    }
  }

  function applyPrefill() {
    var raw = null;
    try { raw = sessionStorage.getItem('mm_request'); } catch (e) {}
    if (!raw) return;
    var data;
    try { data = JSON.parse(raw); } catch (e) { return; }
    var service = document.getElementById('f-service');
    var brief = document.getElementById('f-brief');
    if (service && data.service) {
      Array.prototype.forEach.call(service.options, function (option) {
        if (option.textContent.trim() === data.service) service.value = option.value;
      });
    }
    if (brief && data.brief) {
      brief.value = data.brief;
      brief.dispatchEvent(new Event('input', { bubbles: true }));
    }
    try { sessionStorage.removeItem('mm_request'); } catch (e) {}
  }

  function render(step) {
    var config = STEPS[step];
    var wrap = document.createDocumentFragment();
    var line = config.text;
    if (step === 'root' && visitor) line = 'أهلاً يا ' + visitor + '، تحت أمرك. محتاج إيه النهاردة؟';
    wrap.appendChild(el('p', 'mm-as-msg', line));
    if (config.askName) {
      var nameRow = el('div', 'mm-as-row');
      var nameInput = el('input');
      nameInput.type = 'text';
      nameInput.maxLength = 24;
      nameInput.placeholder = 'اسمك';
      nameInput.setAttribute('aria-label', 'اسمك');
      var save = el('button', '', 'تمام');
      save.type = 'button';
      var commit = function () {
        var value = nameInput.value.trim().slice(0, 24);
        if (value) { visitor = value; try { localStorage.setItem(NAME_KEY, value); } catch (e) {} }
        render('root');
      };
      save.addEventListener('click', commit);
      nameInput.addEventListener('keydown', function (event) { if (event.key === 'Enter') commit(); });
      nameRow.appendChild(nameInput);
      nameRow.appendChild(save);
      wrap.appendChild(nameRow);
      var skip = el('button', 'mm-as-opt', 'من غير اسم، كمّل');
      skip.type = 'button';
      skip.style.marginTop = '10px';
      skip.addEventListener('click', function () { render('root'); });
      wrap.appendChild(skip);
      show(wrap);
      return;
    }
    if (config.options) {
      var opts = el('div', 'mm-as-opts');
      config.options.forEach(function (option) {
        var button = el('button', 'mm-as-opt', option.label);
        button.type = 'button';
        button.addEventListener('click', function () {
          if (option.go === 'tools') {
            var frag = document.createDocumentFragment();
            frag.appendChild(el('p', 'mm-as-msg', 'عندنا أدوات PDF والصور بتشتغل جوه المتصفح: صور إلى PDF، دمج وتقسيم وتدوير صفحات، ضغط الملفات والصور، وتكبير الصور. مفيش ملف بيطلع من جهازك.'));
            var link = el('a', 'mm-as-link', 'افتح أدوات PDF والصور');
            link.href = 'tools.html';
            frag.appendChild(link);
            var back = el('button', 'mm-as-opt', 'رجوع');
            back.type = 'button';
            back.style.marginTop = '12px';
            back.addEventListener('click', function () { render('root'); });
            frag.appendChild(back);
            show(frag);
            return;
          }
          if (option.go === 'other') { render('other'); return; }
          answer(option.go);
        });
        opts.appendChild(button);
      });
      wrap.appendChild(opts);
    }
    if (config.input) {
      var row = el('div', 'mm-as-row');
      var input = el('input');
      input.type = 'text';
      input.placeholder = 'مثال: محتاج بوستر لمحاضرة';
      input.setAttribute('aria-label', 'اكتب اللي محتاجه');
      var go = el('button', '', 'دوّر');
      go.type = 'button';
      var run = function () {
        var matched = matchFreeText(input.value);
        if (matched) { route(matched); return; }
        if (!matched) {
          var frag = document.createDocumentFragment();
          frag.appendChild(el('p', 'mm-as-msg', 'مش لاقي القسم المناسب في اللي كتبته. ممكن تختار من الأقسام أو تبعت على واتساب وهنوجهك.'));
          var back = el('button', 'mm-as-opt', 'الأقسام');
          back.type = 'button';
          back.addEventListener('click', function () { render('root'); });
          frag.appendChild(back);
          show(frag);
          return;
        }
        route(matched);
      };
      go.addEventListener('click', run);
      input.addEventListener('keydown', function (event) { if (event.key === 'Enter') run(); });
      row.appendChild(input);
      row.appendChild(go);
      wrap.appendChild(row);
    }
    show(wrap);
  }

  var voiceBtn = document.getElementById('mm-as-voice');
  function paintVoice() {
    voiceBtn.setAttribute('aria-pressed', String(voiceOn));
    voiceBtn.textContent = voiceOn ? '🔊' : '🔈';
    voiceBtn.setAttribute('aria-label', voiceOn ? 'اقفل الصوت' : 'شغّل الصوت');
    voiceBtn.style.opacity = ('speechSynthesis' in window) ? '1' : '.45';
  }
  voiceBtn.addEventListener('click', function () {
    if (!('speechSynthesis' in window)) return;
    voiceOn = !voiceOn;
    try { localStorage.setItem(VOICE_KEY, voiceOn ? '1' : '0'); } catch (e) {}
    paintVoice();
    if (voiceOn) speak('الصوت شغال.'); else stopSpeech();
  });
  paintVoice();

  toggle.addEventListener('click', function () { opened ? close() : open(); });
  closeBtn.addEventListener('click', function () { stopSpeech(); close(); });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && opened) { stopSpeech(); close(); }
  });

  /* On a small phone, get out of the way of the order form. */
  var contact = document.getElementById('contact');
  if (contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && window.innerWidth < 720) {
          root.classList.add('min');
          toggle.style.display = 'none';
        } else {
          root.classList.remove('min');
          toggle.style.display = '';
        }
      });
    }, { threshold: 0.18 }).observe(contact);
  }

  applyPrefill();
})();
