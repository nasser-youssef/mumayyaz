/* Work manifest - the only file you edit when a new piece lands.
   Add one line per piece in `items`, drop the file in assets/work/<category>/, done.
   See assets/work/README.md for the file naming. */
window.MUMAYYAZ_WORK = {
  categories: [
    { id: 'poster',       ar: 'بوسترات',        en: 'Poster' },
    { id: 'presentation', ar: 'عروض تقديمية',   en: 'Presentation' },
    { id: 'brochure',     ar: 'بروشورات',       en: 'Brochure' },
    { id: 'banner',       ar: 'بانرات',         en: 'Banner' },
    { id: 'flyer',        ar: 'فلايرز',         en: 'Flyer' },
    { id: 'business-card',ar: 'كروت شخصية',     en: 'Business Card' },
    { id: 'invitation',   ar: 'دعوات',          en: 'Invitation' },
    { id: 'logo',         ar: 'لوجوهات',        en: 'Logo' },
    { id: 'social',       ar: 'سوشيال ميديا',   en: 'Social' },
    { id: 'video',        ar: 'فيديو وريلز',    en: 'Video' },
    { id: 'educational',  ar: 'مواد تعليمية',   en: 'Educational' },
    { id: 'documents',    ar: 'ملفات وتقارير',  en: 'Documents' }
  ],

  /* every category must cover the range, not repeat one look:
     roughly 6 per style per category once a category reaches ~35 pieces.
     tag each piece with its style so the mix stays visible. */
  styles: [
    { id: 'minimal',   ar: 'هادئ ومينيمال' },
    { id: 'bold',      ar: 'جريء وملوّن' },
    { id: 'corporate', ar: 'مؤسسي ونظيف' },
    { id: 'playful',   ar: 'مرح وخفيف' },
    { id: 'editorial', ar: 'تحريري وتايبوجرافي' },
    { id: 'arabic',    ar: 'عربي أولاً' }
  ],

  /* items: { category, style, file, title, note, ratio }
     - file: path under assets/work/, e.g. 'poster/poster-01-medicine.jpg'
     - title: what it is, in his words
     - note: optional one-liner (client type, year, technique)
     - style: one of the ids above; spread pieces across all six
     - ratio: '4:5' (default), '16:9', '1:1' or 'a4' - keeps the grid from jumping */
  items: []
};
