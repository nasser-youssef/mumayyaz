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
  items: [
    { category: 'brochure', real: true, style: 'arabic', file: 'brochure/brochure-01-pizza-ar.jpg', thumb: 'brochure/brochure-01-pizza-ar-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور مطعم بيتزا — ثلاثي الطي", note: "عربي أولاً · أحمر وبيج" },
    { category: 'brochure', real: true, style: 'editorial', file: 'brochure/brochure-02-travel-olive.jpg', thumb: 'brochure/brochure-02-travel-olive-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور سفر — زيتون ورمل", note: "ثلاثي الطي · عروض سفر" },
    { category: 'brochure', real: true, style: 'corporate', file: 'brochure/brochure-03-travel-packages.jpg', thumb: 'brochure/brochure-03-travel-packages-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور عروض سفر — أحمر وأبيض", note: "ثلاثي الطي · باكدجات" },
    { category: 'brochure', real: true, style: 'playful', file: 'brochure/brochure-04-awareness-pink.jpg', thumb: 'brochure/brochure-04-awareness-pink-800.jpg', ratio: 'a4l', w: 857, h: 624,
      title: "بروشور توعية — سرطان الثدي", note: "بينك ريترو · حملة توعية" },
    { category: 'brochure', real: true, style: 'bold', file: 'brochure/brochure-05-anti-bullying.jpg', thumb: 'brochure/brochure-05-anti-bullying-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور ضد التنمّر", note: "موضّح برسومات · أحمر وبيج" },
    { category: 'brochure', real: true, style: 'minimal', file: 'brochure/brochure-06-college-travel.jpg', thumb: 'brochure/brochure-06-college-travel-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور سفر طلابي", note: "أزرق مودرن · رحلات دراسية" },
    { category: 'brochure', real: true, style: 'bold', file: 'brochure/brochure-07-pizza-food.jpg', thumb: 'brochure/brochure-07-pizza-food-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور مطعم بيتزا — قائمة وأسعار", note: "بيج وأحمر وأخضر" },
    { category: 'brochure', real: true, style: 'editorial', file: 'brochure/brochure-08-ai-trifold.jpg', thumb: 'brochure/brochure-08-ai-trifold-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور شرح الذكاء الاصطناعي", note: "بنفسجي نيون · ثلاثي الطي" },
    { category: 'brochure', real: true, style: 'playful', file: 'brochure/brochure-09-kids-workshop.jpg', thumb: 'brochure/brochure-09-kids-workshop-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور ورشة أطفال", note: "برتقالي مرح · تسجيل ومواعيد" },
    { category: 'brochure', real: true, style: 'bold', file: 'brochure/brochure-10-gaming.jpg', thumb: 'brochure/brochure-10-gaming-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور إيسبورتس", note: "أسود وأخضر · جيمنج" },
    { category: 'brochure', real: true, style: 'editorial', file: 'brochure/brochure-11-streaming.jpg', thumb: 'brochure/brochure-11-streaming-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور باقة ستريمنج", note: "بنفسجي · إطلاق منتج" },
    { category: 'brochure', real: true, style: 'corporate', file: 'brochure/brochure-12-digital-career.jpg', thumb: 'brochure/brochure-12-digital-career-800.jpg', ratio: 'a4l', w: 882, h: 624,
      title: "بروشور كورس برمجة", note: "أخضر غامق · كورس أونلاين" },
    { category: 'poster', real: true, style: 'bold', file: 'poster/poster-01-ramen.jpg', thumb: 'poster/poster-01-ramen-600.jpg', ratio: 'a4', w: 796, h: 1123,
      title: "بوستر رامن حار — خصم ٢٠٪", note: "مطعم · أحمر ونار" },
    { category: 'poster', real: true, style: 'minimal', file: 'poster/poster-02-cookies.jpg', thumb: 'poster/poster-02-cookies-600.jpg', ratio: 'a4', w: 796, h: 1123,
      title: "بوستر كوكيز منزلي — مخبز لارانا", note: "هادئ · أزرق وبيج" },
    { category: 'poster', real: true, style: 'editorial', file: 'poster/poster-03-concert.jpg', thumb: 'poster/poster-03-concert-600.jpg', ratio: 'a4', w: 796, h: 1196,
      title: "بوستر حفلة — جولة ٢٠٣٢", note: "تايبوجرافي كبير · أحمر" },
    { category: 'poster', real: true, style: 'editorial', file: 'poster/poster-04-movie.jpg', thumb: 'poster/poster-04-movie-600.jpg', ratio: 'a4', w: 796, h: 1123,
      title: "بوستر فيلم ROGUE", note: "سينما · تايبوجرافي كبير · أحمر وذهبي" },
    { category: 'poster', real: true, style: 'corporate', file: 'poster/poster-05-cyberbullying.jpg', thumb: 'poster/poster-05-cyberbullying-600.jpg', ratio: 'a4', w: 796, h: 1123,
      title: "إنفوجرافيك التنمّر الإلكتروني", note: "توعية · أزرق داكن" },
  ]
};
