const CMMS_DEFAULT_CATEGORIES = ['معدات المطبخ', 'التكييفات', 'المضخات', 'المغاسل', 'الكهرباء واللوحات'];
const CMMS_CATALOG_21 = [
  {
    "code": "MX-01",
    "name": "عجان حلزوني صناعي 120 كجم",
    "category": "معدات المطبخ",
    "model": "SPIRAL-120",
    "partsCount": 18,
    "status": "operational"
  },
  {
    "code": "MX-02",
    "name": "خلاط كوكبي ثقيل 60 لتر",
    "category": "معدات المطبخ",
    "model": "PLANETARY-60",
    "partsCount": 15,
    "status": "operational"
  },
  {
    "code": "MX-03",
    "name": "عجان عجين مزدوج الذراع",
    "category": "معدات المطبخ",
    "model": "TWIN-ARM-80",
    "partsCount": 16,
    "status": "operational"
  },
  {
    "code": "CK-01",
    "name": "فرن كومبي ستيمر 10 صواني",
    "category": "معدات المطبخ",
    "model": "RATIONAL SCC-101",
    "partsCount": 24,
    "status": "operational"
  },
  {
    "code": "CK-02",
    "name": "غلاية بخار مطبخية 200 لتر",
    "category": "معدات المطبخ",
    "model": "STEAM-KETTLE-200",
    "partsCount": 17,
    "status": "operational"
  },
  {
    "code": "CK-03",
    "name": "شواية فحم وصاج مزدوجة",
    "category": "معدات المطبخ",
    "model": "CHARGRILL-PRO",
    "partsCount": 14,
    "status": "operational"
  },
  {
    "code": "EQ-07",
    "name": "غسالة أطباق تجارية هوبرت",
    "category": "معدات المطبخ",
    "model": "HOBART AMX",
    "partsCount": 22,
    "status": "operational"
  },
  {
    "code": "EQ-08",
    "name": "قلاية بطاطس مزدوجة كهربائية",
    "category": "معدات المطبخ",
    "model": "OZTI OSOEF-8090",
    "partsCount": 16,
    "status": "operational"
  },
  {
    "code": "EQ-09",
    "name": "مربع أرز ستانلس ستيل",
    "category": "معدات المطبخ",
    "model": "RW-PRO-2026",
    "partsCount": 12,
    "status": "operational"
  },
  {
    "code": "EQ-10",
    "name": "طباخ أرز بخاري كبير",
    "category": "معدات المطبخ",
    "model": "RICE-STEAM-XL",
    "partsCount": 14,
    "status": "operational"
  },
  {
    "code": "EQ-11",
    "name": "ثلاجة تبريد 4 أبواب ستانلس",
    "category": "التكييفات",
    "model": "WILLIAMS-4D",
    "partsCount": 19,
    "status": "operational"
  },
  {
    "code": "EQ-12",
    "name": "غرفة تبريد مركزية (Walk-in Chiller)",
    "category": "التكييفات",
    "model": "COLD-ROOM-CH",
    "partsCount": 21,
    "status": "operational"
  },
  {
    "code": "EQ-13",
    "name": "غرفة تجميد عميق (Walk-in Freezer)",
    "category": "التكييفات",
    "model": "FREEZER-ROOM-FZ",
    "partsCount": 20,
    "status": "operational"
  },
  {
    "code": "EQ-14",
    "name": "وحدة تكييف مدمجة للمطبخ",
    "category": "التكييفات",
    "model": "KITCHEN-AHU-10",
    "partsCount": 18,
    "status": "operational"
  },
  {
    "code": "EQ-15",
    "name": "مضخة تعزيز مياه رئيسية",
    "category": "المضخات",
    "model": "BOOSTER-PUMP-380V",
    "partsCount": 15,
    "status": "operational"
  },
  {
    "code": "EQ-16",
    "name": "مضخة تصريف دهون ومياه ساخنة",
    "category": "المضخات",
    "model": "GREASE-DRAIN-P",
    "partsCount": 13,
    "status": "operational"
  },
  {
    "code": "EQ-17",
    "name": "غسالة ملابس صناعية 50 كجم",
    "category": "المغاسل",
    "model": "PRIMUS-50",
    "partsCount": 23,
    "status": "operational"
  },
  {
    "code": "EQ-18",
    "name": "مجفف ملابس حراري صناعي",
    "category": "المغاسل",
    "model": "DRYER-IND-75",
    "partsCount": 18,
    "status": "operational"
  },
  {
    "code": "EQ-19",
    "name": "مكواة رول بخارية للمفارش",
    "category": "المغاسل",
    "model": "IRON-ROLLER-320",
    "partsCount": 19,
    "status": "operational"
  },
  {
    "code": "EQ-20",
    "name": "لوحة تحكم كهربائية رئيسية للمطبخ",
    "category": "الكهرباء واللوحات",
    "model": "MDP-KITCHEN-380V",
    "partsCount": 20,
    "status": "operational"
  },
  {
    "code": "EQ-21",
    "name": "لوحة توزيع وتيار مستمر للمغسلة",
    "category": "الكهرباء واللوحات",
    "model": "SDB-LAUNDRY-PRO",
    "partsCount": 16,
    "status": "operational"
  }
];

function buildHotelAssetsFromCatalog(hotelId, hotelCode) {
  return CMMS_CATALOG_21.map((item, idx) => ({
    id: `${hotelId}-${item.code}`,
    hotelId,
    hotelCode,
    code: item.code,
    name: item.name,
    category: item.category,
    model: item.model,
    partsCount: item.partsCount,
    status: item.status || 'operational',
    qrToken: `${hotelCode}-${item.code}-${String(idx + 1).padStart(2, '0')}`,
    createdAt: Date.now()
  }));
}

function createHotelWithCatalog(input) {
  const code = (input.hotelCode || '').trim().toUpperCase() || ('HTL-' + String(Date.now()).slice(-3));
  const id = input.id || code;
  const categories = Array.isArray(input.categories) && input.categories.length ? input.categories : [...CMMS_DEFAULT_CATEGORIES];
  return {
    id,
    hotelCode: code,
    name: (input.name || 'فندق جديد').trim(),
    city: (input.city || 'مكة المكرمة').trim(),
    pin: (input.pin || '1234').trim(),
    categories,
    assets: buildHotelAssetsFromCatalog(id, code),
    catalogVersion: '21-ITEMS-AUTO',
    createdAt: Date.now()
  };
}

const CMMS_DEFAULT_HOTELS = [
  createHotelWithCatalog({ id: 'HTL-01', hotelCode: 'HTL-01', name: 'فندق الصفوة المكي', city: 'مكة المكرمة', pin: '1111' }),
  createHotelWithCatalog({ id: 'HTL-02', hotelCode: 'HTL-02', name: 'فندق دار التوحيد', city: 'مكة المكرمة', pin: '2222' })
];

function loadCmmsHotels() {
  try {
    const raw = localStorage.getItem('CMMS_V2_HOTELS_STATE');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch (e) {}
  localStorage.setItem('CMMS_V2_HOTELS_STATE', JSON.stringify(CMMS_DEFAULT_HOTELS));
  return CMMS_DEFAULT_HOTELS;
}

function saveCmmsHotels(hotels) {
  localStorage.setItem('CMMS_V2_HOTELS_STATE', JSON.stringify(hotels));
}
