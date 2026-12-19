/* Alwateen CMMS v2 - Standard 21-Machine Commercial Catalog */
const STANDARD_21_MACHINES_CATALOG = [
  { code: 'EQ-01', name: 'فرن كومبي ستيمر 10 صواني', model: 'RATIONAL SCC', dept: 'المطبخ الرئيسي', power: '380V / 3Ph / 18.6kW', parts: [{ name: 'هيتر فرن 9kW', partNumber: 'OV-HT9', specs: '380V ستانلس', stock: 2 }, { name: 'مروحة توزيع حرارة', partNumber: 'OV-FN1', specs: '220V', stock: 1 }] },
  { code: 'EQ-02', name: 'غسالة أطباق تجارية هوبرت', model: 'HOBART AMX', dept: 'قسم الاستيوارد', power: '380V / 3Ph / 14.5kW', parts: [{ name: 'هيتر بويلر 9kW', partNumber: 'DW-HB9', specs: '380V', stock: 2 }, { name: 'مضخة غسيل 1.5HP', partNumber: 'DW-PM15', specs: '380V', stock: 1 }] },
  { code: 'EQ-03', name: 'قلاية بطاطس مزدوجة كهربائية', model: 'OZTI OSOEF 8090', dept: 'المطبخ الساخن', power: '380V / 3Ph / 16kW', parts: [{ name: 'هيتر قلاية غاطس 8kW', partNumber: 'FR-HT8', specs: '380V', stock: 2 }, { name: 'ثرموستات قلاية 200°C', partNumber: 'FR-TH200', specs: '3-Phase', stock: 2 }] },
  { code: 'EQ-04', name: 'جريل مسطح كهربائي (Fry-Top)', model: 'OZTI FRY-TOP', dept: 'المطبخ الساخن', power: '380V / 3Ph / 9kW', parts: [{ name: 'هيتر جريل مسطح', partNumber: 'GR-HT3', specs: '3kW 220V', stock: 3 }, { name: 'ثرموستات جريل 300°C', partNumber: 'GR-TH300', specs: 'EGO', stock: 2 }] },
  { code: 'EQ-05', name: 'حلة طبخ قلابه كهربائية', model: 'OZTI OKTEID 150', dept: 'المطبخ الرئيسي', power: '380V / 3Ph / 15kW', parts: [{ name: 'هيتر حلة قلابه', partNumber: 'TP-HT5', specs: '380V', stock: 2 }, { name: 'مفتاح أمان إمالة', partNumber: 'TP-SW1', specs: 'IP65', stock: 2 }] },
  { code: 'EQ-06', name: 'مربع أرز ستانلس ستيل', model: 'RW-PRO 2026', dept: 'قسم الأرز', power: '380V / 3Ph / 9kW', parts: [{ name: 'هيتر سفلي 4500W', partNumber: 'RW-HT45', specs: '380V', stock: 3 }, { name: 'كونتاكتور 32 أمبير', partNumber: 'RW-CN32', specs: '220V Coil', stock: 3 }] },
  { code: 'EQ-07', name: 'فرن بيتزا كهربائي دورين', model: 'IP GROUP STAR 60', dept: 'المخبز والبيتزا', power: '380V / 3Ph / 12kW', parts: [{ name: 'هيتر بيتزا 2000W', partNumber: 'PZ-HT2', specs: '220V', stock: 4 }, { name: 'ثرموستات 450°C', partNumber: 'PZ-TH450', specs: 'EGO', stock: 2 }] },
  { code: 'EQ-08', name: 'فرادة / مقطعة عجين', model: 'VITELLA SPA M 36', dept: 'المخبز والحلواني', power: '380V / 3Ph / 1.5kW', parts: [{ name: 'مفتاح تشغيل/إيقاف', partNumber: 'VT-SW1', specs: '3Ph', stock: 2 }, { name: 'سير حركة داخلي', partNumber: 'VT-BLT1', specs: 'مطاط مقوى', stock: 2 }] },
  { code: 'EQ-09', name: 'ميكروويف تجاري ثقيل', model: 'MENUMASTER 2100W', dept: 'البوفيه / التسخين', power: '220V / 1Ph / 3.2kW', parts: [{ name: 'مجنترون أصلي', partNumber: 'MM-MAG1', specs: 'High Power', stock: 2 }, { name: 'فيوز حراري عالي الجهد', partNumber: 'MM-FUS1', specs: '15A', stock: 4 }] },
  { code: 'EQ-10', name: 'عجانة مخبز صناعية 60 لتر', model: 'SINMAG SM-60', dept: 'المخبز والحلواني', power: '380V / 3Ph / 3kW', parts: [{ name: 'سيور نقل حركة', partNumber: 'MX-BLT60', specs: 'V-Belt', stock: 3 }, { name: 'كونتاكتور موتور', partNumber: 'MX-CN25', specs: '25A', stock: 2 }] },
  { code: 'EQ-11', name: 'ثلاجة تبريد 4 أبواب ستانلس', model: 'WILLIAMS-4D', dept: 'المطبخ البارد', power: '220V / 1Ph / 0.8kW', parts: [{ name: 'مروحة مبخر', partNumber: 'CH-FN22', specs: '220V', stock: 2 }, { name: 'ديجيتال كنترولر ديكسيل', partNumber: 'CH-DX1', specs: 'XR06CX', stock: 2 }] },
  { code: 'EQ-12', name: 'فريزر تجميد أرضي (Walk-in)', model: 'BITZER-4EC', dept: 'مستودع المجمدات', power: '380V / 3Ph / 5.5HP', parts: [{ name: 'مروحة مكثف 400mm', partNumber: 'FZ-FN400', specs: '220V IP54', stock: 2 }, { name: 'هيتر إذابة ثلج', partNumber: 'FZ-DFH1', specs: '220V', stock: 2 }] },
  { code: 'EQ-13', name: 'غلاية مياه ساخنة مركزية', model: 'BUNN-PRO', dept: 'البوفيه والضيافة', power: '220V / 1Ph / 4.5kW', parts: [{ name: 'هيتر غلاية 3kW', partNumber: 'BL-HT3', specs: '220V', stock: 2 }, { name: 'صمام دخول مياه', partNumber: 'BL-VLV1', specs: '220V', stock: 2 }] },
  { code: 'EQ-14', name: 'ماكينة قهوة إسبريسو تجارية', model: 'LA CIMBALI M27', dept: 'الكوفي شوب', power: '220V / 1Ph / 3.8kW', parts: [{ name: 'جوان رأس قهوة', partNumber: 'CF-GSK1', specs: 'سيليكون', stock: 5 }, { name: 'سولينويد فالف', partNumber: 'CF-SOL1', specs: '220V', stock: 2 }] },
  { code: 'EQ-15', name: 'بوتاجاز كهربائي 4 عيون', model: 'OZTI 4-PLATE', dept: 'المطبخ الساخن', power: '380V / 3Ph / 12kW', parts: [{ name: 'بلاطة تسخين مربعة 3kW', partNumber: 'ST-PL3', specs: '30x30cm', stock: 3 }, { name: 'مفتاح 7 سرعات', partNumber: 'ST-SW7', specs: 'EGO', stock: 3 }] },
  { code: 'EQ-16', name: 'سخان بوفيه (Bain Marie)', model: 'BM-PRO 4', dept: 'البوفيه الساخن', power: '220V / 1Ph / 2.4kW', parts: [{ name: 'هيتر باني ماريه', partNumber: 'BM-HT2', specs: '220V', stock: 2 }, { name: 'ثرموستات 90°C', partNumber: 'BM-TH90', specs: 'EGO', stock: 2 }] },
  { code: 'EQ-17', name: 'غسالة ملابس صناعية 50 كجم', model: 'PRIMUS-50', dept: 'المغسلة المركزية', power: '380V / 3Ph / 18kW', parts: [{ name: 'صمام صرف مياه', partNumber: 'WM-DRV1', specs: '220V', stock: 2 }, { name: 'رمان بلي طنبورة', partNumber: 'WM-BRG50', specs: 'Heavy Duty', stock: 2 }] },
  { code: 'EQ-18', name: 'مجفف ملابس بخاري/كهربائي', model: 'PRIMUS-DX', dept: 'المغسلة المركزية', power: '380V / 3Ph / 24kW', parts: [{ name: 'هيتر مجفف', partNumber: 'DR-HT6', specs: '380V', stock: 2 }, { name: 'حساس حرارة أمان', partNumber: 'DR-THS1', specs: 'High Limit', stock: 2 }] },
  { code: 'EQ-19', name: 'مكبس كوي بخاري صناعي', model: 'PRESS-PRO', dept: 'المغسلة المركزية', power: '380V / 3Ph / 6kW', parts: [{ name: 'صمام بخار', partNumber: 'PR-STM1', specs: '220V', stock: 2 }, { name: 'لباد كوي حراري', partNumber: 'PR-PAD1', specs: 'قياسي', stock: 2 }] },
  { code: 'EQ-20', name: 'شفاط وهود مطبخ مركزي', model: 'EXH-5HP', dept: 'المطبخ الرئيسي', power: '380V / 3Ph / 3.7kW', parts: [{ name: 'سير مروحة شفط', partNumber: 'EX-BLT1', specs: 'B-Type', stock: 3 }, { name: 'كونتاكتور تشغيل', partNumber: 'EX-CN18', specs: '18A', stock: 2 }] },
  { code: 'EQ-21', name: 'لوحة تحكم كهربائية رئيسية للمطبخ', model: 'MDP-KITCHEN', dept: 'غرفة الكهرباء', power: '380V / 3Ph', parts: [{ name: 'قاطع رئيسي MCCB 100A', partNumber: 'EL-MC100', specs: '3-Pole', stock: 1 }, { name: 'ريليه حماية فازة', partNumber: 'EL-PHR1', specs: '380V', stock: 2 }] }
];

