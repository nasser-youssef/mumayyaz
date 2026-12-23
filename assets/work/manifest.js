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

  /* items: { category, file, title, note, ratio }
     - file: path under assets/work/, e.g. 'poster/poster-01-medicine.jpg'
     - title: what it is, in his words
     - note: optional one-liner (client type, year, technique)
     - ratio: '4:5' (default), '16:9', '1:1' or 'a4' - keeps the grid from jumping */
  items: []
};
