/* أسعار الخدمات — المصدر الوحيد للأرقام على الموقع.
   published: false  =>  البلوك مايظهرش خالص (ولا رقم واحد بيتطبع).
   لما الأرقام تتأكد: حطها في from (بالجنيه المصري) وخلي published: true.
   ممنوع أي رقم مخترع: كل from لازم يكون راجع من تأكيد ناصر. */
window.MUMAYYAZ_PRICES = {
  published: false,
  currency: "EGP",
  updated: "",
  note: "",
  groups: [
    { id: "design", label: "تصميم", items: [
      { name: "بوستر", from: null, unit: "للتصميم" },
      { name: "بانر", from: null, unit: "للتصميم" },
      { name: "بروشور", from: null, unit: "للتصميم" },
      { name: "كارت شخصي", from: null, unit: "للتصميم" },
      { name: "لوجو", from: null, unit: "للتصميم" }
    ]},
    { id: "social", label: "سوشيال ومحتوى", items: [
      { name: "بوست سوشيال", from: null, unit: "للبوست" },
      { name: "ريلز", from: null, unit: "للفيديو" }
    ]},
    { id: "docs", label: "عروض وملفات", items: [
      { name: "عرض تقديمي", from: null, unit: "للعرض" },
      { name: "سيرة ذاتية", from: null, unit: "للصفحة" }
    ]},
    { id: "assistant", label: "المساعد", items: [
      { name: "اشتراك شهري — أساسي", from: null, unit: "شهريًا" },
      { name: "اشتراك شهري — شغل", from: null, unit: "شهريًا" },
      { name: "اشتراك شهري — مميز", from: null, unit: "شهريًا" }
    ]}
  ]
};
