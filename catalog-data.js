/**
 * AlWateen Maintenance Company - CMMS v2 (cmms-v2-test)
 * File: catalog-data.js
 * Source: AlWateen_Complete_Equipment_Catalog_3D_Full.docx
 * Total Equipment Models: 21
 * Total Spare Parts: 370
 *
 * NOTE: Keep this catalog static on GitHub/CDN to avoid unnecessary Firestore reads
 * when scaling to 300+ hotels and 10,000+ assets.
 */

export const EQUIPMENT_CATALOG = [
  {
    "id": "MX-01",
    "prefix": "MX",
    "nameAr": "عجانة / ميكسر كوكبي كبير 60 لتر",
    "nameEn": "Planetary Mixer 60L (Conti PL16 60)",
    "department": "Bakery & Pastry",
    "departmentAr": "قسم المخبز والحلواني",
    "brand": "Conti (إيطاليا)",
    "model": "PL16 60 / VERS: VE",
    "serial": "2004045",
    "year": "2020",
    "power": "220V / 50-60Hz / 1-Phase — 2.2 kW (8.7 A)",
    "weight": "265 kg",
    "extra": "",
    "partsCount": 20
  },
  {
    "id": "CF-01",
    "prefix": "CF",
    "nameAr": "ماكينة قهوة إسبريسو 2 جروب",
    "nameEn": "Espresso Coffee Machine 2Gr (Nuova Simonelli Appia Life)",
    "department": "Coffee & Bar",
    "departmentAr": "ركن المشروبات والباريستا",
    "brand": "Nuova Simonelli (إيطاليا)",
    "model": "Appia Life 2Gr Volumetric",
    "serial": "",
    "year": "",
    "power": "220V / 50-60Hz / 1-Phase — 3.0 – 3.15 kW (14 A)",
    "weight": "60 kg",
    "extra": "غلاية نحاسية سعة 11 لتر مع مبادل حراري",
    "partsCount": 24
  },
  {
    "id": "SL-01",
    "prefix": "SL",
    "nameAr": "قطّاعة لانشون ولحوم باردة 300 مم",
    "nameEn": "Vertical Meat Slicer 300mm (Swedlinghaus AF300VS)",
    "department": "Cold Kitchen",
    "departmentAr": "المطبخ البارد والبوفيه",
    "brand": "Swedlinghaus (إيطاليا)",
    "model": "AF300VS",
    "serial": "2019/1579",
    "year": "2019",
    "power": "230V / 50Hz / 1-Phase — 0.3 kW (1.6 A)",
    "weight": "",
    "extra": "مقاس السكينة: 300 mm (رأس عمودي Vertical Slicer)",
    "partsCount": 12
  },
  {
    "id": "MC-01",
    "prefix": "MC",
    "nameAr": "مفرمة لحوم صناعية ستانلس مقاس 32",
    "nameEn": "Meat Mincer No. 32 (Ozti 32 No)",
    "department": "Butchery",
    "departmentAr": "قسم الجزارة وتحضير اللحوم",
    "brand": "Öztiryakiler / Ozti (تركيا)",
    "model": "32.042",
    "serial": "",
    "year": "",
    "power": "380V / 60Hz / 3-Phase (3 فاز)",
    "weight": "",
    "extra": "جيربوكس مغمور بالزيت (0.5 LT Oil Sight Glass) — دوران أمامي / إيقاف / عكسي + زر طوارئ",
    "partsCount": 14
  },
  {
    "id": "BS-01",
    "prefix": "BS",
    "nameAr": "منشار عظم ولحوم مجمدة",
    "nameEn": "Bone Saw (Yılmaz KTP 165)",
    "department": "Butchery",
    "departmentAr": "قسم الجزارة وتحضير اللحوم",
    "brand": "Yılmaz Et Makinaları (تركيا)",
    "model": "KTP 165",
    "serial": "19.41.024",
    "year": "2019",
    "power": "400V / 50-60Hz / 3-Phase — 0.75 kW (1 HP)",
    "weight": "56 kg",
    "extra": "طول الشريط 1650mm — طاولة 450×480mm",
    "partsCount": 14
  },
  {
    "id": "EQ-06",
    "prefix": "EQ",
    "nameAr": "ماكينة تفريغ وتغليف الهواء",
    "nameEn": "Chamber Vacuum Packing Machine (Ozti MV20)",
    "department": "Prep & Packaging",
    "departmentAr": "قسم التحضير والتغليف",
    "brand": "Öztiryakiler (تركيا)",
    "model": "MV20",
    "serial": "",
    "year": "2019",
    "power": "380V / 50Hz / 3-Phase — 1.1 kW",
    "weight": "75 kg",
    "extra": "الأبعاد: 60 × 60 × 36 cm — مطابقة لمعايير CE / TSE",
    "partsCount": 14
  },
  {
    "id": "EQ-07",
    "prefix": "EQ",
    "nameAr": "عربة ولائم مبردة متحركة",
    "nameEn": "Cold Banquet Trolley (Ozti GNB 500 NMV)",
    "department": "Banquet & Cold Holding",
    "departmentAr": "قسم الحفلات والولائم",
    "brand": "Öztiryakiler / Özti (تركيا)",
    "model": "GNB 500 NMV (7919.GNB05.00)",
    "serial": "7919GNB0500190163",
    "year": "2019",
    "power": "220V / 60Hz — 2.10 A — 0.30 kW",
    "weight": "",
    "extra": "GN 2/1 × 3 (500 لتر) — غاز R134a (145g) — حماية IP21",
    "partsCount": 12
  },
  {
    "id": "EQ-08",
    "prefix": "EQ",
    "nameAr": "خلاط ومفرمة تحضير صناعي قلاب",
    "nameEn": "Tilting Cutter Mixer (EMPERO)",
    "department": "Central Prep Kitchen",
    "departmentAr": "قسم التحضير المركزي",
    "brand": "EMPERO (تركيا)",
    "model": "Tilting Cutter Mixer",
    "serial": "",
    "year": "",
    "power": "",
    "weight": "",
    "extra": "حلة ستانلس قابلة للإمالة — لوحة تحكم رقمية — ذراع إمالة جانبي مع ميكروسويتش أمان",
    "partsCount": 12
  },
  {
    "id": "EQ-09",
    "prefix": "EQ",
    "nameAr": "فرن كومبي ستيمر أرضي كهرباء",
    "nameEn": "SelfCookingCenter Combi Oven (RATIONAL SCC WE 201)",
    "department": "Main Hot Kitchen",
    "departmentAr": "المطبخ الرئيسي الساخن",
    "brand": "RATIONAL AG (ألمانيا)",
    "model": "SCC WE 201 (SCC WE 201/01)",
    "serial": "E21SI19092777517",
    "year": "2019",
    "power": "3NAC 400V / 50-60Hz (3-Phase) — 37.0 kW",
    "weight": "",
    "extra": "ضغط المياه: 150–600 kPa — درجة الحماية: IPX5",
    "partsCount": 16
  },
  {
    "id": "EQ-10",
    "prefix": "EQ",
    "nameAr": "قلاية كهربائية مزدوجة الأحواض",
    "nameEn": "Electric Double Deep Fryer (Ozti OFEI 8090)",
    "department": "Frying Station",
    "departmentAr": "قسم القلي والسناكس",
    "brand": "Öztiryakiler (تركيا)",
    "model": "OFEI 8090 (7856.N1.80908.02)",
    "serial": "7856N18090802190177",
    "year": "2019",
    "power": "380/400V 3NPE / 50-60Hz — 36 kW (18 kW × 2)",
    "weight": "100 kg",
    "extra": "الأبعاد: 900 × 800 × 850 mm — حماية IP21",
    "partsCount": 12
  },
  {
    "id": "OV-01",
    "prefix": "OV",
    "nameAr": "فرن مخبوزات 3 طوابق بالبخار + غرفة تخمير",
    "nameEn": "3-Deck Bakery Oven w/ Proofer (Ozti MD 1200 BUHARLI)",
    "department": "Bakery & Pastry",
    "departmentAr": "قسم المخبز والحلواني",
    "brand": "Ozti (تركيا)",
    "model": "MD 1200 BUHARLI (8890.000MB.00)",
    "serial": "22605",
    "year": "2019",
    "power": "400V / 50-60Hz / 3-Phase + 1N — 13.5 kW (32 A)",
    "weight": "190 kg",
    "extra": "166 × 102 × 205 cm — السعة: 4 صواني 40×60 cm لكل دور",
    "partsCount": 20
  },
  {
    "id": "OV-02",
    "prefix": "OV",
    "nameAr": "فرن دوار بعربة",
    "nameEn": "Rotary Rack Oven (Kumkaya LIDER90)",
    "department": "Bakery & Pastry",
    "departmentAr": "قسم المخبز والحلواني",
    "brand": "Kumkaya (تركيا)",
    "model": "LIDER90 DÖNER FIRIN (2.52.01.0006)",
    "serial": "107107518 0001",
    "year": "",
    "power": "380V / 50-60Hz / 3-Phase + N + PE — 52.5 kW (99.3 A)",
    "weight": "",
    "extra": "50,000 kcal/h (~58 kW) — مدخنة B23 — Product ID: 1984CN0096",
    "partsCount": 20
  },
  {
    "id": "HT-01",
    "prefix": "HT",
    "nameAr": "عربة تسخين وحفظ الطعام الساخن",
    "nameEn": "Heated Banquet Trolley (Ozti OBA 70182.00)",
    "department": "Banquet & Hot Holding",
    "departmentAr": "قسم الحفلات والبوفيه الساخن",
    "brand": "Ozti (تركيا)",
    "model": "OBA 70182.00 (7919.70182.00)",
    "serial": "79197018200190421 (V13.06)",
    "year": "2019",
    "power": "220V / 60Hz / 1-Phase — 2.0 kW (9.0 A)",
    "weight": "",
    "extra": "سعة 11 × GN 2/1 صينية — درجة الحماية IP21",
    "partsCount": 20
  },
  {
    "id": "FR-01",
    "prefix": "FR",
    "nameAr": "فريزر رأسي بابين ستانلس ستيل — مجمد مخزن عام",
    "nameEn": "Upright 2-Door Freezer (Ozti GN 2/1)",
    "department": "Refrigeration & Freezing",
    "departmentAr": "قسم التبريد والتجميد",
    "brand": "Ozti (تركيا)",
    "model": "2-Door GN 2/1",
    "serial": "",
    "year": "2019",
    "power": "220V / 60Hz / 1-Phase",
    "weight": "",
    "extra": "نطاق -18°C إلى -22°C — فريون R404A / R290",
    "partsCount": 20
  },
  {
    "id": "IC-01",
    "prefix": "IC",
    "nameAr": "ماكينة صناعة الثلج مع حاوية تخزين 390 لتر",
    "nameEn": "Ice Maker w/ Bin 390L (Simag + Ozti B 390 S)",
    "department": "Refrigeration & Ice Systems",
    "departmentAr": "قسم التبريد والمشروبات",
    "brand": "Simag (إيطاليا) | Ozti (تركيا)",
    "model": "B 390 S (7506.0B390.00)",
    "serial": "75060B39000190136",
    "year": "2019",
    "power": "220V / 60Hz / 1-Phase",
    "weight": "",
    "extra": "سعة الحاوية 390 لتر — عزل بولي يوريثان HFC365MFC/227EA",
    "partsCount": 20
  },
  {
    "id": "DW-01",
    "prefix": "DW",
    "nameAr": "غسالة أطباق نفقية بالراكات",
    "nameEn": "Rack Type Dishwasher (MEIKO UPster K-M250)",
    "department": "Dishwashing & Stewarding",
    "departmentAr": "قسم غسيل الأواني والأطباق",
    "brand": "MEIKO (ألمانيا)",
    "model": "UPster K-M250",
    "serial": "10448106",
    "year": "2019",
    "power": "3NPE 380V / 60Hz — 37.7 kW (61.8 A)",
    "weight": "",
    "extra": "ضغط المياه 180 kPa (1.8 bar) — البويلر 3.3 L — IP X5",
    "partsCount": 20
  },
  {
    "id": "CK-01",
    "prefix": "CK",
    "nameAr": "بوتاجاز كهربائي 4 عيون مربعة + فرن سفلي",
    "nameEn": "4 Electric Hot Plates Range on Oven (Ozti OSOEF 8090)",
    "department": "Hot Kitchen / Cooking Line",
    "departmentAr": "قسم الطهي الساخن",
    "brand": "Oztiryakiler / Ozti (تركيا)",
    "model": "OSOEF 8090 (7865.N1.80908.11)",
    "serial": "7865N18090811190071",
    "year": "2019",
    "power": "380/400V / 50-60Hz / 3NPE — 22.0 kW",
    "weight": "",
    "extra": "الأبعاد: 900 × 800 × 850 mm — درجة الحماية IP21",
    "partsCount": 20
  },
  {
    "id": "CK-02",
    "prefix": "CK",
    "nameAr": "صاج جريل صناعي مزدوج التحكم بكابينة سفلية",
    "nameEn": "Commercial Fry-Top Griddle (Ozti 800/900)",
    "department": "Hot Kitchen / Cooking Line",
    "departmentAr": "قسم الطهي الساخن",
    "brand": "Ozti (تركيا)",
    "model": "800/900 Series",
    "serial": "",
    "year": "",
    "power": "2 منطقة تحكم مستقلة (يمين/يسار)",
    "weight": "",
    "extra": "خزائن/أبواب سفلية مزدوجة مع مجرى تصريف أمامي للدهون",
    "partsCount": 20
  },
  {
    "id": "CK-03",
    "prefix": "CK",
    "nameAr": "حلة طبخ أسطوانية قلاب 150 لتر تسخين غير مباشر",
    "nameEn": "Tilting Boiling Pan 150L Indirect Heat (Ozti OKTEID 150)",
    "department": "Hot Kitchen & Bulk Cooking",
    "departmentAr": "قسم الطهي الساخن والولائم",
    "brand": "Oztiryakiler / Ozti (تركيا)",
    "model": "OKTEID 150 (7855.150LE.02)",
    "serial": "7855150LE02190011",
    "year": "2019",
    "power": "380/400V / 50-60Hz / 3NPE — 18.0 kW",
    "weight": "",
    "extra": "سعة 150 لتر (تسخين غير مباشر) — درجة الحماية IP21",
    "partsCount": 20
  },
  {
    "id": "MX-02",
    "prefix": "MX",
    "nameAr": "عجانة حلزونية صناعية سعة 60 لتر",
    "nameEn": "Spiral Mixer 60L (IP Group STAR 60)",
    "department": "Bakery & Pastry",
    "departmentAr": "قسم المخبز والحلواني",
    "brand": "IP Group (إيطاليا)",
    "model": "STAR 60",
    "serial": "4942",
    "year": "2020",
    "power": "380V / 60Hz / 3-Phase — 3.0 kW",
    "weight": "235 kg",
    "extra": "حوض ستانلس ثابت مع عمود كسر العجين وشبك حماية علوي",
    "partsCount": 20
  },
  {
    "id": "MX-03",
    "prefix": "MX",
    "nameAr": "قطاعة ومقسمة عجين صناعية",
    "nameEn": "Dough Divider (Vitella SPA M 36)",
    "department": "Bakery & Pastry",
    "departmentAr": "قسم المخبز والحلواني",
    "brand": "Vitella srl (إيطاليا)",
    "model": "SPA M 36",
    "serial": "90201282",
    "year": "2020",
    "power": "400V / 60Hz / 3-Phase — 0.75 kW (2 A)",
    "weight": "175 kg",
    "extra": "درجة الحماية IPX1 — غطاء علوي قلاب وذراع ضغط أمامي",
    "partsCount": 20
  }
];

