window.DEFAULT_DEPARTMENTS = [
  { id: "kitchen", name: "معدات المطبخ", icon: "🍳" },
  { id: "hvac", name: "التكييفات", icon: "❄️" },
  { id: "pumps", name: "المضخات", icon: "💧" },
  { id: "laundry", name: "المغاسل", icon: "🧺" },
  { id: "electrical", name: "الكهرباء واللوحات", icon: "⚡" }
];

window.DEFAULT_CATALOG_21 = [
  { code: "EQ-01", name: "فرن كومبي ستيمر 10 صواني", model: "RATIONAL SCC", serial: "SN-2026-001", department: "المطبخ الرئيسي", categoryId: "kitchen", status: "تعمل", photo: "", parts: [
    { code: "OV-HT9", name: "هيتر فرن 9kW", spec: "380V ستانلس", stock: 2 },
    { code: "OV-FN1", name: "مروحة توزيع حرارة", spec: "220V", stock: 1 }
  ] },
  { code: "EQ-02", name: "غسالة أطباق تجارية هوبرت", model: "HOBART AMX", serial: "SN-2026-002", department: "قسم الاستيوارد", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-03", name: "قلاية بطاطس مزدوجة كهربائية", model: "OZTI OSOEF 8090", serial: "SN-2026-003", department: "المطبخ الساخن", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-04", name: "جريل مسطح كهربائي (Fry-Top)", model: "OZTI FRY-TOP", serial: "SN-2026-004", department: "المطبخ الساخن", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-05", name: "حلة طبخ قلابه كهربائية", model: "OZTI OKTEID 150", serial: "SN-2026-005", department: "المطبخ الرئيسي", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-06", name: "مربع أرز ستانلس ستيل", model: "RW-PRO 2026", serial: "SN-2026-006", department: "قسم الأرز", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-07", name: "فرن بيتزا كهربائي دورين", model: "IP GROUP STAR 60", serial: "SN-2026-007", department: "المخبز والبيتزا", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-08", name: "فرادة / مقطعة عجين", model: "VITELLA SPA M 36", serial: "SN-2026-008", department: "المخبز والحلواني", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-09", name: "ميكروويف تجاري ثقيل", model: "MENUMASTER 2100W", serial: "SN-2026-009", department: "البوفيه / التسخين", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-10", name: "عجانة مخبز صناعية 60 لتر", model: "SINMAG SM-60", serial: "SN-2026-010", department: "المخبز والحلواني", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-11", name: "ثلاجة تبريد 4 أبواب ستانلس", model: "WILLIAMS-4D", serial: "SN-2026-011", department: "المطبخ البارد", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-12", name: "فريزر تجميد أرضي (Walk-in)", model: "BITZER-4EC", serial: "SN-2026-012", department: "مستودع المجمدات", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-13", name: "غلاية مياه ساخنة مركزية", model: "BUNN-PRO", serial: "SN-2026-013", department: "البوفيه والضيافة", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-14", name: "ماكينة قهوة إسبريسو تجارية", model: "LA CIMBALI M27", serial: "SN-2026-014", department: "الكوفي شوب", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-15", name: "بوتاجاز كهربائي 4 عيون", model: "OZTI 4-PLATE", serial: "SN-2026-015", department: "المطبخ الساخن", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-16", name: "سخان بوفيه (Bain Marie)", model: "BM-PRO 4", serial: "SN-2026-016", department: "البوفيه الساخن", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-17", name: "غسالة ملابس صناعية 50 كجم", model: "PRIMUS-50", serial: "SN-2026-017", department: "المغسلة المركزية", categoryId: "laundry", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-18", name: "مجفف ملابس بخاري كهربائي", model: "PRIMUS-DX", serial: "SN-2026-018", department: "المغسلة المركزية", categoryId: "laundry", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-19", name: "مكبس كوي بخاري صناعي", model: "PRESS-PRO", serial: "SN-2026-019", department: "المغسلة المركزية", categoryId: "laundry", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-20", name: "شفاط وهود مطبخ مركزي", model: "EXH-5HP", serial: "SN-2026-020", department: "المطبخ الرئيسي", categoryId: "kitchen", status: "تعمل", photo: "", parts: [] },
  { code: "EQ-21", name: "لوحة تحكم كهربائية رئيسية للمطبخ", model: "MDP-KITCHEN", serial: "SN-2026-021", department: "غرفة الكهرباء", categoryId: "electrical", status: "تعمل", photo: "", parts: [] }
];
