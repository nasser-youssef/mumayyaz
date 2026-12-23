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
    { category: 'brochure', style: 'arabic', file: 'brochure/brochure-01-pizza-mumayyaz.jpg', thumb: 'brochure/brochure-01-pizza-mumayyaz-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور مطعم بيتزا", note: "ثلاثي الطي · عربي أولاً" },
    { category: 'brochure', style: 'minimal', file: 'brochure/brochure-02-skin-clinic.jpg', thumb: 'brochure/brochure-02-skin-clinic-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Brochure, skin clinic", note: "Tri-fold · rates" },
    { category: 'brochure', style: 'bold', file: 'brochure/brochure-03-fight-gym.jpg', thumb: 'brochure/brochure-03-fight-gym-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Gym opening brochure", note: "Tri-fold · bold" },
    { category: 'brochure', style: 'corporate', file: 'brochure/brochure-04-business-bank.jpg', thumb: 'brochure/brochure-04-business-bank-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Business banking brochure", note: "Tri-fold · rates" },
    { category: 'brochure', style: 'playful', file: 'brochure/brochure-05-nursery.jpg', thumb: 'brochure/brochure-05-nursery-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور حضانة", note: "ثلاثي الطي · أسعار" },
    { category: 'brochure', style: 'editorial', file: 'brochure/brochure-06-culture-magazine.jpg', thumb: 'brochure/brochure-06-culture-magazine-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "ملف مجلة ثقافية", note: "ثلاثي الطي · تحريري" },
    { category: 'brochure', style: 'arabic', file: 'brochure/brochure-07-dental-clinic.jpg', thumb: 'brochure/brochure-07-dental-clinic-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور عيادة أسنان", note: "ثلاثي الطي · خدمات وأسعار" },
    { category: 'brochure', style: 'minimal', file: 'brochure/brochure-08-art-gallery.jpg', thumb: 'brochure/brochure-08-art-gallery-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Brochure, gallery exhibition", note: "Tri-fold · programme" },
    { category: 'brochure', style: 'bold', file: 'brochure/brochure-09-music-festival.jpg', thumb: 'brochure/brochure-09-music-festival-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Festival brochure", note: "Tri-fold · programme" },
    { category: 'brochure', style: 'corporate', file: 'brochure/brochure-10-insurance-plan.jpg', thumb: 'brochure/brochure-10-insurance-plan-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Corporate insurance brochure", note: "Tri-fold · cover" },
    { category: 'brochure', style: 'playful', file: 'brochure/brochure-11-ice-cream-shop.jpg', thumb: 'brochure/brochure-11-ice-cream-shop-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Ice cream shop brochure", note: "Tri-fold · menu" },
    { category: 'brochure', style: 'editorial', file: 'brochure/brochure-12-book-fair.jpg', thumb: 'brochure/brochure-12-book-fair-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور معرض كتاب", note: "ثلاثي الطي · برنامج" },
    { category: 'brochure', style: 'arabic', file: 'brochure/brochure-13-training-center.jpg', thumb: 'brochure/brochure-13-training-center-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور مركز تدريب", note: "ثلاثي الطي · دورات" },
    { category: 'brochure', style: 'minimal', file: 'brochure/brochure-14-photo-studio.jpg', thumb: 'brochure/brochure-14-photo-studio-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Brochure, photo studio", note: "Tri-fold · services" },
    { category: 'brochure', style: 'bold', file: 'brochure/brochure-15-burger-joint.jpg', thumb: 'brochure/brochure-15-burger-joint-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Burger menu brochure", note: "Tri-fold · prices" },
    { category: 'brochure', style: 'corporate', file: 'brochure/brochure-16-food-factory.jpg', thumb: 'brochure/brochure-16-food-factory-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Contract manufacturing brochure", note: "Tri-fold · capacity" },
    { category: 'brochure', style: 'playful', file: 'brochure/brochure-17-kids-library.jpg', thumb: 'brochure/brochure-17-kids-library-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Library brochure", note: "Tri-fold · membership" },
    { category: 'brochure', style: 'editorial', file: 'brochure/brochure-18-literary-conference.jpg', thumb: 'brochure/brochure-18-literary-conference-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور مؤتمر أدبي", note: "ثلاثي الطي · جلسات" },
    { category: 'brochure', style: 'arabic', file: 'brochure/brochure-19-real-estate.jpg', thumb: 'brochure/brochure-19-real-estate-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور مشروع سكني", note: "ثلاثي الطي · وحدات وأسعار" },
    { category: 'brochure', style: 'minimal', file: 'brochure/brochure-20-accounting-office.jpg', thumb: 'brochure/brochure-20-accounting-office-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Brochure, accounting office", note: "Tri-fold · fees" },
    { category: 'brochure', style: 'bold', file: 'brochure/brochure-21-sneaker-drop.jpg', thumb: 'brochure/brochure-21-sneaker-drop-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Sneaker drop brochure", note: "Tri-fold · announcement" },
    { category: 'brochure', style: 'corporate', file: 'brochure/brochure-22-logistics-company.jpg', thumb: 'brochure/brochure-22-logistics-company-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Freight brochure", note: "Tri-fold · tariffs" },
    { category: 'brochure', style: 'playful', file: 'brochure/brochure-23-play-city.jpg', thumb: 'brochure/brochure-23-play-city-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Indoor play brochure", note: "Tri-fold · passes" },
    { category: 'brochure', style: 'editorial', file: 'brochure/brochure-24-museum-guide.jpg', thumb: 'brochure/brochure-24-museum-guide-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "دليل زائر متحف", note: "ثلاثي الطي · قاعات" },
    { category: 'brochure', style: 'arabic', file: 'brochure/brochure-25-pharmacy-services.jpg', thumb: 'brochure/brochure-25-pharmacy-services-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور صيدلية", note: "ثلاثي الطي · خدمات" },
    { category: 'brochure', style: 'minimal', file: 'brochure/brochure-26-calm-gym.jpg', thumb: 'brochure/brochure-26-calm-gym-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Brochure, training studio", note: "Tri-fold · sessions" },
    { category: 'brochure', style: 'bold', file: 'brochure/brochure-27-awareness-campaign.jpg', thumb: 'brochure/brochure-27-awareness-campaign-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "حملة توعية صحية", note: "ثلاثي الطي · توعية" },
    { category: 'brochure', style: 'corporate', file: 'brochure/brochure-28-business-school.jpg', thumb: 'brochure/brochure-28-business-school-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Executive education brochure", note: "Tri-fold · modules" },
    { category: 'brochure', style: 'playful', file: 'brochure/brochure-29-bakery.jpg', thumb: 'brochure/brochure-29-bakery-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور مخبز", note: "ثلاثي الطي · قائمة" },
    { category: 'brochure', style: 'editorial', file: 'brochure/brochure-30-theatre-season.jpg', thumb: 'brochure/brochure-30-theatre-season-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "بروشور موسم مسرحي", note: "ثلاثي الطي · عروض" },
    { category: 'brochure', style: 'arabic', file: 'brochure/brochure-31-seafood-menu.jpg', thumb: 'brochure/brochure-31-seafood-menu-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "قائمة مطعم بحري", note: "ثلاثي الطي · موسمي" },
    { category: 'brochure', style: 'minimal', file: 'brochure/brochure-32-software-house.jpg', thumb: 'brochure/brochure-32-software-house-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Brochure, software studio", note: "Tri-fold · process" },
    { category: 'brochure', style: 'bold', file: 'brochure/brochure-33-sale-week.jpg', thumb: 'brochure/brochure-33-sale-week-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Sale week brochure", note: "Tri-fold · retail" },
    { category: 'brochure', style: 'corporate', file: 'brochure/brochure-34-solar-company.jpg', thumb: 'brochure/brochure-34-solar-company-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Solar brochure", note: "Tri-fold · systems" },
    { category: 'brochure', style: 'playful', file: 'brochure/brochure-35-summer-club.jpg', thumb: 'brochure/brochure-35-summer-club-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "Summer camp brochure", note: "Tri-fold · programme" },
    { category: 'brochure', style: 'editorial', file: 'brochure/brochure-36-medical-journal.jpg', thumb: 'brochure/brochure-36-medical-journal-800.jpg', ratio: 'a4l', w: 1600, h: 1131,
      title: "ملف مجلة طبية", note: "ثلاثي الطي · مراجعة" }
  ]
};