export const SPARE_PARTS_CATALOG = [
  {
    "assetId": "MX-01",
    "partNumber": "CNT-MTR-220",
    "name": "موتور التشغيل الرئيسي 2.2 kW (Main Drive Motor)",
    "specs": "220V / 50-60Hz / 1-Phase / 8.7A",
    "defaultStock": 1
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-INV-PL16",
    "name": "إنفرتر / كارت التحكم بالسرعات (Inverter / VFD Drive)",
    "specs": "220V 1-Phase (فئة VE للتحكم الإلكتروني)",
    "defaultStock": 1
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-GBX-60",
    "name": "جيربوكس / مجموعة تروس النقل (Planetary Gearbox)",
    "specs": "تروس صلب مقوى سعة 60 لتر",
    "defaultStock": 1
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-PNG-60",
    "name": "ترس الكوكب الداخلي (Planetary Pinion Gear)",
    "specs": "عمود الدوران اللامركزي",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-SHF-60",
    "name": "عمود الإدارة الرئيسي (Main Drive Shaft)",
    "specs": "عمود نقل الحركة للذراع",
    "defaultStock": 1
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-BLT-60",
    "name": "سير نقل الحركة (Drive V-Belt / Timing Belt)",
    "specs": "نقل الحركة بين الموتور والجيربوكس",
    "defaultStock": 3
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-PLY-60",
    "name": "بكرة شد السير (Belt Tensioner Pulley)",
    "specs": "ضبط شد السير ومنع الانزلاق",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-BRG-60",
    "name": "طقم رولمان بلي وأويل سيل (Bearings & Oil Seals)",
    "specs": "منع تسريب شحم/زيت الجيربوكس داخل الحلة",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-CAP-220",
    "name": "مكثف إقلاع / تشغيل الموتور (Motor Capacitor)",
    "specs": "خاص بمحرك 220V فاز واحد",
    "defaultStock": 3
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-CNT-16A",
    "name": "كونتاكتور رئيسي + أوفرلود حماية (Contactor & Overload)",
    "specs": "حماية تيار 8.7A / 220V",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-MSW-GRD",
    "name": "ميكروسويتش أمان الشبكة الواقية (Guard Safety Switch)",
    "specs": "فصل التشغيل عند فتح الغطاء الشبكي",
    "defaultStock": 3
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-MSW-LFT",
    "name": "ميكروسويتش أمان رفع الحلة (Bowl Lift Safety Switch)",
    "specs": "منع الدوران والحلة منخفضة",
    "defaultStock": 3
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-LFT-60",
    "name": "ذراع / ميكانيزم رفع وخفض الحلة (Bowl Lift Mechanism)",
    "specs": "رافعة الحلة سعة 60 لتر",
    "defaultStock": 1
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-PNL-VE",
    "name": "لوحة أزرار التشغيل / التايمر الرقمي (Control Panel)",
    "specs": "أزرار Start/Stop ومؤقت الزمن والسرعة",
    "defaultStock": 1
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-EMG-01",
    "name": "زر إيقاف الطوارئ (Emergency Stop Button)",
    "specs": "زر أحمر عيش الغراب للفصل الفوري",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-WHP-60",
    "name": "مضرب سلك ستانلس 60 لتر (Stainless Wire Whip)",
    "specs": "للخفق والكريمة — سعة 60 لتر",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-HOK-60",
    "name": "خطاف عجين حلزوني 60 لتر (Spiral Dough Hook)",
    "specs": "للعجين الثقيل — سعة 60 لتر",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-BTR-60",
    "name": "كف خلط مسطح 60 لتر (Flat Beater Paddle)",
    "specs": "للخلط والتقليب — سعة 60 لتر",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-CLP-60",
    "name": "أقفال تثبيت الحلة الجانبية (Bowl Locking Clamps)",
    "specs": "تثبيت حلة الستانلس أثناء التشغيل",
    "defaultStock": 2
  },
  {
    "assetId": "MX-01",
    "partNumber": "CNT-FET-265",
    "name": "قواعد مطاطية مانعة للاهتزاز (Rubber Feet Set)",
    "specs": "تتحمل وزن الميكسر 265 كجم",
    "defaultStock": 4
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-HTR-3000",
    "name": "هيتر الغلاية النحاسية 3000W (Boiler Heating Element)",
    "specs": "نحاس مغمور 3000W / 220V مع جوان",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-PMP-ROT",
    "name": "مضخة المياه الدورانية (Rotary Vane Water Pump)",
    "specs": "ضغط تشغيل قياسي 9 بار",
    "defaultStock": 1
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-MTR-PMP",
    "name": "موتور مضخة المياه 220V (Pump Drive Motor)",
    "specs": "220V / 50-60Hz مع كابلينج مرن",
    "defaultStock": 1
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-SOL-3W",
    "name": "صمام ملف لولبي 3 اتجاهات للجروب (3-Way Group Solenoid)",
    "specs": "220V لتفريغ ضغط الجروب بعد الاستخلاص",
    "defaultStock": 3
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-SOL-FIL",
    "name": "صمام ملف لولبي لتعبئة الغلاية (Boiler Fill Solenoid)",
    "specs": "220V تعبئة المياه التلقائية للغلاية",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-PRS-01",
    "name": "بريشرستات / مفتاح ضغط الغلاية (Boiler Pressurestat)",
    "specs": "ضبط ضغط البخار (1.0 – 1.2 bar)",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-PRB-LVL",
    "name": "حساس مستوى المياه في الغلاية (Water Level Probe)",
    "specs": "إلكترود قياس منسوب الماء",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-FLW-01",
    "name": "عداد قياس جرعات المياه (Volumetric Flowmeter)",
    "specs": "قياس جرعة القهوة الأوتوماتيك لكل جروب",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-PCB-APP",
    "name": "كارت التحكم الإلكتروني الرئيسي (Main Electronic PCB)",
    "specs": "لوحة تحكم Appia Life 2Gr V",
    "defaultStock": 1
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-KPD-APP",
    "name": "لوحة أزرار الجروب (Group Keypad / Touchpad)",
    "specs": "أزرار الجرعات المبرمجة والإيقاف",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-GSK-GRP",
    "name": "جوان رأس الجروب المطاطي (Group Head Gasket)",
    "specs": "عزل البورتافلتر لمنع التسريب",
    "defaultStock": 6
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-SHW-GRP",
    "name": "مصفاة دش الجروب (Group Shower Screen)",
    "specs": "توزيع المياه بانتظام على القهوة",
    "defaultStock": 4
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-VLV-SAF",
    "name": "صمام أمان ضغط الغلاية (Boiler Safety Relief Valve)",
    "specs": "صمام نحاسي معتمد لحماية الغلاية",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-VLV-VAC",
    "name": "صمام تنفيس الهواء / مضاد الفاكيوم (Anti-Vacuum Valve)",
    "specs": "تفريغ الهواء عند تسخين الغلاية",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-GAG-DUAL",
    "name": "عدّاد ضغط مزدوج للغلاية والمضخة (Dual Pressure Gauge)",
    "specs": "قراءة ضغط البخار والمضخة",
    "defaultStock": 1
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-STM-KIT",
    "name": "طقم إصلاح ذراع التبخير (Steam Wand Valve & Seal Kit)",
    "specs": "صمامات وجوانات ذراع البخار",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-STM-TIP",
    "name": "فوهة ذراع التبخير (Steam Wand Tip / Nozzle)",
    "specs": "ستانلس 4 فتحات للتبخير",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-SOL-HW",
    "name": "صمام ملف لولبي للماء الساخن (Hot Water Solenoid)",
    "specs": "تحكم زر الماء الساخن 220V",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-THM-SAF",
    "name": "ثرموستات أمان الحرارة الزائدة (High-Limit Thermostat)",
    "specs": "فصل أمان يدوي عند انخفاض الماء",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-SWT-20A",
    "name": "مفتاح التشغيل الرئيسي (Main Power Switch 20A)",
    "specs": "يتحمل تيار السخان 220V",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-VLV-CHK",
    "name": "صمام عدم رجوع المياه (Non-Return Check Valve)",
    "specs": "منع رجوع ضغط الغلاية للمضخة",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-PRT-HDL",
    "name": "بورتافلتر مزدوج ومفرد (Single & Double Portafilters)",
    "specs": "مقبض بورتافلتر 58mm احترافي",
    "defaultStock": 2
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-FLT-WTR",
    "name": "فلتر تنقية المياه الخارجي (Water Filter Cartridge)",
    "specs": "منع تراكم الكلس داخل الغلاية",
    "defaultStock": 3
  },
  {
    "assetId": "CF-01",
    "partNumber": "NS-DRN-KIT",
    "name": "خرطوم صرف مرن وصينية التنقيط (Drain Hose & Drip Grid)",
    "specs": "تصريف المياه الزائدة",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-BLD-300",
    "name": "سكينة التقطيع الدائرية 300 مم (Circular Cutting Blade)",
    "specs": "ستانلس صلب مقوى قطر 300 mm",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-BLT-300",
    "name": "سير نقل الحركة المشرشر (Poly-V Drive Belt)",
    "specs": "نقل الحركة من الموتور لبكرة السكينة",
    "defaultStock": 3
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-SHP-STN",
    "name": "طقم أحجار السن والتنعيم العلوي (Sharpener Stones Set)",
    "specs": "حجر سن + حجر إزالة الرايش",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-MTR-230",
    "name": "موتور التشغيل الرئيسي 300W (Main Drive Motor 230V)",
    "specs": "230V / 50Hz / 1.6A / 0.3kW",
    "defaultStock": 1
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-CAP-230",
    "name": "مكثف تشغيل الموتور (Motor Run Capacitor)",
    "specs": "خاص بمحرك 0.3 kW",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-SWT-230",
    "name": "مفتاح التشغيل والإيقاف المضاد للماء (Waterproof Switch)",
    "specs": "مزدوج أخضر/أحمر محمي بالسيليكون",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-BRG-300",
    "name": "رولمان بلي محور السكينة (Blade Hub Ball Bearings)",
    "specs": "طقم رولمان بلي مانع للصدأ",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-KNB-THK",
    "name": "بكرة ضبط سُمك الشريحة (Thickness Adjustment Knob)",
    "specs": "تدريج ضبط السماكة 0 – 15 مم",
    "defaultStock": 1
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-SLD-BRG",
    "name": "رولمان انزلاق عربة التغذية (Carriage Slide Bearing)",
    "specs": "ضمان نعومة حركة عربة اللحوم",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-GRD-PLX",
    "name": "واقي الأمان الشفاف لعربة التغذية (Plexiglas Hand Guard)",
    "specs": "حماية يد المشغل أمام السكينة",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-HDL-SET",
    "name": "مقبض عربة التغذية وماسك المنتج (Carriage Handles Set)",
    "specs": "مقابض فيبر أسود مع مسامير التثبيت",
    "defaultStock": 2
  },
  {
    "assetId": "SL-01",
    "partNumber": "SWD-FET-04",
    "name": "قواعد مطاطية مانعة للانزلاق (Non-Slip Rubber Feet)",
    "specs": "تثبيت القطاعة على الطاولة",
    "defaultStock": 4
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-KNF-32",
    "name": "سكينة فرم ستانلس مقاس 32 (Stainless Cutting Knife)",
    "specs": "4 ريش ذاتية السن مقاس 32",
    "defaultStock": 4
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-PLT-32",
    "name": "وش / قرص فرم خشن وناعم مقاس 32 (Perforated Plates)",
    "specs": "ستانلس مقوى 4.5mm & 8mm",
    "defaultStock": 3
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-AUG-32",
    "name": "بريمة / حلزون دفع اللحم مقاس 32 (Feed Screw Auger)",
    "specs": "ستانلس مصبوب مع بنز الإدارة",
    "defaultStock": 1
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-NUT-32",
    "name": "صامولة ربط رأس الفرم الأمامية (Locking Ring Nut 32)",
    "specs": "ستانلس بقبضة إحكام",
    "defaultStock": 1
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-SEL-32",
    "name": "أويل سيل مانع تسريب زيت الجيربوكس (Shaft Oil Seal)",
    "specs": "منع اختلاط زيت الجيربوكس باللحم",
    "defaultStock": 4
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-BRG-32",
    "name": "طقم رولمان بلي عمود الإدارة (Drive Shaft Bearings)",
    "specs": "رولمان بلي محوري يتحمل الضغط العالي",
    "defaultStock": 2
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-GBX-32",
    "name": "جيربوكس / مجموعة تروس التخفيض (Reduction Gearbox)",
    "specs": "تروس مغمورة بالزيت سعة 0.5 لتر",
    "defaultStock": 1
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-OIL-05",
    "name": "عدسة بيان مستوى الزيت (Oil Level Sight Glass 0.5LT)",
    "specs": "زجاجة فحص مستوى زيت الجيربوكس",
    "defaultStock": 2
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-MTR-380",
    "name": "موتور التشغيل الرئيسي 380V 3-Phase (Main Drive Motor)",
    "specs": "محرك 3 فاز عزم عالي 380V/60Hz",
    "defaultStock": 1
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-CNT-REV",
    "name": "طقم كونتاكتورات عكس الحركة + أوفرلود (Rev. Contactors)",
    "specs": "380V / 60Hz مع إنترلوك ميكانيكي",
    "defaultStock": 2
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-BTN-32",
    "name": "لوحة أزرار التشغيل الأمامي والعكسي (Start/Stop/Back)",
    "specs": "أزرار مقاومة للرطوبة (İleri/Dur/Geri)",
    "defaultStock": 2
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-EMG-32",
    "name": "زر إيقاف الطوارئ (Emergency Stop Button)",
    "specs": "فصل فوري لدائرة الكنترول",
    "defaultStock": 2
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-PSH-32",
    "name": "مدق دفع اللحم البلاستيكي الآمن (Plastic Meat Pusher)",
    "specs": "بولي إيثيلين صحي مقاس 32",
    "defaultStock": 2
  },
  {
    "assetId": "MC-01",
    "partNumber": "OZT-FET-32",
    "name": "قواعد مطاطية مانعة للاهتزاز (Heavy Duty Rubber Feet)",
    "specs": "تثبيت المفرمة على الطاولة",
    "defaultStock": 4
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-BLD-1650",
    "name": "شريط منشار عظم ستانلس مقاس 1650 مم (Bone Saw Blade)",
    "specs": "طول 1650 mm أسنان مقواة",
    "defaultStock": 6
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-WHL-UP",
    "name": "طارة / بكرة المنشار العلوية (Upper Band Wheel)",
    "specs": "ألومنيوم/ستانلس مع محور الشد",
    "defaultStock": 1
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-WHL-LW",
    "name": "طارة / بكرة المنشار السفلية (Lower Drive Band Wheel)",
    "specs": "متصلة بعمود الموتور الرئيسي",
    "defaultStock": 1
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-GDE-165",
    "name": "مجموعة دليل وتوجيه شريط المنشار (Blade Guide Set)",
    "specs": "بلي توجيه علوي وسفلي لمنع الانحراف",
    "defaultStock": 2
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-SCR-165",
    "name": "مكشط تنظيف الطارة وشريط المنشار (Blade Scraper)",
    "specs": "إزالة بقايا الدهن ونشارة العظم",
    "defaultStock": 4
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-TNS-165",
    "name": "يد ومسمار شد شريط المنشار العلوي (Blade Tensioner)",
    "specs": "ضبط شد الشريط بدقة",
    "defaultStock": 1
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-INS-165",
    "name": "حشوة طاولة المرور البلاستيكية (Table Slot Insert)",
    "specs": "فيبر لحماية سن السلاح عند الطاولة",
    "defaultStock": 4
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-BRG-165",
    "name": "طقم رولمان بلي الطارات (Band Wheel Bearings Set)",
    "specs": "رولمان بلي محوري مقاوم للرطوبة",
    "defaultStock": 2
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-MTR-400",
    "name": "موتور التشغيل الرئيسي 0.75 kW 400V (Main Motor 1HP)",
    "specs": "400V / 50-60Hz / 3-Phase / 0.75 kW",
    "defaultStock": 1
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-CNT-400",
    "name": "كونتاكتور رئيسي + أوفرلود حماية (Contactor & Overload)",
    "specs": "حماية محرك 1 HP / 400V",
    "defaultStock": 2
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-MSW-DOR",
    "name": "ميكروسويتش أمان باب المنشار (Door Safety Switch)",
    "specs": "إيقاف فوري عند فتح باب الصيانة",
    "defaultStock": 2
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-BTN-165",
    "name": "مفتاح التشغيل والإيقاف المزدوج (Start/Stop Switch)",
    "specs": "أزرار محمية بغطاء مطاطي",
    "defaultStock": 2
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-EMG-165",
    "name": "زر إيقاف الطوارئ الأحمر (Emergency Stop Button)",
    "specs": "فصل فوري لدائرة التشغيل",
    "defaultStock": 2
  },
  {
    "assetId": "BS-01",
    "partNumber": "YLM-PSH-165",
    "name": "ذراع دفع اللحم الآمن ومسطرة المقاسات (Meat Pusher)",
    "specs": "حماية يد الجزار وضبط القطع 0-180mm",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-01",
    "name": "سلك لحام حراري (Sealing Resistance Wire)",
    "specs": "شريط نيكل كروم مسطح عرض 3–5 مم مقاوم للحرارة العالية",
    "defaultStock": 4
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-02",
    "name": "شريط تفلون عازل (PTFE Teflon Tape)",
    "specs": "شريط تفلون لاصق حراري عازل فوق وتحت سلك اللحام",
    "defaultStock": 6
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-03",
    "name": "جوان إحكام الغطاء (Lid Silicone Gasket)",
    "specs": "ربل سيليكون مرن مخصص لغرفة التفريغ لمنع تسرب الهواء",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-04",
    "name": "وسادة سيليكون اللحام (Silicone Sealing Pad)",
    "specs": "شريط سيليكون عالي الكثافة مثبت بالغطاء مقابل مسطرة اللحام",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-05",
    "name": "زيت طلمبة الفاكيوم (Vacuum Pump Oil)",
    "specs": "زيت تفريغ هوائي متخصص لزوجة ISO VG 68 / VG 100 (1 لتر)",
    "defaultStock": 4
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-06",
    "name": "فلتر عادم الزيت (Oil Mist Exhaust Filter)",
    "specs": "فلتر تنقية رذاذ الزيت لطلمبة التفريغ سعة 20 م³/ساعة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-07",
    "name": "فلتر هواء الشفط (Air Intake Filter)",
    "specs": "فلتر حماية طلمبة الفاكيوم من الأتربة والرطوبة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-08",
    "name": "مفتاح حد الغطاء (Lid Micro Switch)",
    "specs": "مفتاح أمان ميكانيكي لبدء دورة التفريغ تلقائياً عند إغلاق الغطاء",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-09",
    "name": "صمام كهربائي للتفريغ (Solenoid Valve)",
    "specs": "صمام كهرومغناطيسي للتحكم في سحب الهواء وإعادة التهوية",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-10",
    "name": "ساعة قياس التفريغ (Vacuum Gauge)",
    "specs": "مؤشر ضغط دائري تناظري (0 إلى -1 بار / 1000 ملي بار)",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-11",
    "name": "كارتة التحكم الرقمية (Digital Control PCB)",
    "specs": "لوحة تحكم إلكترونية لضبط زمن التفريغ واللحام والتبريد",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-12",
    "name": "محول لحام / ترانس (Sealing Transformer)",
    "specs": "محول كهربائي خافض للجهد لتغذية مسطرة اللحام الحراري",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-13",
    "name": "مساعدين رفع الغطاء (Gas Springs / Struts)",
    "specs": "مساعدين هيدروليك لرفع وتثبيت الغطاء الشفاف بأمان",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-06",
    "partNumber": "OZT-MV20-14",
    "name": "كونتاكتور تشغيل الطلمبة (Main Contactor 3-Phase)",
    "specs": "كونتاكتور 3 فاز 380V للتحكم في تشغيل موتور طلمبة الفاكيوم 1.1 kW",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-01",
    "name": "كمبريسور تبريد محكم (Hermetic Compressor R134a)",
    "specs": "ضاغط ترددي 220V / 60Hz يعمل بغاز التبريد R134a",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-02",
    "name": "ترموستات / كنترولر ديجيتال (Digital Temperature Controller)",
    "specs": "شاشة تحكم رقمية أمامية Özti مع حساسين حرارة (NTC)",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-03",
    "name": "حساس حرارة الكابينة والمبخر (NTC Temperature Probes)",
    "specs": "حساس NTC 10K مقاوم للرطوبة لقياس التبريد وإذابة الثلج",
    "defaultStock": 3
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-04",
    "name": "جوان باب مغناطيسي (Magnetic Door Gasket)",
    "specs": "إطار مطاطي مغناطيسي محكم الإغلاق لباب عربة الولائم",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-05",
    "name": "مروحة مبخر داخلية (Evaporator Fan Motor)",
    "specs": "موتور مروحة توزيع الهواء البارد داخل الكابينة 220V / 60Hz",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-06",
    "name": "مروحة مكثف التبريد (Condenser Fan Motor)",
    "specs": "موتور مروحة تبريد سربنتينة المكثف العلوي 220V / 60Hz",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-07",
    "name": "قفل ومقبض باب خارجي (Heavy Duty Door Latch & Handle)",
    "specs": "مقبض باب رأسي ستانلس مع قفل إغلاق محكم",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-08",
    "name": "مفصلات باب ستانلس (Self-Closing Door Hinges)",
    "specs": "طقم مفصلات تحميل ثقيل ذاتية الإغلاق",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-09",
    "name": "طقم عجلات متحركة بفرامل (Heavy Duty Swivel Castors)",
    "specs": "عجلات مطاطية صناعية مقاومة للصدمات (ثابت + متحرك بفرامل)",
    "defaultStock": 4
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-10",
    "name": "فلتر مجفف دائرة الفريون (Refrigerant Filter Drier)",
    "specs": "فلتر نحاس لامتصاص الرطوبة والشوائب في دائرة R134a",
    "defaultStock": 3
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-11",
    "name": "ريليه وأوفرلود إقلاع الكمبريسور (Compressor Start Relay)",
    "specs": "مجموعة بدء الحركة والحماية الحرارية للضاغط 220V",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-07",
    "partNumber": "OZT-GNB-12",
    "name": "مصدات زوايا مطاطية (Corner Bumper Guards)",
    "specs": "مصدات حماية سفلية سوداء لامتصاص الصدمات أثناء النقل",
    "defaultStock": 4
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-01",
    "name": "مجموعة سكاكين الفرم والخلط (S-Blade Cutter Assembly)",
    "specs": "سكاكين ستانلس مقواة مزدوجة الشفرات عالية السرعة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-02",
    "name": "غطاء علوي شفاف مع جوان (Transparent Lid & Gasket)",
    "specs": "غطاء بولي كربونات مقوى مع إطار ستانلس وجوان سيليكون",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-03",
    "name": "كارتة ولوحة التحكم الرقمية (Digital Touch Control Panel)",
    "specs": "لوحة تحكم أمامية حمراء بشاشة مؤقت (Timer) وأزرار تشغيل",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-04",
    "name": "أويل سيل عمود الدوران المركزي (Drive Shaft Oil Seal)",
    "specs": "مانع تسرب مزدوج الشفة لمنع تسرب السوائل للموتور",
    "defaultStock": 4
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-05",
    "name": "ميكروسويتش أمان الغطاء والحلة (Safety Interlock Switch)",
    "specs": "حساس أمان يمنع التشغيل عند فتح الغطاء أو إمالة الحلة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-06",
    "name": "طقم رولمان بلي العمود الرئيسي (Main Spindle Bearings Set)",
    "specs": "رولمان بلي عالي السرعة مقاوم للحرارة والرطوبة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-07",
    "name": "موتور التشغيل الرئيسي (Main Drive Motor)",
    "specs": "محرك كهربائي صناعي عالي العزم مع مروحة تبريد",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-08",
    "name": "سير نقل الحركة (Drive V-Belt / Poly-V Belt)",
    "specs": "سير نقل الحركة بين الموتور وعمود السكاكين",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-09",
    "name": "جلب تفلون محور الإمالة (Tilting Pivot Bushings)",
    "specs": "جلب ارتكاز بيضاء لمحور إمالة الحلة لتسهيل الحركة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-10",
    "name": "ذراع ومقبض الإمالة الجانبي (Tilting Lever Handle & Lock)",
    "specs": "ذراع ستانلس مع بنز تثبيت الحلة في الوضع الرأسي",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-11",
    "name": "كاشط جدران الحلة الداخلي (Bowl Scraper Assembly)",
    "specs": "ذراع تقليب يدوي علوي لتجميع الخليط من جوانب الحلة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-08",
    "partNumber": "EMP-TCM-12",
    "name": "كونتاكتور وأوفرلود الحماية (Contactor & Thermal Overload)",
    "specs": "قاطع تلامس وحماية حرارية داخل العمود الجانبي",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-01",
    "name": "جوان باب الفرن الرئيسي (Main Door Silicone Gasket)",
    "specs": "جوان سيليكون حراري أصلي محيط بكامل الباب لمنع تسرب البخار",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-02",
    "name": "طقم سخانات غرفة الطهي (Cavity Heating Elements)",
    "specs": "سخانات ستانلس حلزونية حول المراوح 400V",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-03",
    "name": "طقم سخانات مولد البخار (Steam Generator Elements)",
    "specs": "سخانات غلاية البخار (Boiler) مقاومة للتكلسات",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-04",
    "name": "موتور مروحة التوزيع العكسي (Hot Air Fan Motor)",
    "specs": "موتور عكسي متغير السرعة مع وحدة تحكم مدمجة",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-05",
    "name": "كارتة التحكم الرئيسية (Main CPU Control PCB)",
    "specs": "اللوحة الإلكترونية الرئيسية لنظام SelfCookingCenter",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-06",
    "name": "شاشة اللمس الأمامية (Touchscreen Display Module)",
    "specs": "شاشة عرض ملونة تعمل باللمس مقاومة للبخار",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-07",
    "name": "بكرة الاختيار الدوارة (Central Rotary Pulse Dial)",
    "specs": "مفتاح التوجيه والضغط الدوار في لوحة التحكم",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-08",
    "name": "حساس حرارة الطعام الداخلي (Core Temperature Probe)",
    "specs": "إبرة قياس حرارة قلب الطعام متعددة النقاط (6 نقاط)",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-09",
    "name": "طلمبة الغسيل والتنظيف الذاتي (CleanJet Pump)",
    "specs": "مضخة تدوير مياه الغسيل الذاتي CareControl",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-10",
    "name": "مجموعة صمامات المياه المزدوجة (Solenoid Water Valves)",
    "specs": "صمامات تغذية الغلاية والتبريد (Quenching) والغسيل",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-11",
    "name": "حساس مستوى المياه بالبويلر (Steam Level Electrode)",
    "specs": "حساس إلكتروني لقياس مستوى المياه في مولد البخار",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-12",
    "name": "رشاش المياه اليدوي المدمج (Integrated Hand Shower)",
    "specs": "رشاش مياه بخرطوم ارتداد تلقائي مثبت بواجهة الفرن",
    "defaultStock": 1
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-13",
    "name": "ريليه الحالة الصلبة (Solid State Relay - SSR)",
    "specs": "ريليه إلكتروني للتحكم الدقيق في تغذية السخانات",
    "defaultStock": 3
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-14",
    "name": "شريط إضاءة الباب الداخلي (LED Door Interior Lighting)",
    "specs": "شريط إضاءة LED عالي التحمل للحرارة داخل الباب الزجاجي",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-15",
    "name": "حساس فتح وإغلاق الباب (Magnetic Door Reed Switch)",
    "specs": "حساس مغناطيسي لإيقاف المروحة والبخار فور فتح الباب",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-09",
    "partNumber": "RAT-201-16",
    "name": "طقم عجلات ترولي الصواني (Mobile Oven Rack Castors)",
    "specs": "عجلات حرارية تتحمل درجات حرارة الطهي العالية",
    "defaultStock": 4
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-01",
    "name": "سخان حوض القلاية المغمور (Immersion Heating Element 18kW)",
    "specs": "هيتر ستانلس حلزوني قابل للرفع للتنظيف 400V / 18 kW",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-02",
    "name": "ترموستات التحكم في حرارة الزيت (Operating Thermostat)",
    "specs": "ترموستات كابيلاري لضبط درجة حرارة القلي (50–190°C)",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-03",
    "name": "ترموستات الأمان والحد الأقصى (Safety High-Limit 230°C)",
    "specs": "قاطع أمان يدوي الإرجاع (Manual Reset) لمنع اشتعال الزيت",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-04",
    "name": "كونتاكتور رئيسي 3 فاز (Main 3-Phase Contactor 40A)",
    "specs": "كونتاكتور قدرة عالية لتشغيل سخانات الحوض 18 kW",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-05",
    "name": "مفتاح تدوير وضبط الحرارة (Thermostat Control Knob)",
    "specs": "بكرة ضبط مدرجة من 50°C إلى 190°C مقاومة للحرارة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-06",
    "name": "لمبات بيان التشغيل والتسخين (Pilot Indicator Lamps)",
    "specs": "لمبة بيان حمراء/خضراء 220V لحالة الطاقة والسخانات",
    "defaultStock": 4
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-07",
    "name": "ميكروسويتش أمان رفع السخان (Tilt Element Safety Switch)",
    "specs": "مفتاح فصل التيار تلقائياً عند رفع السخان لتنظيف الحوض",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-08",
    "name": "سلة قلي ستانلس بمقبض عازل (Stainless Frying Basket)",
    "specs": "شبك ستانلس مقوى مع يد معزولة حرارياً",
    "defaultStock": 4
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-09",
    "name": "محبس تصريف الزيت السفلي (Oil Drain Ball Valve)",
    "specs": "محبس نحاس/ستانلس بقطر 1 بوصة مزود بقفل أمان",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-10",
    "name": "شبك حماية قاع الحوض (Element Protection Grid)",
    "specs": "صفيحة مثقبة ستانلس توضع فوق السخانات لحمايتها",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-11",
    "name": "روزيتة توصيل كهرباء حرارية (Ceramic Terminal Block)",
    "specs": "روزيتة خزفية تتحمل التيار العالي 36 kW والحرارة",
    "defaultStock": 2
  },
  {
    "assetId": "EQ-10",
    "partNumber": "OZT-8090-12",
    "name": "أرجل ستانلس قابلة للضبط (Adjustable Stainless Legs)",
    "specs": "أرجل تثبيت متينة لضبط استواء القلاية",
    "defaultStock": 4
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-HTR-TOP",
    "name": "هيتر تسخين علوي (Top Heating Element)",
    "specs": "هيتر أنبوبي ستانلس — 400V / 3-Phase",
    "defaultStock": 3
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-HTR-BTM",
    "name": "هيتر تسخين سفلي / حجري (Bottom Heating Element)",
    "specs": "هيتر أرضية الفرن — 400V / 3-Phase",
    "defaultStock": 3
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-HTR-STM",
    "name": "هيتر مولد البخار (Steam Generator Heater)",
    "specs": "تسخين وحدة البخار لكل دور",
    "defaultStock": 2
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-PNL-MD12",
    "name": "لوحة التحكم الرقمية (Digital Control Panel)",
    "specs": "كارت تحكم بالحرارة والوقت والبخار",
    "defaultStock": 1
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-SNS-TMP",
    "name": "حساس حرارة الفرن (Temperature Sensor PT100)",
    "specs": "قياس حرارة غرفة الخبز بدقة",
    "defaultStock": 3
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-THM-LMT",
    "name": "ثرموستات أمان حراري (Safety Limit Thermostat)",
    "specs": "فصل تلقائي عند ارتفاع الحرارة عن الحد",
    "defaultStock": 2
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-CNT-32A",
    "name": "كونتاكتور رئيسي (Main Power Contactor)",
    "specs": "تيار 32A / ملف 220V لتشغيل السخانات",
    "defaultStock": 3
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-SSR-40A",
    "name": "ريليه حالة صلبة (Solid State Relay - SSR)",
    "specs": "تحكم إلكتروني سريع في السخانات",
    "defaultStock": 3
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-VLV-STM",
    "name": "صمام دخول مياه البخار (Water Solenoid Valve)",
    "specs": "صمام كهربائي 220V لتغذية البخار",
    "defaultStock": 2
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-FLT-WTR",
    "name": "طقم فلاتر وتنقية مياه البخار (Steam Water Filter Kit)",
    "specs": "منع التكلسات داخل مواسير البخار",
    "defaultStock": 2
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-STN-120",
    "name": "بلاطة حجر حراري للخبز (Refractory Baking Stone)",
    "specs": "حجر حراري مقاس 40×60 سم",
    "defaultStock": 4
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-GLS-DR12",
    "name": "زجاج باب الفرن الحراري (Tempered Oven Door Glass)",
    "specs": "زجاج مزدوج مقاوم للحرارة العالية",
    "defaultStock": 2
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-GSK-SIL",
    "name": "جوان كاوتش عازل للباب (Silicone Door Gasket)",
    "specs": "مانع تسرب الحرارة والبخار حول الباب",
    "defaultStock": 3
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-HNG-DR12",
    "name": "طقم مفصلات وسوست باب الفرن (Door Hinge & Spring Set)",
    "specs": "موازنة وشد باب الفرن العلوي والسفلي",
    "defaultStock": 2
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-HND-DR12",
    "name": "مقبض باب الفرن المعزول (Insulated Door Handle)",
    "specs": "مقبض سحب مزدوج مقاوم للحرارة",
    "defaultStock": 2
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-LMP-300C",
    "name": "لمبة إضاءة داخلية حرارية (High-Temp Oven Lamp)",
    "specs": "تتحمل حتى 300°C مع غطاء زجاجي",
    "defaultStock": 4
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-FAN-PNL",
    "name": "مروحة تبريد لوحة التحكم (Control Panel Cooling Fan)",
    "specs": "مروحة 220V لتبريد الكارت الإلكتروني",
    "defaultStock": 2
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-PRF-THM",
    "name": "ثرموستات تحكم غرفة التخمير (Proofer Thermostat)",
    "specs": "ضبط حرارة الخمارة السفلية (30-60°C)",
    "defaultStock": 1
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-PRF-HTR",
    "name": "هيتر ترطيب وتسخين الخمارة (Proofer Heating Element)",
    "specs": "هيتر حوض المياه بالخمارة السفلية",
    "defaultStock": 1
  },
  {
    "assetId": "OV-01",
    "partNumber": "OZT-PRF-SWT",
    "name": "مفتاح تشغيل رئيسي للخمارة (Proofer Main Selector Switch)",
    "specs": "مفتاح تشغيل الإنارة والتسخين والترطيب",
    "defaultStock": 2
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-HTR-52K",
    "name": "طقم هيترات تسخين رئيسية (Main Heating Element Bank)",
    "specs": "مجموعة سخانات أنبوبية ستانلس — 380V / 52.5kW",
    "defaultStock": 2
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-MTR-FAN",
    "name": "موتور مروحة تدوير الهواء الساخن (Convection Fan Motor)",
    "specs": "موتور حراري 380V لتوزيع الهواء داخل الغرفة",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-IMP-L90",
    "name": "ريشة مروحة تدوير الهواء (Convection Impeller Fan)",
    "specs": "مروحة ستانلس ستيل متوازنة حرارياً",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-MTR-TRN",
    "name": "موتور وجيربوكس تدوير العربة (Turntable Gear Motor)",
    "specs": "موتور مخفض السرعة لتدوير حامل الصواني",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-TRN-PLT",
    "name": "صينية / قرص تدوير العربة (Turntable Plate & Hook)",
    "specs": "آلية تعليق وتدوير عربة المخبوزات",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-CNT-TMP",
    "name": "ثرموستات / متحكم حرارة رقمي (Digital Temperature Controller)",
    "specs": "شاشة تحكم بالحرارة (Isı Kontrol / Thermocontrol)",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-TMR-L90",
    "name": "تايمر رقمي للخبز والبخار (Digital Baking & Steam Timer)",
    "specs": "مؤقت زمن الخبز وضخ البخار (Zaman Saati)",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-SNS-PT1",
    "name": "حساس حرارة غرفة الخبز (Temperature Sensor PT100)",
    "specs": "مسبار قياس الحرارة الداخلي",
    "defaultStock": 2
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-THM-LMT",
    "name": "ثرموستات أمان حراري (High-Limit Safety Thermostat)",
    "specs": "فصل حماية عند تجاوز الحرارة القصوى",
    "defaultStock": 2
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-CNT-65A",
    "name": "كونتاكتورات قدرة رئيسية (Main Heating Contactors)",
    "specs": "طقم كونتاكتورات 3 فاز لتوزيع حمل 99.3A",
    "defaultStock": 3
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-SSR-60A",
    "name": "ريليه حالة صلبة (Solid State Relay - SSR)",
    "specs": "تحكم دقيق في نبضات التسخين",
    "defaultStock": 3
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-VLV-STM",
    "name": "صمام دخول مياه البخار (Steam Water Solenoid Valve)",
    "specs": "صمام كهربائي 220V لتغذية نظام التبخير",
    "defaultStock": 2
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-FLT-WTR",
    "name": "فلتر مياه نظام البخار (Steam Line Water Filter)",
    "specs": "تنقية المياه لمنع تكلس وحدات البخار",
    "defaultStock": 2
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-GLS-L90",
    "name": "زجاج باب الفرن الحراري المزدوج (Tempered Double Door Glass)",
    "specs": "زجاج رؤية رأسي مقاوم للحرارة العالية",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-GSK-L90",
    "name": "جوان كاوتش باب الفرن العازل (High-Temp Silicone Door Gasket)",
    "specs": "مانع تسرب الحرارة والبخار حول الباب الرئيسي",
    "defaultStock": 2
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-HND-L90",
    "name": "مقبض وقفل باب الفرن (Heavy-Duty Door Handle & Latch)",
    "specs": "ذراع إغلاق محكم مع قفل أمان داخلي",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-MSW-DR1",
    "name": "ميكروسويتش أمان الباب (Door Safety Microswitch)",
    "specs": "إيقاف الدوران والمروحة عند فتح الباب",
    "defaultStock": 2
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-MTR-HOD",
    "name": "موتور شفاط الأبخرة العلوي (Exhaust Hood Fan Motor)",
    "specs": "موتور شفاط الواجهة العلوية (Aspiratör / Hood)",
    "defaultStock": 1
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-LMP-300",
    "name": "لمبات إضاءة داخلية حرارية (High-Temp Chamber Lamps)",
    "specs": "إضاءة داخلية تتحمل 300°C مع غطاء زجاجي",
    "defaultStock": 4
  },
  {
    "assetId": "OV-02",
    "partNumber": "KMK-EMG-PNL",
    "name": "زر إيقاف الطوارئ ومفاتيح اللوحة (Emergency Stop & Push Buttons)",
    "specs": "زر طوارئ + مفاتيح Start/Stop والبخار والسرعة",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-HTR-701",
    "name": "هيتر تسخين داخلي رئيسي (Main Heating Element)",
    "specs": "هيتر أنبوبي ستانلس — 220V / 2.0kW",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-THM-701",
    "name": "ثرموستات رقمي للتحكم بالحرارة (Digital Thermostat Controller)",
    "specs": "شاشة رقمية سفلية بعلامة Ozti (30-90°C)",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-SNS-701",
    "name": "حساس حرارة الكابينة (Cabinet Temperature Sensor NTC)",
    "specs": "مسبار قياس درجة حرارة الهواء الداخلي",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-LMT-701",
    "name": "ثرموستات أمان حراري (High-Limit Safety Thermostat)",
    "specs": "فصل تلقائي عند ارتفاع الحرارة فوق الحد",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-FAN-701",
    "name": "مروحة تدوير الهواء الساخن (Internal Circulation Fan)",
    "specs": "مروحة 220V / 60Hz لتوزيع الحرارة بالتساوي",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-IMP-701",
    "name": "ريشة مروحة التدوير المعدنية (Fan Impeller Blade)",
    "specs": "ريشة ستانلس ستيل مقاومة للحرارة والرطوبة",
    "defaultStock": 1
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-RLY-20A",
    "name": "كونتاكتور / ريليه قدرة التسخين (Heating Power Relay)",
    "specs": "ريليه 220V / 20A لتشغيل الهيتر الرئيسي",
    "defaultStock": 3
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-SWT-701",
    "name": "مفتاح تشغيل رئيسي مضيء (Main On/Off Rocker Switch)",
    "specs": "مفتاح تشغيل رئيسي مقاوم للرطوبة",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-CRD-701",
    "name": "كابل تغذية كهربائي حلزوني (Coiled Power Supply Cord)",
    "specs": "كابل مرن حلزوني 220V بفيشة صناعية",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-GSK-701",
    "name": "جوان كاوتش عازل للباب (Silicone Door Perimeter Gasket)",
    "specs": "جوان مطاطي حراري لمنع تسرب الحرارة",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-LCK-701",
    "name": "قفل ومقبض باب الكابينة (Heavy-Duty Door Latch & Handle)",
    "specs": "مقبض إغلاق محكم بقفل أمان أثناء الحركة",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-HNG-701",
    "name": "طقم مفصلات الباب الستانلس (Stainless Steel Door Hinges)",
    "specs": "مفصلات ثقيلة تتحمل الفتح المتكرر",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-WHL-BRK",
    "name": "طقم عجل صناعي ثقيل بالفرامل (Swivel Caster Wheels w/ Brake)",
    "specs": "2 عجل دوّار بفرامل مقاومة للحرارة",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-WHL-FIX",
    "name": "طقم عجل صناعي ثابت (Fixed Heavy-Duty Caster Wheels)",
    "specs": "2 عجل ثابت عالي التحمل لحركة العربة",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-BMP-701",
    "name": "مصدات حماية سفلية مطاطية (Corner & Base Bumper Guards)",
    "specs": "زوايا حماية سفلية لامتصاص الصدمات",
    "defaultStock": 4
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-HND-701",
    "name": "مقابض دفع جانبية معزولة (Side Push Handle Bars & Grips)",
    "specs": "مقابض جانبية ستانلس مع أغطية بلاستيك",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-PAN-701",
    "name": "حوض ترطيب المياه الداخلي (Internal Humidity Water Pan)",
    "specs": "وعاء ستانلس للحفاظ على رطوبة الطعام",
    "defaultStock": 1
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-RCK-701",
    "name": "مجاري وقضبان حمل الصواني (GN 2/1 Tray Rack Slides)",
    "specs": "طقم مجاري ستانلس داخلية مقاس GN 2/1",
    "defaultStock": 2
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-VNT-701",
    "name": "فتحة تهوية وتصريف البخار (Adjustable Vent Damper)",
    "specs": "بوابة تنظيم الرطوبة والبخار بالكابينة",
    "defaultStock": 1
  },
  {
    "assetId": "HT-01",
    "partNumber": "OZT-IND-701",
    "name": "مؤشر حرارة احتياطي / لمبة بيان (Indicator Lamp)",
    "specs": "لمبة بيان تشغيل السخان بلون أحمر/برتقالي",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-CMP-FR2",
    "name": "كمبروسر تجميد محكم (Hermetic Freezing Compressor)",
    "specs": "ضاغط تجميد منخفض (LBP) 220V / 60Hz",
    "defaultStock": 1
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-THM-FR2",
    "name": "ثرموستات / متحكم حرارة رقمي (Digital Thermostat Controller)",
    "specs": "شاشة رقمية مع تحكم بإذابة الثلج (Defrost)",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-SNS-CAB",
    "name": "حساس حرارة الكابينة (Cabinet Temperature Sensor NTC)",
    "specs": "قياس حرارة الهواء داخل الفريزر",
    "defaultStock": 3
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-SNS-DEF",
    "name": "حساس نهاية إذابة الثلج (Evaporator Defrost Sensor)",
    "specs": "مثبت على كويل المبخر للتحكم بالديفروست",
    "defaultStock": 3
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-HTR-EV2",
    "name": "هيتر إذابة الثلج للمبخر (Evaporator Defrost Heater)",
    "specs": "سخان أنبوبي ستانلس لإذابة ثلج الكويل",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-HTR-FRM",
    "name": "هيتر إطار الباب مانع التكثف (Door Frame Perimeter Heater)",
    "specs": "سلك تسخين لمنع تجمد والتصاق جوان الباب",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-HTR-DRN",
    "name": "هيتر خط تصريف المياه (Drain Line Heater)",
    "specs": "منع انسداد ماسورة الصرف بالثلج",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-MTR-EVP",
    "name": "موتور مروحة المبخر الداخلية (Evaporator Fan Motor)",
    "specs": "موتور مقاوم للرطوبة والبرودة العالية 220V",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-MTR-CND",
    "name": "موتور مروحة المكثف (Condenser Fan Motor)",
    "specs": "تبريد وحدة التكثيف العلوية 220V / 60Hz",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-BLD-FR2",
    "name": "ريشة مروحة المكثف / المبخر (Fan Blade Impeller)",
    "specs": "ريشة ألومنيوم/بلاستيك مقوى متوازنة",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-FLT-DRY",
    "name": "فلتر دراير خط السائل (Refrigerant Filter Drier)",
    "specs": "فلتر نحاس/محكم لامتصاص الرطوبة والشوائب",
    "defaultStock": 3
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-EXP-FR2",
    "name": "صمام تمدد حراري / كابيلاري (Expansion Valve / Capillary)",
    "specs": "منظم ضغط وتدفق الفريون للمبخر",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-RLY-CMP",
    "name": "ريليه / مجموعة إقلاع الكمبروسر (Compressor Relay & Overload)",
    "specs": "ريليه وأوفرلود ومكثف إقلاع الضاغط",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-CNT-FR2",
    "name": "كونتاكتور تشغيل رئيسي (Main Compressor Contactor)",
    "specs": "كونتاكتور 220V لتشغيل الضاغط والسخانات",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-MSW-FR2",
    "name": "ميكروسويتش باب الفريزر (Door Fan/Light Switch)",
    "specs": "إيقاف مروحة المبخر وتشغيل الإنارة عند الفتح",
    "defaultStock": 3
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-GSK-FR2",
    "name": "جوان كاوتش مغناطيسي للباب (Magnetic Door Gasket)",
    "specs": "إطار مطاطي مغناطيسي إحكام الإغلاق (يمين/يسار)",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-HNG-FR2",
    "name": "طقم مفصلات ذاتية الإغلاق (Self-Closing Door Hinges)",
    "specs": "مفصلات سفلية وعلوية بزنبرك إغلاق تلقائي",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-LCK-FR2",
    "name": "قفل باب ومفتاح أمان (Door Lock & Key Assembly)",
    "specs": "قفل علوي لإحكام غلق أبواب المجمد",
    "defaultStock": 2
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-SHF-GN2",
    "name": "أرفف شبكية مغلفة بالبلاستيك + كليبس (Coated Wire Shelves)",
    "specs": "أرفف مقاس GN 2/1 مقاومة للصدأ مع حواملها",
    "defaultStock": 4
  },
  {
    "assetId": "FR-01",
    "partNumber": "OZT-LEG-FR2",
    "name": "أرجل ستانلس قابلة للتعديل (Adjustable Stainless Steel Legs)",
    "specs": "طقم 4 أرجل لتثبيت وضبط اتزان الفريزر",
    "defaultStock": 1
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-CMP-220",
    "name": "كمبروسر ماكينة الثلج (Ice Maker Hermetic Compressor)",
    "specs": "ضاغط تبريد 220V / 60Hz (R404A / R290)",
    "defaultStock": 1
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-PMP-WTR",
    "name": "مضخة تدوير المياه (Water Recirculation Pump)",
    "specs": "مضخة غاطسة 220V لتوزيع المياه على المبخر",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-VLV-INL",
    "name": "صمام دخول المياه الكهربائي (Water Inlet Solenoid Valve)",
    "specs": "صمام تغذية 220V بتدفق معاير للثلج",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-VLV-HTG",
    "name": "صمام الغاز الساخن لإسقاط الثلج (Hot Gas Harvest Solenoid Valve)",
    "specs": "صمام عكس الدورة لفصل مكعبات الثلج",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-PCB-M01",
    "name": "كارت التحكم الإلكتروني الرئيسي (Main Electronic Control Board)",
    "specs": "لوحة تحكم مزودة بمؤشرات LED للأعطال والتشغيل",
    "defaultStock": 1
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-SNS-BIN",
    "name": "حساس امتلاء حاوية الثلج (Bin Full Thermostat / Optical Sensor)",
    "specs": "إيقاف الماكينة تلقائياً عند امتلاء الحاوية",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-SNS-THK",
    "name": "حساس حرارة المبخر / سُمك الثلج (Evaporator / Ice Thickness Sensor)",
    "specs": "ضبط دورة التجميد وحجم مكعبات الثلج",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-MTR-CND",
    "name": "موتور مروحة المكثف (Condenser Fan Motor)",
    "specs": "مروحة تبريد كويل المكثف 220V / 60Hz",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-BLD-CND",
    "name": "ريشة مروحة المكثف (Condenser Fan Blade)",
    "specs": "ريشة ألومنيوم متوازنة لتبريد المكثف",
    "defaultStock": 1
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-FLT-EXT",
    "name": "فلتر تنقية المياه الخارجي (External Water Filter Cartridge)",
    "specs": "فلتر كربون وفوسفات لمنع الترسبات الكلسية",
    "defaultStock": 4
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-STR-INL",
    "name": "مصفاة دخول المياه الشبكية (Inlet Water Mesh Strainer)",
    "specs": "مصفاة حماية صمام الدخول من الشوائب",
    "defaultStock": 3
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-SMP-FLT",
    "name": "حوض المياه الداخلي وعوامة المستوى (Water Sump Tray & Float)",
    "specs": "حوض تجميع المياه مع عوامة ضبط المنسوب",
    "defaultStock": 1
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-SPR-NOZ",
    "name": "رشاشات توزيع المياه (Water Spray Bar & Nozzles)",
    "specs": "أنابيب وفوهات رش المياه على قوالب التجميد",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-CRT-FLP",
    "name": "ستارة / بوابة إسقاط الثلج الداخلية (Ice Curtain / Splash Flap)",
    "specs": "ستارة بلاستيك غذائي توجّه الثلج للحاوية",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-FLT-DRY",
    "name": "فلتر دراير دائرة التبريد (Refrigerant Filter Drier)",
    "specs": "مجفف فريون نحاسي لخط السائل",
    "defaultStock": 3
  },
  {
    "assetId": "IC-01",
    "partNumber": "SMG-RLY-CMP",
    "name": "كونتاكتور / ريليه تشغيل الكمبروسر (Compressor Relay & Capacitor)",
    "specs": "مجموعة إقلاع وتشغيل الضاغط 220V",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "OZT-DR-B390",
    "name": "باب حاوية الثلج القلاب مع المفصلات (Ozti Bin Hinged Door)",
    "specs": "باب ستانلس مائل مع مفصلات جانبية للحاوية",
    "defaultStock": 1
  },
  {
    "assetId": "IC-01",
    "partNumber": "OZT-GSK-B390",
    "name": "جوان كاوتش باب حاوية الثلج (Bin Door Perimeter Gasket)",
    "specs": "مانع تسرب البرودة والرطوبة لحاوية 390 لتر",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "OZT-DRN-B390",
    "name": "طقم تصريف المياه للحاوية والماكينة (Drain Hose & Fitting Kit)",
    "specs": "ليات ووصلات صرف المياه الذائبة للحاوية",
    "defaultStock": 2
  },
  {
    "assetId": "IC-01",
    "partNumber": "OZT-LEG-B390",
    "name": "أرجل ستانلس قابلة للتعديل للحاوية (Adjustable Stainless Bin Legs)",
    "specs": "طقم 4 أرجل ستانلس ثقيلة لحاوية B 390 S",
    "defaultStock": 1
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-PMP-WSH",
    "name": "مضخة الغسيل الرئيسية (Main Wash Circulation Pump)",
    "specs": "مضخة دفع عالية التدفق 380V / 60Hz",
    "defaultStock": 1
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-PMP-RNS",
    "name": "مضخة الشطف النهائي (Final Rinse Booster Pump)",
    "specs": "مضخة ضغط مياه الشطف الساخن 380V",
    "defaultStock": 1
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-HTR-BLR",
    "name": "هيتر البويلر / سخان مياه الشطف (Rinse Boiler Heating Element)",
    "specs": "هيتر ستانلس إنكولوي 380V لتسخين البويلر (3.3L)",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-HTR-TNK",
    "name": "هيتر حوض الغسيل الرئيسي (Wash Tank Heating Element)",
    "specs": "هيتر غاطس للحفاظ على حرارة حوض الغسيل",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-MTR-CNV",
    "name": "موتور وجيربوكس جر وسحب الراكات (Rack Conveyor Drive Gearmotor)",
    "specs": "موتور مخفض السرعة لتحريك السير الناقل للراكات",
    "defaultStock": 1
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-CNV-PWL",
    "name": "طقم خطافات / دافعات السير الناقل (Conveyor Pawl & Slide Bar Kit)",
    "specs": "خطافات سحب الراكات داخل نفق الغسيل",
    "defaultStock": 4
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-PCB-KM2",
    "name": "شاشة وكارت التحكم الإلكتروني الرئيسي (MIKE / UPster Control PCB)",
    "specs": "لوحة تحكم رقمية زرقاء بالواجهة الأمامية",
    "defaultStock": 1
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-SNS-TMP",
    "name": "حساسات حرارة البويلر والحوض (Boiler & Tank PT100 Sensors)",
    "specs": "حساسات قياس حرارة مياه الغسيل والشطف",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-THM-LMT",
    "name": "ثرموستات أمان حراري للبويلر (Boiler Safety Limit Thermostat)",
    "specs": "فصل حماية عند جفاف أو ارتفاع حرارة البويلر",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-SNS-LVL",
    "name": "حساس مستوى المياه / بريشر سويتش (Water Level Sensor / Air Trap)",
    "specs": "التحكم في منسوب المياه داخل البويلر والحوض",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-VLV-WTR",
    "name": "صمام دخول المياه الكهربائي (Water Inlet Solenoid Valve)",
    "specs": "صمام تغذية المياه 220V مع مصفاة ومخفض ضغط",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-CNT-380",
    "name": "كونتاكتورات القدرة الرئيسية (Main Heating & Pump Contactors)",
    "specs": "طقم كونتاكتورات 3 فاز لتوزيع حمل 61.8A",
    "defaultStock": 3
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-ARM-WSH",
    "name": "أذرع رش الغسيل العلوية والسفلية (Upper & Lower Wash Arms)",
    "specs": "أذرع غسيل ستانلس بالفوهات والمحامل",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-ARM-RNS",
    "name": "أذرع وفوهات الشطف النهائي (Final Rinse Arms & Nozzles)",
    "specs": "أذرع شطف دقيقة لضمان التعقيم والتلميع",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-CRT-BLU",
    "name": "طقم ستائر الفصل المطاطية للنفق (Tunnel Splash Curtains Set)",
    "specs": "ستائر زرقاء عازلة للحرارة والبخار على مداخل النفق",
    "defaultStock": 4
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-FLT-TNK",
    "name": "فلاتر ومصافي حوض الغسيل الستانلس (Wash Tank Strainer Sieves)",
    "specs": "طقم مصافي حجز بقايا الطعام لحماية المضخة",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-MSW-SAF",
    "name": "ميكروسويتش أمان أبواب الصيانة ونهاية السير (Door & End Switches)",
    "specs": "إيقاف التشغيل عند فتح الباب أو وصول الراك للنهاية",
    "defaultStock": 3
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-GSK-DR1",
    "name": "جوان كاوتش باب الصيانة الأمامي (Inspection Door Gasket)",
    "specs": "مانع تسرب المياه والبخار حول باب الغسالة",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-SEL-PMP",
    "name": "مانع تسرب ميكانيكي للمضخة (Pump Mechanical Seal & O-Ring Kit)",
    "specs": "طقم أويل سيل وموانع تسرب لمضخة الغسيل",
    "defaultStock": 2
  },
  {
    "assetId": "DW-01",
    "partNumber": "MKO-EMG-KM2",
    "name": "زر إيقاف الطوارئ ومفاتيح الواجهة (Emergency Stop & Push Buttons)",
    "specs": "زر طوارئ أحمر + أزرار تشغيل وإيقاف النفق",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-PLT-300",
    "name": "بلاطة تسخين كهربائية مربعة (Square Cast Iron Hot Plate)",
    "specs": "بلاطة زهر 300×300 مم – 3.5/4.0 kW / 400V",
    "defaultStock": 4
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-HTR-OVT",
    "name": "هيتر فرن علوي للشواية (Oven Top / Grill Heating Element)",
    "specs": "هيتر أنبوبي ستانلس – 400V / 3.0 kW",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-HTR-OVB",
    "name": "هيتر فرن سفلي رئيسي (Oven Bottom Heating Element)",
    "specs": "هيتر أنبوبي سفلي – 400V / 3.0 kW",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-SWT-7PS",
    "name": "مفتاح تحكم درجات البلاطات 7 أوضاع (7-Position Rotary Switch)",
    "specs": "مفتاح سلكتور 6/7 سرعات لتنظيم حرارة العيون",
    "defaultStock": 4
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-SWT-OVN",
    "name": "مفتاح اختيار وضع تشغيل الفرن (Oven Function Selector Switch)",
    "specs": "تحديد التسخين العلوي / السفلي / المزدوج",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-THM-300",
    "name": "ثرموستات تحكم حرارة الفرن (Oven Capillary Thermostat)",
    "specs": "ثرموستات ميكانيكي 50°C – 300°C",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-THM-LMT",
    "name": "ثرموستات أمان حراري (High-Limit Safety Thermostat)",
    "specs": "فصل حماية عند تجاوز الحرارة القصوى",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-CNT-25A",
    "name": "كونتاكتور قدرة رئيسي للبلاطات والفرن (Power Contactor)",
    "specs": "كونتاكتور 3 فاز 25A / ملف 220V",
    "defaultStock": 3
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-IND-GRN",
    "name": "لمبة بيان تشغيل البلاطات والفرن (Indicator Pilot Lamp)",
    "specs": "لمبة إشارة خضراء/برتقالية 220V مقاومة للحرارة",
    "defaultStock": 4
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-KNB-809",
    "name": "طقم أكر ومقابض مفاتيح التحكم (Control Knob Set)",
    "specs": "طقم 6 أكر أمامية مدرجة مقاومة للحرارة",
    "defaultStock": 6
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-TRM-CRM",
    "name": "روزتة توصيل كهربائية خزفية (Ceramic Terminal Block)",
    "specs": "روزتة بورسلين تتحمل درجات الحرارة العالية",
    "defaultStock": 4
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-WIR-SIL",
    "name": "كابل توصيل داخلي معزول بالسيليكون (High-Temp Silicone Wire)",
    "specs": "أسلاك 4/6 مم معزولة بالألياف الزجاجية والسيليكون",
    "defaultStock": 1
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-GSK-809",
    "name": "جوان كاوتش باب الفرن العازل (Silicone Oven Door Gasket)",
    "specs": "مانع تسرب الحرارة حول إطار باب الفرن",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-HNG-809",
    "name": "طقم مفصلات وسوست باب الفرن (Oven Door Hinge & Spring Set)",
    "specs": "مفصلات ثقيلة بموازنة سوست لغلق الباب بإحكام",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-HND-809",
    "name": "مقبض باب الفرن الستانلس (Stainless Steel Oven Door Handle)",
    "specs": "مقبض أنبوبي مقوّس بعوازل حرارية",
    "defaultStock": 1
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-GRD-GN2",
    "name": "شبكة وأرفف صواني داخل الفرن (Chrome Plated Oven Wire Grid)",
    "specs": "رف شبكي مقاس GN 2/1 داخل غرفة الفرن",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-RCK-809",
    "name": "مجاري وحوامل أرفف الفرن الجانبية (Oven Side Rack Runners)",
    "specs": "مجاري ستانلس قابلة للفك والتنظيف",
    "defaultStock": 2
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-TRY-809",
    "name": "حوض تجميع الدهون والانسكابات (Drip Tray / Spillage Pan)",
    "specs": "صينية ستانلس سفلية تحت البلاطات الكهربائية",
    "defaultStock": 1
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-VNT-809",
    "name": "فتحة تهوية وتصريف أبخرة الفرن الخلفية (Rear Flue Vent Grille)",
    "specs": "شبكة تهوية خلفية علوية لتصريف حرارة الفرن",
    "defaultStock": 1
  },
  {
    "assetId": "CK-01",
    "partNumber": "OZT-LEG-809",
    "name": "أرجل ستانلس قابلة للتعديل (Adjustable Stainless Steel Legs)",
    "specs": "طقم 4 أرجل لتثبيت وضبط ارتفاع البوتاجاز",
    "defaultStock": 1
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-PLT-GRD",
    "name": "لوح / صاج شواء مسطح (Griddle Cooking Plate)",
    "specs": "صاج فولاذ/ستانلس سميك مقاوم للالتواء والحرارة",
    "defaultStock": 1
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-HTR-GRR",
    "name": "هيتر تسخين المنطقة اليمنى (Right Zone Heating Element)",
    "specs": "سخان تسخين المنطقة اليمنى (كهربائي/غاز حسب التجهيز)",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-HTR-GRL",
    "name": "هيتر تسخين المنطقة اليسرى (Left Zone Heating Element)",
    "specs": "سخان تسخين المنطقة اليسرى (كهربائي/غاز حسب التجهيز)",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-THM-GRR",
    "name": "ثرموستات تحكم حرارة المنطقة اليمنى (Right Thermostat)",
    "specs": "تنظيم درجة حرارة النصف الأيمن (50-300°C)",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-THM-GRL",
    "name": "ثرموستات تحكم حرارة المنطقة اليسرى (Left Thermostat)",
    "specs": "تنظيم درجة حرارة النصف الأيسر (50-300°C)",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-THM-LMT",
    "name": "ثرموستات أمان حراري (High-Limit Safety Thermostat)",
    "specs": "فصل أمان عند ارتفاع حرارة السطح عن الحد الآمن",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-CNT-GRD",
    "name": "كونتاكتور / ريليه قدرة رئيسي (Main Power Contactor)",
    "specs": "تشغيل وفصل دوائر التسخين الرئيسية",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-KNB-GRD",
    "name": "طقم أكر ومقابض مفاتيح الجريل (Griddle Control Knobs)",
    "specs": "مقبضين أماميين مدرجين مع حوامل التثبيت",
    "defaultStock": 4
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-IND-GRD",
    "name": "لمبات بيان التشغيل الأمامية (Pilot Indicator Lamps)",
    "specs": "لمبات إشارة لتوضيح حالة التشغيل والتسخين",
    "defaultStock": 4
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-TRY-GRS",
    "name": "درج / حوض تجميع الدهون والزيوت (Grease Collection Tray)",
    "specs": "صينية أمامية/سفلية قابلة للسحب لتجميع الدهون",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-DRN-GRS",
    "name": "سدادات ومجاري تصريف الزيوت (Grease Drain Chute & Plug)",
    "specs": "توجيه الزيوت المتبقية من سطح الجريل إلى الدرج",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-RIM-GRD",
    "name": "حواف حماية جانبية وخلفية للصاج (Splash Guard Rim)",
    "specs": "حواف مرتفعة للحد من تناثر الزيوت على الكاونتر",
    "defaultStock": 1
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-VNT-GRD",
    "name": "شبكات تهوية وتصريف حرارة خلفية (Rear Flue Vent Grilles)",
    "specs": "طقم شبكتين خلفيتين لتصريف الحرارة والأبخرة",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-TRM-GRD",
    "name": "روزتة توصيل كهربائية مقاومة للحرارة (Terminal Block)",
    "specs": "توصيل آمن للكابلات الداخلية تحت الجهد والحرارة",
    "defaultStock": 3
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-WIR-GRD",
    "name": "أسلاك توصيل داخلية حرارية (High-Temp Internal Wiring)",
    "specs": "كابلات معزولة حرارياً لدوائر التحكم والقدرة",
    "defaultStock": 1
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-DR-LFT",
    "name": "باب خزينة سفلية أيسر (Left Lower Cabinet Door)",
    "specs": "باب ستانلس أمامي للخزينة اليسرى",
    "defaultStock": 1
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-DR-RGT",
    "name": "باب خزينة سفلية أيمن (Right Lower Cabinet Door)",
    "specs": "باب ستانلس أمامي للخزينة اليمنى",
    "defaultStock": 1
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-HND-LOW",
    "name": "مقابض ستانلس للأبواب السفلية (Lower Door Pull Handles)",
    "specs": "طقم مقابض مقوّسة للأبواب السفلية",
    "defaultStock": 2
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-HNG-LOW",
    "name": "مفصلات وقفل أبواب الخزينة (Cabinet Hinges & Latches)",
    "specs": "مفصلات وآليات إغلاق للأبواب السفلية",
    "defaultStock": 4
  },
  {
    "assetId": "CK-02",
    "partNumber": "OZT-LEG-GRD",
    "name": "أرجل ستانلس قابلة للتعديل (Adjustable Stainless Legs)",
    "specs": "طقم 4 أرجل لضبط مستوى واتزان الجريل",
    "defaultStock": 1
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-HTR-150",
    "name": "طقم هيترات تسخين الجاكيت (Indirect Heating Elements)",
    "specs": "سخانات أنبوبية ستانلس 380/400V – قدرة إجمالية 18 kW",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-THM-150",
    "name": "ثرموستات تحكم حرارة الطبخ (Cooking Temperature Thermostat)",
    "specs": "تحكم حراري رئيسي لدرجة حرارة الغليان والطهي",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-THM-S15",
    "name": "ثرموستات أمان حراري / ضغط الجاكيت (Safety Limit Thermostat)",
    "specs": "فصل تلقائي عند ارتفاع حرارة أو ضغط الجاكيت",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-GAG-150",
    "name": "عداد ضغط الجاكيت المائي/البخاري (Jacket Pressure Gauge)",
    "specs": "مقياس ضغط علوي لمراقبة ضغط غلاف التسخين",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-VLV-RLF",
    "name": "صمام أمان تفريغ الضغط (Jacket Pressure Relief Valve)",
    "specs": "تفريغ الضغط الزائد عن الحد الآمن بالجاكيت",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-SNS-LVL",
    "name": "حساس / مؤشر مستوى المياه بالجاكيت (Jacket Water Level Sensor)",
    "specs": "مراقبة منسوب المياه داخل غلاف التسخين غير المباشر",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-CNT-40A",
    "name": "كونتاكتور قدرة رئيسي (Main Heating Power Contactor)",
    "specs": "كونتاكتور 3 فاز لتوزيع حمل التسخين 18 kW",
    "defaultStock": 3
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-SWT-TLT",
    "name": "مفتاح / نظام إمالة الحلة (Tilting Drive / Tilt Control Switch)",
    "specs": "تشغيل وتوجيه إمالة الحلة لتفريغ المحتويات",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-EMG-150",
    "name": "زر إيقاف الطوارئ ولمبات البيان (Emergency Stop & Pilot Lamps)",
    "specs": "زر طوارئ أحمر + لمبات بيان خضراء بالواجهة اليسرى",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-KNB-150",
    "name": "طقم أكر ومقابض التحكم اليمنى (Right Panel Control Knobs)",
    "specs": "أكر تحكم مدرجة مع حوامل التثبيت بالعمود الأيمن",
    "defaultStock": 4
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-VLV-POR",
    "name": "محبس تفريغ / صب أمامي رئيسي (Front Pouring / Drain Valve)",
    "specs": "صمام تفريغ أمامي سفلي كبير لتصريف السوائل",
    "defaultStock": 1
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-TAP-FIL",
    "name": "صنبور تعبئة المياه العلوي (Water Filling Tap / Swivel Spout)",
    "specs": "صنبور نحاسي/ستانلس لتغذية الحلة بالمياه",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-GSK-150",
    "name": "جوان كاوتش غطاء الحلة الحراري (Lid Perimeter Silicone Gasket)",
    "specs": "إطار سيليكون أحمر مقاوم للحرارة والبخار حول الغطاء",
    "defaultStock": 2
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-HNG-150",
    "name": "ذراع ومفصلات غطاء الحلة الثقيل (Heavy Lid Hinge & Lift Arm)",
    "specs": "ذراع موازنة ومفصلات لرفع وفتح غطاء 150 لتر",
    "defaultStock": 1
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-FRM-TLT",
    "name": "مقبض / إطار إمالة الحلة الأمامي (Front Tilting Bail Frame)",
    "specs": "ذراع الإمالة الأمامي لتفريغ الحلة بأمان",
    "defaultStock": 1
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-LIP-150",
    "name": "مجرى / حوض توجيه الصب الأمامي (Front Pouring Lip / Chute)",
    "specs": "توجيه السوائل والأطعمة أثناء الإمالة دون انسكاب",
    "defaultStock": 1
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-TRM-150",
    "name": "روزتة توصيل كهربائية حرارية (High-Temp Terminal Block)",
    "specs": "روزتة توصيل تتحمل التيار والحرارة العالية",
    "defaultStock": 3
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-WIR-150",
    "name": "كابلات توصيل داخلية معزولة حرارياً (Silicone Wiring Harness)",
    "specs": "أسلاك مقاومة للحرارة داخل الأعمدة الجانبية",
    "defaultStock": 1
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-WHL-150",
    "name": "عجل صناعي ثقيل للأعمدة الجانبية (Side Column Caster Wheels)",
    "specs": "عجل سفلي لتسهيل الحركة والتركيب والصيانة",
    "defaultStock": 4
  },
  {
    "assetId": "CK-03",
    "partNumber": "OZT-GRT-DRN",
    "name": "مصفاة / شبكة تصريف أرضية الحلة (Floor Drain Strainer Grate)",
    "specs": "شبكة صرف أرضية أسفل الحلة لتصريف مياه الغسيل",
    "defaultStock": 1
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-MTR-SPR",
    "name": "موتور التشغيل الرئيسي للحلزون (Main Spiral Drive Motor)",
    "specs": "موتور 3 فاز 380V / 60Hz لتشغيل الحلزون والحوض",
    "defaultStock": 1
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-BLT-DRV",
    "name": "سيور نقل الحركة الرئيسية (Main Drive V-Belts Set)",
    "specs": "طقم سيور عالية التحمل لنقل عزم الدوران",
    "defaultStock": 3
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-PUL-S60",
    "name": "طارات وبكرات نقل الحركة (Drive Pulleys & Tensioner)",
    "specs": "بكرات توجيه وشد السيور داخل جسم العجانة",
    "defaultStock": 2
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-BRG-SPR",
    "name": "رولمان بلي / محامل عمود الحلزون (Spiral Shaft Bearings)",
    "specs": "محامل كروية/أسطوانية ثقيلة للعمود الرئيسي",
    "defaultStock": 3
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-BRG-BWL",
    "name": "رولمان بلي / محامل دوران الحوض (Bowl Rotation Bearings)",
    "specs": "محامل قاعدة ودارة حوض العجين 60 لتر",
    "defaultStock": 2
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-HK-ST60",
    "name": "سلاح / خطاف العجن الحلزوني (Spiral Dough Hook)",
    "specs": "حلزون ستانلس ستيل للعجن المتجانس",
    "defaultStock": 1
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-BRK-ST60",
    "name": "عمود / قاطع العجين المركزي (Central Dough Breaker Bar)",
    "specs": "عمود ستانلس رأسي لتقطيع وتوزيع العجين",
    "defaultStock": 1
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-BWL-ST60",
    "name": "حوض العجين الستانلس ستيل (Stainless Steel Mixing Bowl)",
    "specs": "حوض ستانلس بسعة مناسبة لموديل STAR 60",
    "defaultStock": 1
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-GRD-S60",
    "name": "شبك الحماية العلوي للحوض (Safety Bowl Guard Grille)",
    "specs": "شبكة حماية سلكية علوية حول حوض العجين",
    "defaultStock": 1
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-MSW-GRD",
    "name": "ميكروسويتش أمان شبك الحماية (Guard Safety Microswitch)",
    "specs": "إيقاف التشغيل فوراً عند فتح أو رفع الشبك",
    "defaultStock": 2
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-TMR-S60",
    "name": "تايمر / مؤقت زمن العجن الميكانيكي (Mechanical Baking Timer)",
    "specs": "مؤقت زمني مزدوج بالواجهة الأمامية للعجانة",
    "defaultStock": 2
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-EMG-S60",
    "name": "زر إيقاف الطوارئ الأحمر (Emergency Stop Mushroom Button)",
    "specs": "زر طوارئ علوي بارز باللوحة الحمراء",
    "defaultStock": 2
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-BTN-S60",
    "name": "مفاتيح التشغيل والإيقاف (Start / Stop Push Buttons)",
    "specs": "طقم أزرار START وSTOP بالواجهة الأمامية",
    "defaultStock": 3
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-LMP-S60",
    "name": "لمبة بيان الحالة / التشغيل (Pilot Indicator Lamp)",
    "specs": "لمبة إشارة بالواجهة الأمامية للعجانة",
    "defaultStock": 3
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-SWT-SPD",
    "name": "مفتاح اختيار السرعات (Speed Selector Switch)",
    "specs": "مفتاح تحكم بالسرعات (بطيئة / سريعة حسب التجهيز)",
    "defaultStock": 2
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-CNT-3PH",
    "name": "كونتاكتورات القدرة الرئيسية (Main Power Contactors)",
    "specs": "كونتاكتورات 3 فاز 380V لتشغيل المواتير",
    "defaultStock": 2
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-OVL-S60",
    "name": "أوفرلود / قاطع حماية حراري للموتور (Motor Overload Relay)",
    "specs": "حماية الموتور من زيادة التيار أو ارتفاع الحرارة",
    "defaultStock": 2
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-SEL-SPR",
    "name": "مانع تسرب / أويل سيل عمود الحلزون (Spiral Shaft Oil Seal)",
    "specs": "منع تسرب الشحوم أو السوائل نحو منطقة العجن",
    "defaultStock": 3
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-COV-TOP",
    "name": "غطاء الرأس العلوي الفيبر/المعدن (Top Head Cover Shell)",
    "specs": "غطاء علوي أبيض لحماية الأجزاء الداخلية",
    "defaultStock": 1
  },
  {
    "assetId": "MX-02",
    "partNumber": "IPG-CRD-380",
    "name": "كابل تغذية كهربائي 3 فاز (3-Phase Power Supply Cord)",
    "specs": "كابل تغذية صناعي 380V مع فيشة ملائمة",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-MTR-M36",
    "name": "موتور التشغيل الرئيسي (Main Divider Drive Motor)",
    "specs": "موتور 3 فاز 400V / 60Hz – قدرة 0.75 kW / 2A",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-BLD-M36",
    "name": "رؤوس وسكاكين التقطيع والتقسيم (Dividing Blades / Knives Set)",
    "specs": "طقم سكاكين تقطيع العجين المقاومة للصدأ والالتصاق",
    "defaultStock": 2
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-PLN-M36",
    "name": "مكبس / لوح ضغط العجين (Dough Pressing Platen / Head)",
    "specs": "كبس وتشكيل كتلة العجين داخل غرفة التقسيم",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-BSH-M36",
    "name": "طقم جلب وبوشات الانزلاق (Sliding Bushings & Guides)",
    "specs": "جلب توجيه عالية المقاومة للاحتكاك المستمر",
    "defaultStock": 4
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-BRG-M36",
    "name": "رولمان بلي / محامل آلية الحركة (Mechanical Drive Bearings)",
    "specs": "محامل كروية لتحمل أحمال الضغط والتقطيع",
    "defaultStock": 3
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-SPR-M36",
    "name": "سوست / نوابض إرجاع وموازنة (Return & Tension Springs)",
    "specs": "نوابض فولاذية لضمان عودة آلية الضغط والتقطيع",
    "defaultStock": 4
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-LVR-M36",
    "name": "ذراع التشغيل / الضغط الأمامي (Front Operating Lever)",
    "specs": "ذراع أسود أمامي لتشغيل آلية الضغط والتقسيم",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-HND-M36",
    "name": "مقبض فتح/قفل الغطاء العلوي (Upper Hood Latch Handle)",
    "specs": "مقبض تحكم أمامي بالغطاء العلوي الأبيض",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-HNG-M36",
    "name": "مفصلات الغطاء العلوي القلاب (Upper Hood Hinges & Pins)",
    "specs": "مفصلات تثبيت وموازنة الغطاء العلوي أثناء الصيانة",
    "defaultStock": 2
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-MSW-M36",
    "name": "ميكروسويتش أمان الغطاء العلوي (Hood Safety Microswitch)",
    "specs": "منع التشغيل عند فتح الغطاء العلوي لضمان الأمان",
    "defaultStock": 2
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-CNT-M36",
    "name": "كونتاكتور قدرة رئيسي (Main 3-Phase Contactor)",
    "specs": "كونتاكتور 3 فاز 400V لتغذية الموتور",
    "defaultStock": 2
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-OVL-M36",
    "name": "أوفرلود / حماية حرارية للموتور (Motor Thermal Overload)",
    "specs": "حماية الموتور من ارتفاع التيار (معاير لحدود ~2A)",
    "defaultStock": 2
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-SWT-M36",
    "name": "مفتاح / قاطع فصل رئيسي (Main Power / Safety Switch)",
    "specs": "مفتاح تشغيل وفصل التيار الكهربائي الرئيسي",
    "defaultStock": 2
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-LMP-M36",
    "name": "لمبة بيان الحالة / التشغيل (Pilot Indicator Lamp)",
    "specs": "بيان حالة جاهزية أو تشغيل المعدة",
    "defaultStock": 2
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-SEL-M36",
    "name": "مانع تسرب / أويل سيل (Shaft Oil Seal)",
    "specs": "منع تسرب الزيوت أو الشحوم نحو غرفة العجين",
    "defaultStock": 3
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-WIR-M36",
    "name": "أسلاك توصيل كهربائية داخلية (Internal Wiring Harness)",
    "specs": "كابلات تحكم وقدرة داخل الهيكل المعدني",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-CRD-400",
    "name": "كابل تغذية كهربائي 3 فاز (3-Phase Power Cable)",
    "specs": "كابل تغذية 400V مع فيشة صناعية ثلاثية/خماسية",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-COV-UPP",
    "name": "غطاء الهيكل العلوي الأبيض (Upper Body Cover Hood)",
    "specs": "غطاء خارجي مطلي لحماية مجموعة التقطيع",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-PNL-LOW",
    "name": "باب / لوحة الخدمة السفلية (Lower Cabinet Access Panel)",
    "specs": "غطاء سفلي أمامي للوصول إلى الأجزاء الميكانيكية",
    "defaultStock": 1
  },
  {
    "assetId": "MX-03",
    "partNumber": "VIT-FT-M36",
    "name": "أرجل / قواعد تثبيت سفلية (Base Support Feet)",
    "specs": "طقم 4 أرجل لتثبيت المعدة ومنع انزلاقها على الأرضية",
    "defaultStock": 1
  }
];

/**
 * Helper: Find an equipment template by ID (e.g. "MX-01")
 */
export function getEquipmentById(assetId) {
  return EQUIPMENT_CATALOG.find(eq => eq.id === assetId) || null;
}

/**
 * Helper: Get all spare parts linked to a specific equipment ID
 */
export function getSparePartsByAssetId(assetId) {
  return SPARE_PARTS_CATALOG.filter(part => part.assetId === assetId);
}

/**
 * Helper: Filter equipment by department
 */
export function getEquipmentByDepartment(department) {
  return EQUIPMENT_CATALOG.filter(eq => eq.department === department);
}