function inferAssetCategory(asset) {
  if (asset && asset.category) return asset.category;
  const text = `${asset?.name || ''} ${asset?.dept || ''} ${asset?.code || ''}`.toLowerCase();
  if (/تكييف|مكيف|تشيلر|hvac|\bac\b|split|duct/.test(text)) return 'التكييفات';
  if (/مضخ|طلمب|pump|booster/.test(text)) return 'المضخات';
  if (/مغسل|ملابس|مجفف|مكبس|كوي|laundry|wm-|dr-/.test(text)) return 'المغاسل';
  if (/كهرباء|لوحة|قاطع|موتور|mdp|mccb/.test(text)) return 'الكهرباء واللوحات';
  return 'معدات المطبخ';
}

function createStandard21AssetsForHotel(hotelId) {
  const baseTs = Date.now();
  return STANDARD_21_MACHINES_CATALOG.map((tpl, idx) => ({
    id: `AST-${hotelId}-${idx + 1}-${baseTs.toString().slice(-4)}`,
    hotelId,
    category: inferAssetCategory(tpl),
    name: tpl.name,
    code: tpl.code,
    model: tpl.model,
    dept: tpl.dept,
    serial: `SN-${new Date().getFullYear()}-${String(idx + 1).padStart(3, '0')}`,
    power: tpl.power,
    status: 'operational',
    image: '',
    parts: tpl.parts.map((p, pIdx) => ({
      id: `PRT-${hotelId}-${idx + 1}-${pIdx + 1}-${baseTs.toString().slice(-3)}`,
      name: p.name,
      partNumber: p.partNumber,
      specs: p.specs,
      stock: p.stock,
      image: ''
    })),
    requests: [],
    logs: []
  }));
}
