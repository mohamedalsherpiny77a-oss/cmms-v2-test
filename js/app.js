function togglePasswordVisibility(inputId, btnEl) {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    const isPass = inp.type === 'password';
    inp.type = isPass ? 'text' : 'password';
    if (btnEl) btnEl.textContent = isPass ? '🙈' : '👁';
  }

  const STORAGE_KEY = 'MULTI_HOTEL_CMMS_V7_STATE';
  const LEGACY_STORAGE_KEYS = ['MULTI_HOTEL_CMMS_V6_STATE', 'MULTI_HOTEL_CMMS_V5_STATE'];
  const SESSION_STORAGE_KEY = 'MULTI_HOTEL_CMMS_PERSISTENT_SESSION_V1';
  const NOTIFIED_REQS_KEY = 'MULTI_HOTEL_CMMS_NOTIFIED_REQS_V1';
  const FIRESTORE_DOC_PATH = ['cmms_sync', 'main_state'];
  const LANG_STORAGE_KEY = 'MULTI_HOTEL_CMMS_LANG';
  const MAX_IMAGE_BYTES = 150 * 1024; // 150 KB ceiling

  /* ================= SECURITY: HTML & URL SANITIZATION ================= */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeImageUrl(url) {
    const val = String(url || '').trim();
    if (!val) return '';
    if (/^data:image\/(png|jpeg|jpg|gif|webp);base64,[a-zA-Z0-9+/=]+$/i.test(val)) {
      return val;
    }
    try {
      const parsed = new URL(val, window.location.origin);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.href;
      }
    } catch (e) {}
    return '';
  }

  function setBadgeElementStatus(el, status) {
    if (!el) return;
    if (status === 'operational') {
      el.className = 'badge badge-operational';
      el.textContent = t('statusOp');
    } else if (status === 'maintenance') {
      el.className = 'badge badge-maintenance';
      el.textContent = t('statusMaint');
    } else {
      el.className = 'badge badge-broken';
      el.textContent = t('statusBroken');
    }
  }


  /* ================= PASSWORD HASHING (SHA-256) ================= */
  async function hashSecretAsync(raw) {
    const str = String(raw || '');
    if (!str) return '';
    try {
      if (window.crypto && window.crypto.subtle) {
        const enc = new TextEncoder().encode('CMMS_SALT_2026::' + str);
        const buf = await window.crypto.subtle.digest('SHA-256', enc);
        return 'sha256:' + Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) {}
    return hashSecretSyncFallback(str);
  }

  function hashSecretSyncFallback(raw) {
    const str = String(raw || '');
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv1a:' + (h >>> 0).toString(16);
  }

  async function verifySecretMatch(inputVal, storedVal) {
    const candidate = String(inputVal || '').trim();
    const target = String(storedVal || '').trim();
    if (!candidate || !target) return false;
    if (target.startsWith('sha256:')) {
      const hashed = await hashSecretAsync(candidate);
      return hashed === target;
    }
    if (target.startsWith('fnv1a:')) {
      return hashSecretSyncFallback(candidate) === target;
    }
    return candidate === target;
  }

  async function normalizeSecretsInState(st) {
    if (!st) return st;
    if (st.adminAuth) {
      if (st.adminAuth.password && !st.adminAuth.password.startsWith('sha256:')) {
        st.adminAuth.passwordHash = await hashSecretAsync(st.adminAuth.password);
      } else if (!st.adminAuth.passwordHash) {
        st.adminAuth.passwordHash = await hashSecretAsync('Esraa. 990');
      }
      delete st.adminAuth.password;
    }
    if (Array.isArray(st.hotels)) {
      for (const h of st.hotels) {
        if (!h.hotelCode) h.hotelCode = h.id;
        if (h.techPin && !h.techPin.startsWith('sha256:')) {
          h.techPin = await hashSecretAsync(h.techPin);
        } else if (!h.techPin && h.techPinPlain) {
          h.techPin = await hashSecretAsync(h.techPinPlain);
        } else if (!h.techPin) {
          h.techPin = await hashSecretAsync('1111');
        }
        if (h.respPin && !h.respPin.startsWith('sha256:')) {
          h.respPin = await hashSecretAsync(h.respPin);
        } else if (!h.respPin && h.respPinPlain) {
          h.respPin = await hashSecretAsync(h.respPinPlain);
        } else if (!h.respPin) {
          h.respPin = await hashSecretAsync('2222');
        }
        if (h.mgmtPin && !h.mgmtPin.startsWith('sha256:')) {
          h.mgmtPin = await hashSecretAsync(h.mgmtPin);
        } else if (!h.mgmtPin && h.mgmtPinPlain) {
          h.mgmtPin = await hashSecretAsync(h.mgmtPinPlain);
        } else if (!h.mgmtPin) {
          h.mgmtPin = await hashSecretAsync('5555');
        }
        delete h.techPinPlain;
        delete h.respPinPlain;
        delete h.mgmtPinPlain;
      }
    }
    return st;
  }

  /* ================= PERSISTENT SESSION & STANDALONE PWA DETECTION ================= */
  function isStandaloneAppMode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('app') === '1' || params.get('standalone') === '1') return true;
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    if (window.navigator && window.navigator.standalone === true) return true;
    return false;
  }

  function savePersistentSession(role, hotelId, assetId = '') {
    if (!role || role === 'welcome' || role === 'visitor') return;
    try {
      const sess = {
        role,
        hotelId: hotelId || '',
        assetId: assetId || '',
        authEpoch: Number((state && state.adminAuth && state.adminAuth.authEpoch) || 1),
        savedAt: Date.now()
      };
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sess));
    } catch (e) {}
  }

  function loadPersistentSession() {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.role || parsed.role === 'welcome' || parsed.role === 'visitor') return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function clearPersistentSession() {
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (e) {}
  }

  /* ================= UI TRANSLATIONS (AR / EN / UR) ================= */
  const I18N = {
    ar: {
      dir: 'rtl',
      langAttr: 'ar',
      installAppBtn: '📲 تثبيت التطبيق على الهاتف / الكمبيوتر',
      installShortBtn: '📲 تثبيت التطبيق',
      backToCodeLoginBtn: '⬅ العودة لتسجيل الدخول بكود الفندق',
      pwaModalTitle: '📲 تثبيت التطبيق مباشرة على جهازك (بدون متجر)',
      pwaModalIntro: 'يعمل النظام كتطبيق مستقل (PWA) على الشاشة الرئيسية لهاتفك أو جهاز الكمبيوتر مع دعم إشعارات الصيانة الفورية:',
      pwaAndroidTitle: '🤖 هواتف أندرويد وكمبيوتر (Chrome / Edge):',
      pwaAndroidSteps: '1. اضغط على قائمة المتصفح (⋮) بالأعلى.<br>2. اختر <strong>"تثبيت التطبيق" (Install App)</strong> أو <strong>"الإضافة إلى الشاشة الرئيسية"</strong>.',
      pwaIosTitle: '🍎 هواتف آيفون وآيباد (Safari):',
      pwaIosSteps: '1. افتح الرابط في متصفح <strong>Safari</strong>.<br>2. اضغط على زر المشاركة <strong>(Share ⬆️)</strong> بالأسفل.<br>3. اختر <strong>"إضافة إلى الصفحة الرئيسية" (Add to Home Screen)</strong>.',
      pwaEnableNotifBtn: '🔔 تفعيل إشعارات الهاتف والصوت الآن',
      pwaCloseBtn: 'حسناً',
      appCompanyOwner: 'مالك الموقع وشركة الصيانة',
      appLoginSub: 'نظام إدارة صيانة معدات المطابخ والمغاسل للفنادق',
      appRoleSelect: 'اختر الصلاحية للدخول:',
      appRoleTech: '🔧 الفني',
      appRoleResp: '👷‍♂️ المهندس',
      appRoleHotelAdmin: '🏨 إدارة الفندق',
      visitorQrRequiredError: 'دخول الزائر متاح فقط عبر مسح باركود معدة محددة (QR).',
      visitorQrLockedNotice: '📷 دخول الزائر متاح فقط عبر مسح باركود المعدة (QR) — لا يُسمح بتحديد المعدات أو الفنادق يدوياً للزائر.',
      appHotelCodeLabel: 'كود الفندق:',
      appPinLabel: 'الرقم السري للفندق (4 أرقام):',
      appRememberLabel: 'حفظ الجلسة تلقائياً',
      appNotifPermBtn: '🔔 تفعيل الإشعارات',
      appLoginBtn: 'تسجيل الدخول',
      appQrPortalBtn: '📷 مسح الباركود (QR) بالكاميرا',
      appLoginError: 'كود الفندق أو الرقم السري غير صحيح.',
      hotelNotFound: 'كود الفندق غير مسجل',
      welcomeCompany: 'مالك الموقع وشركة الصيانة',
      welcomeHotel: 'الفندق الحالي:',
      welcomeAsset: 'المعدة الممسوحة (QR):',
      codePrefix: 'الكود:',
      modelPrefix: 'الموديل:',
      deptPrefix: 'القسم:',
      noAssets: 'لا توجد معدات مسجلة',
      noAssetSelected: 'لا توجد معدة محددة',
      visitorTitle: '👤 دخول الزائر / موظف المطبخ (عبر باركود المعدة)',
      visitorSub: 'دخول فوري بدون رقم سري عبر باركود المعدة الممسوح فقط • عرض حالة المعدة وإرسال طلب صيانة فقط',
      staffHeading: '🔐 دخول الفني، المهندس، وإدارة الفندق',
      selectRole: 'اختر الصلاحية:',
      techBtn: '🔧 الفني',
      respBtn: '👷‍♂️ المهندس',
      mgmtBtn: '🏨 إدارة الفندق',
      pinLabel: 'الرقم السري للفندق (4 أرقام):',
      pinSubmit: 'دخول',
      pinError: 'الرقم السري غير صحيح لهذا الفندق.',
      roleVisitor: '👤 زائر / موظف مطبخ',
      roleTech: '🔧 فني الصيانة',
      roleResp: '👷‍♂️ مهندس الصيانة',
      roleHotelAdmin: '🏨 إدارة الفندق',
      roleAdmin: '👑 إدارة الشركة',
      hotelMgmtBtn: '⚙️ إعدادات الفندق وPIN',
      summaryReportBtn: '📊 تقرير الحالة العامة للفندق',
      logoutBtn: '🚪 خروج / تبديل الدور',
      bellTitle: '🔔 طلبات الصيانة وقطع الغيار',
      bellPending: 'المعلقة',
      bellAllHotels: 'جميع الفنادق',
      bellCurrentHotel: 'فندقك الحالي',
      bellEmpty: 'لا توجد طلبات صيانة أو قطع غيار معلقة حالياً ✅',
      partReqBadge: '📦 طلب قطعة غيار',
      maintReqBadge: '🚨 طلب صيانة',
      backToAdmin: '⬅ العودة للوحة إدارة الشركة',
      printReport: '🖨️ طباعة التقرير',
      qrLabelBtn: '📱 ملصق الباركود (QR)',
      mCode: 'كود المعدة:',
      mModel: 'الموديل:',
      mDept: 'القسم:',
      mSerial: 'الرقم التسلسلي (S/N):',
      mPower: 'القدرة/الكهرباء:',
      updateStatus: 'تحديث حالة المعدة:',
      statusOp: '● تعمل',
      statusMaint: '● تحت الصيانة / متابعة',
      statusBroken: '● لا تعمل / متوقفة',
      statusOpPlain: 'تعمل',
      statusMaintPlain: 'تحت الصيانة / متابعة',
      statusBrokenPlain: 'لا تعمل / متوقفة',
      tabParts: '🔩 قطع الغيار والمكونات',
      tabRequests: '📩 طلبات الصيانة والقطع',
      tabLogs: '🛠️ سجل الصيانة والتعليقات',
      approvedParts: 'قطع الغيار المعتمدة للمعدة',
      addPartBtn: '➕ إضافة قطعة غيار جديدة',
      noParts: 'لا توجد قطع غيار مسجلة لهذه المعدة حتى الآن.',
      stockLabel: 'المتوفر بالمخزن:',
      piecesUnit: 'قطعة',
      requestPartBtn: '📦 طلب صرف / توفير القطعة',
      maintReqHeading: '🚨 إرسال بلاغ عطل / طلب صيانة',
      reqSender: 'اسم المُبلّغ / القسم:',
      reqSenderPh: 'مثال: شيف أحمد - المطبخ الساخن',
      reqDesc: 'وصف العطل أو الملاحظة:',
      reqDescPh: 'اكتب تفاصيل المشكلة بوضوح...',
      submitMaintBtn: 'إرسال طلب الصيانة',
      customPartHeading: '📦 طلب قطعة غيار غير مدرجة',
      reqPartName: 'اسم القطعة ومواصفاتها:',
      reqPartNamePh: 'مثال: سخان بويلر 6 كيلو وات 380 فولت',
      reqPartNote: 'الكمية وملاحظات الفني:',
      reqPartNotePh: 'الكمية: 1 - عاجل',
      submitPartBtn: 'إرسال طلب قطعة الغيار',
      assetReqLogHeading: 'سجل الطلبات على هذه المعدة',
      noReqs: 'لا توجد طلبات مسجلة على هذه المعدة.',
      reqPending: '⏳ قيد الانتظار',
      reqDone: '✅ تم الاستلام / التنفيذ',
      reqBy: 'بواسطة:',
      acceptReqBtn: '✔️ قبول / تم التنفيذ',
      addLogHeading: '✍️ تسجيل عمل صيانة منجز',
      logTech: 'اسم الفني المنفذ:',
      logType: 'نوع الصيانة:',
      logDetails: 'تفاصيل الإصلاح وقطع الغيار المستخدمة:',
      saveLogBtn: 'حفظ في سجل الصيانة',
      logPartSelectLabel: 'اختر قطعة الغيار المصروفة:',
      logPartQtyLabel: 'الكمية المخصومة من المستودع:',
      addCommentHeading: '💬 إضافة ملاحظة أو تعليق متابعة',
      commentAuthorPh: 'الاسم',
      commentTextPh: 'اكتب ملاحظتك هنا...',
      addCommentBtn: 'إضافة',
      maintLogsHeading: '📋 سجل الصيانة الفني',
      noLogs: 'لا توجد سجلات صيانة سابقة.',
      commentsHeading: '💬 التعليقات والملاحظات',
      noComments: 'لا توجد تعليقات.',
      reportModalTitle: '📄 معاينة التقرير الرسمي (A4)',
      reportModalSub: 'جاهز للطباعة الورقية أو الحفظ كملف PDF من المتصفح',
      actualPrintBtn: '🖨️ طباعة فعلية / حفظ PDF',
      closeBtn: 'إغلاق',
      footerPrefix: 'جميع الحقوق محفوظة ل',
      footerLinkText: 'إدارة',
      toastStatusUpdated: 'تم تحديث حالة المعدة بنجاح',
      toastPartReqSent: 'تم إرسال طلب قطعة الغيار وتنبيه الإدارة والفني 🔔',
      toastMaintReqSent: 'تم إرسال طلب الصيانة بنجاح 🔔',
      toastNeedDesc: 'يرجى كتابة وصف العطل أولاً',
      toastNeedPartName: 'يرجى إدخال اسم قطعة الغيار المطلوبة',
      toastLogSaved: 'تم إضافة سجل الصيانة بنجاح',
      toastNeedLogDetails: 'يرجى كتابة تفاصيل الصيانة',
      toastCommentAdded: 'تم إضافة التعليق',
      toastReqCompleted: 'تم تحديث حالة الطلب إلى مكتمل ✅',
      rptEngDept: 'إدارة الصيانة الهندسية ومعدات المطابخ التجارية',
      rptMachineTitle: 'تقرير الحالة الفنية وآخر صيانة للمعدة',
      rptRefNo: 'رقم المرجع:',
      rptDate: 'تاريخ الإصدار:',
      rptMachineName: 'اسم المعدة',
      rptMachineCode: 'كود المعدة',
      rptModel: 'الموديل',
      rptSerial: 'الرقم التسلسلي',
      rptDept: 'القسم / الموقع',
      rptStatus: 'الحالة الفنية الحالية',
      rptSec1: '1. قطع الغيار المعتمدة للمعدة:',
      rptPartName: 'اسم القطعة',
      rptPartNo: 'رقم القطعة',
      rptSpecs: 'المواصفات',
      rptStock: 'الرصيد بالمخزن',
      rptNoParts: 'لا توجد قطع غيار مسجلة',
      rptSec2: '2. سجل الصيانة الفنية المنفذة:',
      rptDateCol: 'التاريخ',
      rptTypeCol: 'نوع الصيانة',
      rptTechCol: 'الفني المنفذ',
      rptDetailsCol: 'تفاصيل الأعمال المنفذة',
      rptNoLogs: 'لا توجد سجلات صيانة مسجلة',
      rptSignTech: 'توقيع فني / مشرف الصيانة: ............................',
      rptSignResp: 'اعتماد مسؤول الفندق: ............................',
      rptSumSub: 'تقرير ملخص الحالة العامة لمعدات الفندق',
      rptSumTitle: 'التقرير المختصر للحالة العامة لمعدات المطابخ والمغاسل',
      rptKpiTotal: 'إجمالي المعدات',
      rptKpiOp: 'تعمل بكفاءة',
      rptKpiMaint: 'تحت الصيانة / متابعة',
      rptKpiBroken: 'لا تعمل / متوقفة',
      rptKpiPending: 'الطلبات المعلقة',
      rptDetailTitle: 'بيان تفصيلي بمعدات الفندق وحالتها الفنية:',
      rptCodeCol: 'الكود',
      rptNameModelCol: 'اسم المعدة والموديل',
      rptLastLogCol: 'آخر صيانة مسجلة',
      rptNoLastLog: 'لا يوجد سجل بعد',
      qrCardBadge: '📌 المعدة المحددة عبر مسح الباركود (QR) فقط',
      qrCardClearBtn: 'إلغاء تحديد المعدة',
      qrCardMaintBtn: '🚨 إرسال طلب صيانة لهذه المعدة فقط',
      qrCamTitle: '📷 مسح باركود المعدة (QR) بالكاميرا',
      qrCamIntro: 'وجّه الكاميرا نحو ملصق الباركود المثبّت على المعدة لعرض بياناتها وإرسال طلب صيانة لها فقط.',
      qrCamStatusLoading: 'جاري تشغيل الكاميرا...',
      qrCamCaptureBtn: '📸 التقاط صورة للباركود',
      qrCamRestartBtn: '🔄 إعادة تشغيل الكاميرا',
      qrCamManualLabel: 'أو أدخل رابط / كود الباركود يدوياً:',
      qrCamManualPh: 'مثال: AST-1001 أو رابط QR',
      qrCamManualConfirm: 'تأكيد',
      qrMaintTitle: '🚨 إرسال طلب صيانة للمعدة الممسوحة',
      qrMaintSenderLabel: 'اسم المُبلّغ / القسم:',
      qrMaintDescLabel: 'وصف العطل أو الملاحظة:',
      qrMaintSubmitBtn: 'إرسال طلب الصيانة',
      sectionsTitlePrefix: '🗂️ أقسام المعدات — ',
      sectionsSubtitle: 'اضغط على أيقونة القسم لعرض المعدات التابعة له مباشرة',
      sectionsBackAdminBtn: '⬅ العودة للوحة إدارة الشركة',
      sectionsManageCatsBtn: '🗂️ إدارة الأقسام',
      sectionsRefreshBtn: '🔄 تحديث',
      sectionsBackAllBtn: '⬅ العودة لكل الأقسام',
      sectionsAddMachineBtn: '➕ إضافة معدة لهذا القسم',
      sectionsBackBtn: '🗂️ العودة للأقسام',
      quotesHeaderBtn: '📋 عروض الأسعار',
      openMarketBtn: '🛒 البحث عن قطع الغيار لدى الموردين وطلب عرض سعر',
      adminTabSuppliers: '🏭 الموردين وعروض الأسعار',
      reqAcceptedBadge: '✅ تم القبول — قيد التنفيذ',
      reqAcceptBtn: '👍 قبول',
      reqExecuteBtn: '✔️ تنفيذ',
      toastReqAccepted: 'تم قبول الطلب — يمكنك الآن الضغط على تنفيذ عند الانتهاء',
      toastExecuteLogFirst: 'سجّل عمل الصيانة المنجز أولاً ثم احفظ ليتم تحويل الطلب إلى تم التنفيذ',
      toastLogAndCompleted: 'تم حفظ عمل الصيانة وتحويل الطلب إلى (تم التنفيذ) ✅',
      sectionsCountUnit: 'معدة',
      sectionsIssuesPrefix: '⚠️ ',
      sectionsIssuesSuffix: ' تحت الصيانة / متوقفة',
      sectionsOpenMachineBtn: 'فتح المعدة',
      sectionsEmptyPrefix: 'لا توجد معدات مضافة في قسم "',
      sectionsEmptySuffix: '" حالياً.',
      allCategoriesLabel: 'كل الأقسام',
      rptNoHotelAssets: 'لا توجد معدات مسجلة في هذا الفندق'
    },
    en: {
      dir: 'ltr',
      langAttr: 'en',
      installAppBtn: '📲 Install App on Phone / PC',
      installShortBtn: '📲 Install App',
      backToCodeLoginBtn: '⬅ Back to Hotel Code Login',
      pwaModalTitle: '📲 Install App Directly on Your Device (No Store)',
      pwaModalIntro: 'Install this system as a standalone app (PWA) on your phone home screen or desktop with instant maintenance alerts:',
      pwaAndroidTitle: '🤖 Android & Desktop (Chrome / Edge):',
      pwaAndroidSteps: '1. Tap the browser menu (⋮) at the top.<br>2. Select <strong>"Install App"</strong> or <strong>"Add to Home Screen"</strong>.',
      pwaIosTitle: '🍎 iPhone & iPad (Safari):',
      pwaIosSteps: '1. Open this link in <strong>Safari</strong>.<br>2. Tap the <strong>Share (⬆️)</strong> button at the bottom.<br>3. Select <strong>"Add to Home Screen"</strong>.',
      pwaEnableNotifBtn: '🔔 Enable Phone Notifications & Sound Now',
      pwaCloseBtn: 'Got it',
      appCompanyOwner: 'Site Owner & Maintenance Company',
      appLoginSub: 'Smart Maintenance System for Commercial Kitchen & Laundry Equipment',
      appRoleSelect: 'Select Role to Sign In:',
      appRoleTech: '🔧 Technician',
      appRoleResp: '👷‍♂️ Engineer',
      appRoleHotelAdmin: '🏨 Hotel Admin',
      visitorQrRequiredError: 'Visitor access is allowed only by scanning a specific machine QR code.',
      visitorQrLockedNotice: '📷 Visitor access is allowed only via a scanned machine QR code — manual asset or hotel selection is disabled for visitors.',
      appHotelCodeLabel: 'Hotel Code:',
      appPinLabel: 'Hotel PIN (4 digits):',
      appRememberLabel: 'Keep me signed in',
      appNotifPermBtn: '🔔 Enable Alerts',
      appLoginBtn: 'Sign In',
      appQrPortalBtn: '📷 Scan Barcode (QR) / Equipment Portal',
      appLoginError: 'Invalid hotel code or PIN.',
      hotelNotFound: 'Hotel code not found',
      welcomeCompany: 'Site Owner & Maintenance Company',
      welcomeHotel: 'Current Hotel:',
      welcomeAsset: 'Scanned Asset (QR):',
      codePrefix: 'Code:',
      modelPrefix: 'Model:',
      deptPrefix: 'Dept:',
      noAssets: 'No registered assets',
      noAssetSelected: 'No asset selected',
      visitorTitle: '👤 Visitor / Kitchen Staff Login (Via Machine QR)',
      visitorSub: 'Instant access without PIN via scanned machine QR only • View asset status & submit maintenance request only',
      staffHeading: '🔐 Technician, Engineer & Hotel Admin Login',
      selectRole: 'Select Role:',
      techBtn: '🔧 Technician',
      respBtn: '👷‍♂️ Engineer',
      mgmtBtn: '🏨 Hotel Admin',
      pinLabel: 'Hotel PIN (4 digits):',
      pinSubmit: 'Login',
      pinError: 'Invalid PIN for this hotel.',
      roleVisitor: '👤 Visitor / Kitchen Staff',
      roleTech: '🔧 Maintenance Technician',
      roleResp: '👷‍♂️ Maintenance Engineer',
      roleHotelAdmin: '🏨 Hotel Admin',
      roleAdmin: '👑 Company Admin',
      hotelMgmtBtn: '⚙️ Hotel & PIN Settings',
      summaryReportBtn: '📊 Hotel General Status Report',
      logoutBtn: '🚪 Logout / Switch Role',
      bellTitle: '🔔 Maintenance & Spare Part Requests',
      bellPending: 'Pending',
      bellAllHotels: 'All Hotels',
      bellCurrentHotel: 'Current Hotel',
      bellEmpty: 'No pending maintenance or spare part requests ✅',
      partReqBadge: '📦 Spare Part Request',
      maintReqBadge: '🚨 Maintenance Request',
      backToAdmin: '⬅ Back to Company Admin',
      printReport: '🖨️ Print Report',
      qrLabelBtn: '📱 QR Sticker',
      mCode: 'Asset Code:',
      mModel: 'Model:',
      mDept: 'Department:',
      mSerial: 'Serial No. (S/N):',
      mPower: 'Power / Voltage:',
      updateStatus: 'Update Asset Status:',
      statusOp: '● Operational',
      statusMaint: '● Under Maintenance',
      statusBroken: '● Out of Service',
      statusOpPlain: 'Operational',
      statusMaintPlain: 'Under Maintenance',
      statusBrokenPlain: 'Out of Service',
      tabParts: '🔩 Spare Parts & Components',
      tabRequests: '📩 Maintenance & Part Requests',
      tabLogs: '🛠️ Maintenance Logs & Notes',
      approvedParts: 'Approved Spare Parts for Asset',
      addPartBtn: '➕ Add New Spare Part',
      noParts: 'No spare parts registered for this asset yet.',
      stockLabel: 'In Stock:',
      piecesUnit: 'pcs',
      requestPartBtn: '📦 Request Spare Part',
      maintReqHeading: '🚨 Report Fault / Maintenance Request',
      reqSender: 'Reported By / Department:',
      reqSenderPh: 'e.g. Chef Ahmed - Hot Kitchen',
      reqDesc: 'Fault Description or Note:',
      reqDescPh: 'Describe the issue clearly...',
      submitMaintBtn: 'Submit Maintenance Request',
      customPartHeading: '📦 Request Unlisted Spare Part',
      reqPartName: 'Part Name & Specifications:',
      reqPartNamePh: 'e.g. Boiler Heater 6kW 380V',
      reqPartNote: 'Quantity & Technician Notes:',
      reqPartNotePh: 'Qty: 1 - Urgent',
      submitPartBtn: 'Submit Spare Part Request',
      assetReqLogHeading: 'Requests Log for This Asset',
      noReqs: 'No requests recorded for this asset.',
      reqPending: '⏳ Pending',
      reqDone: '✅ Completed',
      reqBy: 'By:',
      acceptReqBtn: '✔️ Accept / Completed',
      addLogHeading: '✍️ Log Completed Maintenance',
      logTech: 'Technician Name:',
      logType: 'Maintenance Type:',
      logDetails: 'Repair Details & Replaced Parts:',
      saveLogBtn: 'Save to Maintenance Log',
      logPartSelectLabel: 'Select Replaced Spare Part:',
      logPartQtyLabel: 'Quantity to Deduct from Stock:',
      addCommentHeading: '💬 Add Follow-up Note or Comment',
      commentAuthorPh: 'Name',
      commentTextPh: 'Write your note here...',
      addCommentBtn: 'Add',
      maintLogsHeading: '📋 Technical Maintenance Log',
      noLogs: 'No previous maintenance logs.',
      commentsHeading: '💬 Comments & Notes',
      noComments: 'No comments.',
      reportModalTitle: '📄 Official Report Preview (A4)',
      reportModalSub: 'Ready for print or save as PDF from browser',
      actualPrintBtn: '🖨️ Print / Save PDF',
      closeBtn: 'Close',
      footerPrefix: 'All rights reserved to ',
      footerLinkText: 'Company Admin',
      toastStatusUpdated: 'Asset status updated successfully',
      toastPartReqSent: 'Spare part request sent & alerts triggered 🔔',
      toastMaintReqSent: 'Maintenance request sent successfully 🔔',
      toastNeedDesc: 'Please enter the fault description first',
      toastNeedPartName: 'Please enter the requested spare part name',
      toastLogSaved: 'Maintenance log added successfully',
      toastNeedLogDetails: 'Please enter maintenance details',
      toastCommentAdded: 'Comment added',
      toastReqCompleted: 'Request marked as completed ✅',
      rptEngDept: 'Engineering Maintenance & Commercial Kitchen Equipment',
      rptMachineTitle: 'Asset Technical Status & Last Maintenance Report',
      rptRefNo: 'Ref No.:',
      rptDate: 'Issued Date:',
      rptMachineName: 'Asset Name',
      rptMachineCode: 'Asset Code',
      rptModel: 'Model',
      rptSerial: 'Serial No.',
      rptDept: 'Department / Location',
      rptStatus: 'Current Status',
      rptSec1: '1. Approved Spare Parts:',
      rptPartName: 'Part Name',
      rptPartNo: 'Part No.',
      rptSpecs: 'Specifications',
      rptStock: 'Stock Qty',
      rptNoParts: 'No spare parts registered',
      rptSec2: '2. Completed Maintenance Log:',
      rptDateCol: 'Date',
      rptTypeCol: 'Type',
      rptTechCol: 'Technician',
      rptDetailsCol: 'Work Performed & Notes',
      rptNoLogs: 'No maintenance logs recorded',
      rptSignTech: 'Technician / Supervisor Signature: ............................',
      rptSignResp: 'Hotel Manager Approval: ............................',
      rptSumSub: 'Hotel Equipment General Status Summary',
      rptSumTitle: 'Summary Report of Kitchen & Laundry Equipment Status',
      rptKpiTotal: 'Total Assets',
      rptKpiOp: 'Operational',
      rptKpiMaint: 'Under Maintenance',
      rptKpiBroken: 'Out of Service',
      rptKpiPending: 'Pending Requests',
      rptDetailTitle: 'Detailed Equipment Status Breakdown:',
      rptCodeCol: 'Code',
      rptNameModelCol: 'Asset Name & Model',
      rptLastLogCol: 'Last Maintenance Log',
      rptNoLastLog: 'No log yet',
      qrCardBadge: '📌 Selected Machine via QR Scan Only',
      qrCardClearBtn: 'Clear Selected Machine',
      qrCardMaintBtn: '🚨 Send Maintenance Request for This Machine Only',
      qrCamTitle: '📷 Scan Machine QR Barcode with Camera',
      qrCamIntro: 'Point your camera at the QR sticker on the machine to view its details and submit a maintenance request.',
      qrCamStatusLoading: 'Starting camera...',
      qrCamCaptureBtn: '📸 Capture Barcode Photo',
      qrCamRestartBtn: '🔄 Restart Camera',
      qrCamManualLabel: 'Or enter barcode link / code manually:',
      qrCamManualPh: 'e.g. AST-1001 or QR URL',
      qrCamManualConfirm: 'Confirm',
      qrMaintTitle: '🚨 Send Maintenance Request for Scanned Machine',
      qrMaintSenderLabel: 'Reported By / Department:',
      qrMaintDescLabel: 'Fault Description or Note:',
      qrMaintSubmitBtn: 'Submit Maintenance Request',
      sectionsTitlePrefix: '🗂️ Equipment Sections — ',
      sectionsSubtitle: 'Tap any section icon to view its equipment directly',
      sectionsBackAdminBtn: '⬅ Back to Company Admin',
      sectionsManageCatsBtn: '🗂️ Manage Sections',
      sectionsRefreshBtn: '🔄 Refresh',
      sectionsBackAllBtn: '⬅ Back to All Sections',
      sectionsAddMachineBtn: '➕ Add Machine to Section',
      sectionsBackBtn: '🗂️ Back to Sections',
      quotesHeaderBtn: '📋 Price Quotes',
      openMarketBtn: '🛒 Search Supplier Spare Parts & Request Quote',
      adminTabSuppliers: '🏭 Suppliers & Quotes',
      reqAcceptedBadge: '✅ Accepted — In Progress',
      reqAcceptBtn: '👍 Accept',
      reqExecuteBtn: '✔️ Complete',
      toastReqAccepted: 'Request accepted — click Complete once finished',
      toastExecuteLogFirst: 'Log the completed maintenance work first, then save to mark the request as completed',
      toastLogAndCompleted: 'Maintenance work logged and request marked Completed ✅',
      sectionsCountUnit: 'assets',
      sectionsIssuesPrefix: '⚠️ ',
      sectionsIssuesSuffix: ' under maintenance / stopped',
      sectionsOpenMachineBtn: 'Open Machine',
      sectionsEmptyPrefix: 'No equipment added in section "',
      sectionsEmptySuffix: '" yet.',
      allCategoriesLabel: 'All Sections',
      rptNoHotelAssets: 'No assets registered in this hotel'
    },
    ur: {
      dir: 'rtl',
      langAttr: 'ur',
      installAppBtn: '📲 فون / کمپیوٹر پر ایپ انسٹال کریں',
      installShortBtn: '📲 ایپ انسٹال کریں',
      backToCodeLoginBtn: '⬅ ہوٹل کوڈ لاگ ان پر واپس جائیں',
      pwaModalTitle: '📲 بغیر ایپ اسٹور کے براہ راست ایپ انسٹال کریں',
      pwaModalIntro: 'فوری مینٹیننس الرٹس کے ساتھ اس سسٹم کو اپنے فون یا کمپیوٹر کی ہوم اسکرین پر ایپ (PWA) کے طور پر انسٹال کریں:',
      pwaAndroidTitle: '🤖 اینڈرائیڈ اور کمپیوٹر (Chrome / Edge):',
      pwaAndroidSteps: '1. اوپر براؤزر مینو (⋮) پر کلک کریں۔<br>2. <strong>"Install App"</strong> یا <strong>"Add to Home Screen"</strong> منتخب کریں۔',
      pwaIosTitle: '🍎 آئی فون اور آئی پیڈ (Safari):',
      pwaIosSteps: '1. لنک کو <strong>Safari</strong> میں کھولیں۔<br>2. نیچے <strong>Share (⬆️)</strong> بٹن دبائیں۔<br>3. <strong>"Add to Home Screen"</strong> منتخب کریں۔',
      pwaEnableNotifBtn: '🔔 فون نوٹیفکیشن اور آواز ابھی فعال کریں',
      pwaCloseBtn: 'ٹھیک ہے',
      appCompanyOwner: 'سائٹ مالک اور مینٹیننس کمپنی',
      appLoginSub: 'ہوٹلوں کے کچن اور لانڈری آلات کی مینٹیننس کا اسمارٹ نظام',
      appRoleSelect: 'داخل ہونے کے لیے کردار منتخب کریں:',
      appRoleTech: '🔧 ٹیکنیشن',
      appRoleResp: '👷‍♂️ انجینئر',
      appRoleHotelAdmin: '🏨 ہوٹل ایڈمن',
      visitorQrRequiredError: 'وزیٹر کا داخلہ صرف مخصوص مشین کا QR کوڈ اسکین کرنے پر ممکن ہے۔',
      visitorQrLockedNotice: '📷 وزیٹر کا داخلہ صرف مشین کا QR کوڈ اسکین کرنے پر ممکن ہے — وزیٹر کے لیے دستی انتخاب بند ہے۔',
      appHotelCodeLabel: 'ہوٹل کوڈ:',
      appPinLabel: 'ہوٹل پن (4 ہندسے):',
      appRememberLabel: 'لاگ ان محفوظ رکھیں',
      appNotifPermBtn: '🔔 الرٹس فعال کریں',
      appLoginBtn: 'لاگ ان کریں',
      appQrPortalBtn: '📷 بارکوڈ (QR) اسکین / آلات پورٹل',
      appLoginError: 'ہوٹل کوڈ یا پن کوڈ درست نہیں ہے۔',
      hotelNotFound: 'ہوٹل کوڈ درج نہیں ہے',
      welcomeCompany: 'سائٹ مالک اور مینٹیننس کمپنی',
      welcomeHotel: 'موجودہ ہوٹل:',
      welcomeAsset: 'اسکین شدہ آلہ (QR):',
      codePrefix: 'کوڈ:',
      modelPrefix: 'ماڈل:',
      deptPrefix: 'شعبہ:',
      noAssets: 'کوئی آلہ درج نہیں ہے',
      noAssetSelected: 'کوئی آلہ منتخب نہیں ہے',
      visitorTitle: '👤 وزیٹر / کچن اسٹاف لاگ ان (مشین QR کے ذریعے)',
      visitorSub: 'پن کے بغیر صرف اسکین شدہ مشین QR سے فوری رسائی • آلہ کی حالت دیکھیں اور صرف مینٹیننس درخواست بھیجیں',
      staffHeading: '🔐 ٹیکنیشن، انجینئر اور ہوٹل ایڈمن لاگ ان',
      selectRole: 'کردار منتخب کریں:',
      techBtn: '🔧 ٹیکنیشن',
      respBtn: '👷‍♂️ انجینئر',
      mgmtBtn: '🏨 ہوٹل ایڈمن',
      pinLabel: 'ہوٹل پن کوڈ (4 ہندسے):',
      pinSubmit: 'داخل ہوں',
      pinError: 'اس ہوٹل کے لیے پن کوڈ درست نہیں ہے۔',
      roleVisitor: '👤 وزیٹر / کچن اسٹاف',
      roleTech: '🔧 مینٹیننس ٹیکنیشن',
      roleResp: '👷‍♂️ مینٹیننس انجینئر',
      roleHotelAdmin: '🏨 ہوٹل ایڈمن',
      roleAdmin: '👑 کمپنی ایڈمن',
      hotelMgmtBtn: '⚙️ ہوٹل اور PIN سیٹنگز',
      summaryReportBtn: '📊 ہوٹل کی عمومی حالت کی رپورٹ',
      logoutBtn: '🚪 باہر نکلیں / کردار بدلیں',
      bellTitle: '🔔 مینٹیننس اور اسپیئر پارٹس کی درخواستیں',
      bellPending: 'زیر التواء',
      bellAllHotels: 'تمام ہوٹل',
      bellCurrentHotel: 'موجودہ ہوٹل',
      bellEmpty: 'فی الحال کوئی زیر التواء درخواست نہیں ہے ✅',
      partReqBadge: '📦 اسپیئر پارٹ کی درخواست',
      maintReqBadge: '🚨 مینٹیننس کی درخواست',
      backToAdmin: '⬅ کمپنی ایڈمن ڈیش بورڈ پر واپس',
      printReport: '🖨️ رپورٹ پرنٹ کریں',
      qrLabelBtn: '📱 QR اسٹیکر',
      mCode: 'آلہ کوڈ:',
      mModel: 'ماڈل:',
      mDept: 'شعبہ:',
      mSerial: 'سیریل نمبر (S/N):',
      mPower: 'پاور / وولٹیج:',
      updateStatus: 'آلہ کی حالت اپڈیٹ کریں:',
      statusOp: '● فعال',
      statusMaint: '● زیر مرمت / زیرِ نگرانی',
      statusBroken: '● بند / خراب',
      statusOpPlain: 'فعال',
      statusMaintPlain: 'زیر مرمت / زیرِ نگرانی',
      statusBrokenPlain: 'بند / خراب',
      tabParts: '🔩 اسپیئر پارٹس اور پرزے',
      tabRequests: '📩 مینٹیننس اور پارٹس کی درخواستیں',
      tabLogs: '🛠️ مینٹیننس ریکارڈ اور تبصرے',
      approvedParts: 'اس آلہ کے منظور شدہ اسپیئر پارٹس',
      addPartBtn: '➕ نیا اسپیئر پارٹ شامل کریں',
      noParts: 'اس آلہ کے لیے ابھی تک کوئی اسپیئر پارٹ درج نہیں ہے۔',
      stockLabel: 'اسٹاک میں موجود:',
      piecesUnit: 'عدد',
      requestPartBtn: '📦 اسپیئر پارٹ کی درخواست دیں',
      maintReqHeading: '🚨 خرابی کی اطلاع / مینٹیننس درخواست',
      reqSender: 'رپورٹ کرنے والے کا نام / شعبہ:',
      reqSenderPh: 'مثال: شیف احمد - ہاٹ کچن',
      reqDesc: 'خرابی کی تفصیل یا نوٹ:',
      reqDescPh: 'مسئلے کی واضح تفصیل لکھیں...',
      submitMaintBtn: 'مینٹیننس درخواست بھیجیں',
      customPartHeading: '📦 غیر درج شدہ اسپیئر پارٹ کی درخواست',
      reqPartName: 'پرزے کا نام اور تفصیلات:',
      reqPartNamePh: 'مثال: بوائلر ہیٹر 6 کلو واٹ 380 وولٹ',
      reqPartNote: 'مقدار اور ٹیکنیشن کے نوٹس:',
      reqPartNotePh: 'مقدار: 1 - فوری',
      submitPartBtn: 'اسپیئر پارٹ درخواست بھیجیں',
      assetReqLogHeading: 'اس آلہ کی درخواستوں کا ریکارڈ',
      noReqs: 'اس آلہ پر کوئی درخواست درج نہیں ہے۔',
      reqPending: '⏳ زیر التواء',
      reqDone: '✅ مکمل ہو گیا',
      reqBy: 'بذریعہ:',
      acceptReqBtn: '✔️ منظور / مکمل',
      addLogHeading: '✍️ مکمل شدہ مینٹیننس درج کریں',
      logTech: 'ٹیکنیشن کا نام:',
      logType: 'مینٹیننس کی قسم:',
      logDetails: 'مرمت کی تفصیل اور بدلے گئے پرزے:',
      saveLogBtn: 'مینٹیننس ریکارڈ محفوظ کریں',
      logPartSelectLabel: 'بدلا گیا اسپیئر پارٹ منتخب کریں:',
      logPartQtyLabel: 'اسٹاک سے منہا کی جانے والی مقدار:',
      addCommentHeading: '💬 فالو اپ نوٹ یا تبصرہ شامل کریں',
      commentAuthorPh: 'نام',
      commentTextPh: 'یہاں اپنا نوٹ لکھیں...',
      addCommentBtn: 'شامل کریں',
      maintLogsHeading: '📋 تکنیکی مینٹیننس ریکارڈ',
      noLogs: 'پچھلا کوئی مینٹیننس ریکارڈ موجود نہیں۔',
      commentsHeading: '💬 تبصرے اور نوٹس',
      noComments: 'کوئی تبصرہ موجود نہیں۔',
      reportModalTitle: '📄 سرکاری رپورٹ کا پیش نظارہ (A4)',
      reportModalSub: 'پرنٹ کرنے یا براؤزر سے PDF محفوظ کرنے لیے تیار',
      actualPrintBtn: '🖨️ پرنٹ / PDF محفوظ کریں',
      closeBtn: 'بند کریں',
      footerPrefix: 'جملہ حقوق محفوظ ہیں ',
      footerLinkText: 'کمپنی ایڈمن',
      toastStatusUpdated: 'آلہ کی حالت کامیابی سے اپڈیٹ ہو گئی',
      toastPartReqSent: 'اسپیئر پارٹ کی درخواست بھیج دی گئی اور الرٹ جاری ہو گیا 🔔',
      toastMaintReqSent: 'مینٹیننس درخواست کامیابی سے بھیج دی گئی 🔔',
      toastNeedDesc: 'براہ کرم پہلے خرابی کی تفصیل لکھیں',
      toastNeedPartName: 'براہ کرم مطلوبہ اسپیئر پارٹ کا نام لکھیں',
      toastLogSaved: 'مینٹیننس ریکارڈ کامیابی سے محفوظ ہو گیا',
      toastNeedLogDetails: 'براہ کرم مینٹیننس کی تفصیل لکھیں',
      toastCommentAdded: 'تبصرہ شامل کر دیا گیا',
      toastReqCompleted: 'درخواست مکمل قرار دے دی گئی ✅',
      rptEngDept: 'انجینئرنگ مینٹیننس اور کمرشل کچن آلات',
      rptMachineTitle: 'آلہ کی تکنیکی حالت اور آخری مینٹیننس رپورٹ',
      rptRefNo: 'حوالہ نمبر:',
      rptDate: 'تاریخِ اجراء:',
      rptMachineName: 'آلہ کا نام',
      rptMachineCode: 'آلہ کوڈ',
      rptModel: 'ماڈل',
      rptSerial: 'سیریل نمبر',
      rptDept: 'شعبہ / مقام',
      rptStatus: 'موجودہ حالت',
      rptSec1: '1. منظور شدہ اسپیئر پارٹس:',
      rptPartName: 'پرزے کا نام',
      rptPartNo: 'پرزہ نمبر',
      rptSpecs: 'تفصیلات',
      rptStock: 'اسٹاک',
      rptNoParts: 'کوئی اسپیئر پارٹ درج نہیں',
      rptSec2: '2. مکمل شدہ مینٹیننس ریکارڈ:',
      rptDateCol: 'تاریخ',
      rptTypeCol: 'قسم',
      rptTechCol: 'ٹیکنیشن',
      rptDetailsCol: 'کیے گئے کام کی تفصیل',
      rptNoLogs: 'کوئی مینٹیننس ریکارڈ درج نہیں',
      rptSignTech: 'ٹیکنیشن / سپروائزر دستخط: ............................',
      rptSignResp: 'ہوٹل منیجر منظوری: ............................',
      rptSumSub: 'ہوٹل کے آلات کی عمومی حالت کا خلاصہ',
      rptSumTitle: 'کچن اور لانڈری آلات کی عمومی حالت کی مختصر رپورٹ',
      rptKpiTotal: 'کل آلات',
      rptKpiOp: 'فعال',
      rptKpiMaint: 'زیر مرمت',
      rptKpiBroken: 'بند / خراب',
      rptKpiPending: 'زیر التواء درخواستیں',
      rptDetailTitle: 'ہوٹل کے آلات کی تفصیلی حالت:',
      rptCodeCol: 'کوڈ',
      rptNameModelCol: 'آلہ کا نام اور ماڈل',
      rptLastLogCol: 'آخری مینٹیننس',
      rptNoLastLog: 'ابھی کوئی ریکارڈ نہیں',
      qrCardBadge: '📌 صرف QR اسکین سے منتخب کردہ آلہ',
      qrCardClearBtn: 'منتخب آلہ ختم کریں',
      qrCardMaintBtn: '🚨 صرف اس آلہ کی مینٹیننس درخواست بھیجیں',
      qrCamTitle: '📷 کیمرے سے آلہ کا QR بارکوڈ اسکین کریں',
      qrCamIntro: 'آلہ کی تفصیلات دیکھنے اور مینٹیننس درخواست بھیجنے کے لیے کیمرا بارکوڈ اسٹیکر کی طرف کریں۔',
      qrCamStatusLoading: 'کیمرا شروع ہو رہا ہے...',
      qrCamCaptureBtn: '📸 بارکوڈ کی تصویر لیں',
      qrCamRestartBtn: '🔄 کیمرا دوبارہ شروع کریں',
      qrCamManualLabel: 'یا بارکوڈ لنک / کوڈ دستی طور پر درج کریں:',
      qrCamManualPh: 'مثال: AST-1001 یا QR لنک',
      qrCamManualConfirm: 'تصدیق کریں',
      qrMaintTitle: '🚨 اسکین شدہ آلہ کی مینٹیننس درخواست بھیجیں',
      qrMaintSenderLabel: 'رپورٹ کرنے والے کا نام / شعبہ:',
      qrMaintDescLabel: 'خرابی کی تفصیل یا نوٹ:',
      qrMaintSubmitBtn: 'مینٹیننس درخواست بھیجیں',
      sectionsTitlePrefix: '🗂️ آلات کے شعبے — ',
      sectionsSubtitle: 'آلات دیکھنے کے لیے کسی بھی شعبے کے آئیکون پر کلک کریں',
      sectionsBackAdminBtn: '⬅ کمپنی ایڈمن ڈیش بورڈ پر واپس',
      sectionsManageCatsBtn: '🗂️ شعبوں کا انتظام',
      sectionsRefreshBtn: '🔄 ریفریش',
      sectionsBackAllBtn: '⬅ تمام شعبوں پر واپس',
      sectionsAddMachineBtn: '➕ اس شعبے میں آلہ شامل کریں',
      sectionsBackBtn: '🗂️ شعبوں پر واپس',
      quotesHeaderBtn: '📋 کوٹیشنز',
      openMarketBtn: '🛒 سپلائر کے پاس پرزے تلاش کریں اور کوٹیشن مانگیں',
      adminTabSuppliers: '🏭 سپلائرز اور کوٹیشنز',
      reqAcceptedBadge: '✅ قبول شدہ — جاری ہے',
      reqAcceptBtn: '👍 قبول کریں',
      reqExecuteBtn: '✔️ مکمل کریں',
      toastReqAccepted: 'درخواست قبول ہو گئی — مکمل ہونے پر مکمل کریں دبائیں',
      toastExecuteLogFirst: 'پہلے مکمل شدہ مرمت کا اندراج کریں پھر محفوظ کریں تاکہ درخواست مکمل ہو جائے',
      toastLogAndCompleted: 'مرمت کا اندراج محفوظ ہو گیا اور درخواست مکمل قرار دی گئی ✅',
      sectionsCountUnit: 'آلات',
      sectionsIssuesPrefix: '⚠️ ',
      sectionsIssuesSuffix: ' زیر مرمت / بند',
      sectionsOpenMachineBtn: 'آلہ کھولیں',
      sectionsEmptyPrefix: 'اس شعبے "',
      sectionsEmptySuffix: '" میں فی الحال کوئی آلہ موجود نہیں ہے۔',
      allCategoriesLabel: 'تمام شعبے',
      rptNoHotelAssets: 'اس ہوٹل میں کوئی آلہ درج نہیں ہے'
    }
  };

  let currentLang = localStorage.getItem(LANG_STORAGE_KEY) || 'ar';
  if (!I18N[currentLang]) currentLang = 'ar';
  let visitorQrScannedAssetId = '';

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ar[key] || key;
  }

  function renderFooterTexts() {
    const prefixEl = document.getElementById('footer-rights-prefix');
    const linkEl = document.getElementById('footer-company-admin-link');
    const afterEl = document.getElementById('footer-company-after-text');
    const afterName = (state && state.footerCompanyAfter) || 'الوتين للصيانة';

    if (prefixEl) prefixEl.textContent = t('footerPrefix');
    if (linkEl) linkEl.textContent = t('footerLinkText');
    if (afterEl) afterEl.textContent = afterName;
  }

  function applyLanguageTexts() {
    const langCfg = I18N[currentLang] || I18N.ar;
    document.documentElement.setAttribute('lang', langCfg.langAttr);
    document.documentElement.setAttribute('dir', langCfg.dir);

    ['ar', 'en', 'ur'].forEach(code => {
      ['lang-btn-', 'lang-btn-welcome-', 'lang-btn-app-'].forEach(prefix => {
        const btn = document.getElementById(prefix + code);
        if (btn) btn.classList.toggle('active', code === currentLang);
      });
    });

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };
    const setPh = (id, val) => { const el = document.getElementById(id); if (el) el.placeholder = val; };

    setText('btn-install-pwa-main', t('installAppBtn'));
    setText('btn-install-pwa', t('installShortBtn'));
    setText('btn-back-to-code-login', t('backToCodeLoginBtn'));
    setText('pwa-modal-title', t('pwaModalTitle'));
    setText('pwa-modal-intro', t('pwaModalIntro'));
    setText('pwa-android-title', t('pwaAndroidTitle'));
    setHtml('pwa-android-steps', t('pwaAndroidSteps'));
    setText('pwa-ios-title', t('pwaIosTitle'));
    setHtml('pwa-ios-steps', t('pwaIosSteps'));
    setText('pwa-enable-notif-btn', t('pwaEnableNotifBtn'));
    setText('pwa-close-btn', t('pwaCloseBtn'));

    setText('lbl-app-company-owner', t('appCompanyOwner'));
    setText('lbl-app-login-sub', t('appLoginSub'));
    setText('lbl-app-role-select', t('appRoleSelect'));
    setText('app-role-btn-technician', t('appRoleTech'));
    setText('app-role-btn-responsible', t('appRoleResp'));
    setText('app-role-btn-hotel_admin', t('appRoleHotelAdmin'));
    setText('visitor-qr-lock-notice', t('visitorQrLockedNotice'));
    setText('lbl-app-hotel-code', t('appHotelCodeLabel'));
    setText('lbl-app-pin', t('appPinLabel'));
    setText('lbl-app-remember', t('appRememberLabel'));
    setText('btn-app-notif-perm', t('appNotifPermBtn'));
    setText('btn-app-login-submit', t('appLoginBtn'));
    setText('btn-open-qr-portal-from-app', t('appQrPortalBtn'));
    setText('app-login-error', t('appLoginError'));

    setText('lbl-welcome-company', t('welcomeCompany'));
    setText('lbl-welcome-hotel', t('welcomeHotel'));
    setText('lbl-welcome-asset', t('welcomeAsset'));
    setText('visitor-btn-title', t('visitorTitle'));
    setText('visitor-btn-sub', t('visitorSub'));
    setText('staff-login-heading', t('staffHeading'));
    setText('lbl-select-role', t('selectRole'));
    setText('btn-select-tech', t('techBtn'));
    setText('btn-select-resp', t('respBtn'));
    setText('btn-select-mgmt', t('mgmtBtn'));
    setText('lbl-pin-input', t('pinLabel'));
    setText('btn-pin-submit', t('pinSubmit'));
    setText('pin-error-msg', t('pinError'));

    setText('btn-hotel-mgmt-settings', t('hotelMgmtBtn'));
    setText('btn-hotel-summary-report', t('summaryReportBtn'));
    setText('btn-logout-role', t('logoutBtn'));
    setText('bell-header-title', t('bellTitle'));
    setText('btn-back-to-admin', t('backToAdmin'));
    setText('btn-print-machine-report', t('printReport'));
    setText('btn-show-qr-modal', t('qrLabelBtn'));

    setText('lbl-m-code', t('mCode'));
    setText('lbl-m-model', t('mModel'));
    setText('lbl-m-dept', t('mDept'));
    setText('lbl-m-serial', t('mSerial'));
    setText('lbl-m-power', t('mPower'));
    setText('lbl-update-status', t('updateStatus'));
    setText('btn-status-op', t('statusOp'));
    setText('btn-status-maint', t('statusMaint'));
    setText('btn-status-broken', t('statusBroken'));

    setText('mtab-btn-parts', t('tabParts'));
    const reqBadge = document.getElementById('tab-req-count');
    const reqBtn = document.getElementById('mtab-btn-requests');
    if (reqBtn && reqBadge) {
      const prevCount = reqBadge.textContent || '0';
      reqBtn.textContent = t('tabRequests') + ' ';
      const newBadge = document.createElement('span');
      newBadge.id = 'tab-req-count';
      newBadge.style.cssText = 'background:#ef4444;color:#fff;padding:1px 7px;border-radius:999px;font-size:0.75rem;';
      newBadge.textContent = prevCount;
      reqBtn.appendChild(newBadge);
    }
    setText('mtab-btn-logs', t('tabLogs'));

    setText('heading-approved-parts', t('approvedParts'));
    setText('btn-add-part', t('addPartBtn'));
    setText('heading-maint-req', t('maintReqHeading'));
    setText('lbl-req-sender', t('reqSender'));
    setPh('req-maint-sender', t('reqSenderPh'));
    setText('lbl-req-desc', t('reqDesc'));
    setPh('req-maint-desc', t('reqDescPh'));
    setText('btn-submit-maint-req', t('submitMaintBtn'));
    setText('heading-custom-part-req', t('customPartHeading'));
    setText('lbl-req-part-name', t('reqPartName'));
    setPh('req-part-name', t('reqPartNamePh'));
    setText('lbl-req-part-note', t('reqPartNote'));
    setPh('req-part-note', t('reqPartNotePh'));
    setText('btn-submit-part-req', t('submitPartBtn'));
    setText('heading-asset-req-log', t('assetReqLogHeading'));

    setText('heading-add-log', t('addLogHeading'));
    setText('lbl-log-tech', t('logTech'));
    setText('lbl-log-type', t('logType'));
    setText('lbl-log-details', t('logDetails'));
    setText('btn-save-log', t('saveLogBtn'));
    setText('lbl-log-part-select', t('logPartSelectLabel'));
    setText('lbl-log-part-qty', t('logPartQtyLabel'));
    setText('heading-add-comment', t('addCommentHeading'));
    setPh('comment-author', t('commentAuthorPh'));
    setPh('comment-text', t('commentTextPh'));
    setText('btn-add-comment', t('addCommentBtn'));
    setText('heading-maint-logs', t('maintLogsHeading'));
    setText('heading-comments-list', t('commentsHeading'));

    setText('report-modal-title', t('reportModalTitle'));
    setText('report-modal-sub', t('reportModalSub'));
    setText('btn-actual-print', t('actualPrintBtn'));
    setText('btn-close-report-modal', t('closeBtn'));
    setText('qr-card-badge-txt', t('qrCardBadge'));
    setText('qr-card-clear-btn', t('qrCardClearBtn'));
    setText('qr-card-maint-btn', t('qrCardMaintBtn'));
    setText('qr-cam-modal-title', t('qrCamTitle'));
    setText('qr-cam-modal-intro', t('qrCamIntro'));
    setText('qr-cam-restart-btn', t('qrCamRestartBtn'));
    setText('qr-cam-manual-label', t('qrCamManualLabel'));
    setPh('qr-manual-code-input', t('qrCamManualPh'));
    setText('qr-cam-manual-confirm', t('qrCamManualConfirm'));
    setText('qr-maint-modal-title', t('qrMaintTitle'));
    setText('qr-maint-submit-btn', t('qrMaintSubmitBtn'));
    setText('btn-sections-back-admin', t('sectionsBackAdminBtn'));
    setText('btn-sections-manage-cats', t('sectionsManageCatsBtn'));
    setText('btn-sections-refresh', t('sectionsRefreshBtn'));
    setText('btn-sections-back-all', t('sectionsBackAllBtn'));
    setText('btn-add-machine-in-section', t('sectionsAddMachineBtn'));
    setText('btn-back-to-sections', t('sectionsBackBtn'));
    setText('btn-open-supplier-market', t('openMarketBtn'));
    setText('atab-btn-suppliers', t('adminTabSuppliers'));
    const qBtn = document.getElementById('btn-quotes-header');
    if (qBtn) {
      const qBadge = document.getElementById('quotes-count-badge');
      const countText = qBadge ? qBadge.textContent : '0';
      const badgeHidden = qBadge ? qBadge.classList.contains('hidden') : true;
      qBtn.innerHTML = `${escapeHtml(t('quotesHeaderBtn'))} <span id="quotes-count-badge" class="bell-badge${badgeHidden ? ' hidden' : ''}" style="position:static;display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 5px;margin-right:4px;font-size:0.7rem;border-radius:999px;background:#ef4444;color:#fff;">${escapeHtml(countText)}</span>`;
    }
    try { window.currentLang = currentLang; } catch (_) {}
    renderFooterTexts();
  }

  function setAppLanguage(lang) {
    if (!I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    applyLanguageTexts();
    if (!document.getElementById('view-app-login').classList.contains('hidden')) {
      initStandaloneAppLoginView();
    } else if (currentRole === 'welcome') {
      initWelcomePortal();
    } else if (!document.getElementById('view-machine').classList.contains('hidden')) {
      updateTopbar();
      const asset = state.assets.find(a => a.id === currentAssetId);
      if (asset) renderMachineDetails(asset);
    } else if (!document.getElementById('view-sections').classList.contains('hidden')) {
      updateTopbar();
      if (typeof renderSectionsView === 'function') renderSectionsView();
    } else {
      updateTopbar();
    }
    try {
      if (window.AlwateenSupply && typeof window.AlwateenSupply.refreshLanguage === 'function') {
        window.AlwateenSupply.refreshLanguage();
      }
    } catch (_) {}
  }

  /* ================= PWA DIRECT INSTALL & BACKGROUND SERVICE WORKER ================= */
  let deferredInstallPrompt = null;
  let swRegistrationRef = null;

  function setupPwaManifestAndServiceWorker() {
    try {
      const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#0f172a"/><circle cx="256" cy="256" r="170" fill="none" stroke="#38bdf8" stroke-width="28"/><path d="M210 175l95 95-35 35-95-95zM185 315l125-125 22 22-125 125z" fill="#34d399"/></svg>`;
      const iconUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSvg);
      const startUrl = window.location.href.split('?')[0].split('#')[0] + '?app=1';
      const manifestObj = {
        name: 'شركة الوتين للصيانة | نظام إدارة صيانة الفنادق',
        short_name: 'الوتين CMMS',
        description: 'نظام إدارة صيانة معدات المطابخ والمغاسل للفنادق',
        start_url: startUrl,
        display: 'standalone',
        background_color: '#090d16',
        theme_color: '#0ea5e9',
        orientation: 'any',
        icons: [
          { src: iconUrl, sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
          { src: iconUrl, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' }
        ]
      };
      const manifestBlob = new Blob([JSON.stringify(manifestObj)], { type: 'application/manifest+json' });
      const manifestLink = document.createElement('link');
      manifestLink.rel = 'manifest';
      manifestLink.href = URL.createObjectURL(manifestBlob);
      document.head.appendChild(manifestLink);

      const appleIcon = document.createElement('link');
      appleIcon.rel = 'apple-touch-icon';
      appleIcon.href = iconUrl;
      document.head.appendChild(appleIcon);
    } catch (e) {}

    if ('serviceWorker' in navigator) {
      try {
        const swCode = `
          self.addEventListener('install', (e) => self.skipWaiting());
          self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
          self.addEventListener('fetch', () => {});
          self.addEventListener('notificationclick', (event) => {
            event.notification.close();
            event.waitUntil(
              self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
                for (const client of clientList) {
                  if ('focus' in client) return client.focus();
                }
                if (self.clients.openWindow) return self.clients.openWindow('./?app=1');
              })
            );
          });
        `;
        const swBlob = new Blob([swCode], { type: 'application/javascript' });
        const swUrl = URL.createObjectURL(swBlob);
        navigator.serviceWorker.register(swUrl).then((reg) => {
          swRegistrationRef = reg;
        }).catch(() => {});
      } catch (e) {}
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    showToast('تم تثبيت التطبيق على جهازك بنجاح ✅');
  });

  async function handleInstallAppClick() {
    requestBrowserNotificationPermissionIfNeeded();
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredInstallPrompt = null;
          return;
        }
      } catch (e) {}
    }
    openModal('modal-install-pwa');
  }

  function enablePhoneNotificationsExplicitly() {
    playNotificationSound();
    if (!('Notification' in window)) {
      showToast('المتصفح لا يدعم إشعارات النظام، تم تفعيل التنبيه الصوتي', true);
      return;
    }
    Notification.requestPermission().then((perm) => {
      if (perm === 'granted') {
        showSystemDesktopOrPhoneNotification(
          'شركة الوتين للصيانة 🔔',
          'تم تفعيل إشعارات شريط المهام والهاتف بنجاح! ستصلك تنبيهات الصيانة فوراً.',
          'cmms-test-' + Date.now()
        );
        showToast('تم تفعيل إشعارات الهاتف والصوت بنجاح 🔔');
      } else {
        showToast('يرجى السماح بالإشعارات من إعدادات المتصفح للهاتف', true);
      }
    }).catch(() => {});
  }

  /* ================= SOUND & BROWSER / TASKBAR / PHONE ALERTS ================= */
  function loadNotifiedRequestIds() {
    try {
      const raw = localStorage.getItem(NOTIFIED_REQS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (e) {
      return new Set();
    }
  }

  function saveNotifiedRequestIds(setObj) {
    try {
      const sliced = Array.from(setObj).slice(-400);
      localStorage.setItem(NOTIFIED_REQS_KEY, JSON.stringify(sliced));
    } catch (e) {}
  }

  let notifiedRequestIds = loadNotifiedRequestIds();

  function playNotificationSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const beep = (startOffset, freq, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.28, now + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration + 0.02);
      };

      beep(0, 880, 0.16);
      beep(0.2, 1174.66, 0.24);
      setTimeout(() => { ctx.close().catch(() => {}); }, 800);
    } catch (e) {}
  }

  function requestBrowserNotificationPermissionIfNeeded() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  }

  function showSystemDesktopOrPhoneNotification(title, body, tagKey = '') {
    const opts = {
      body,
      tag: tagKey || ('cmms-' + Date.now()),
      renotify: true,
      requireInteraction: false,
      vibrate: [220, 100, 220]
    };
    if (swRegistrationRef && typeof swRegistrationRef.showNotification === 'function') {
      swRegistrationRef.showNotification(title, opts).catch(() => {
        try { new Notification(title, opts); } catch (e) {}
      });
      return;
    }
    try {
      const n = new Notification(title, opts);
      n.onclick = () => {
        window.focus();
        n.close();
      };
    } catch (e) {}
  }

  function triggerSystemAlert(title, body, tagKey = '') {
    playNotificationSound();
    if (!('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      showSystemDesktopOrPhoneNotification(title, body, tagKey);
    } else if (Notification.permission === 'default') {
      Notification.requestPermission().then((perm) => {
        if (perm === 'granted') {
          showSystemDesktopOrPhoneNotification(title, body, tagKey);
        }
      }).catch(() => {});
    }
  }

  function checkAndAlertNewRequestsForStaff() {
    const isStaff = currentRole === 'technician' || currentRole === 'responsible' || currentRole === 'hotel_admin' || currentRole === 'admin';
    const allPending = [];
    state.assets.forEach(asset => {
      const hotel = state.hotels.find(h => h.id === asset.hotelId);
      (asset.requests || []).forEach(req => {
        if (req.status === 'pending') {
          allPending.push({
            id: req.id,
            hotelId: asset.hotelId,
            hotelName: hotel ? hotel.name : '',
            assetName: asset.name,
            assetCode: asset.code,
            req
          });
        }
      });
    });

    if (!isStaff || allPending.length === 0) return;

    const unnotifiedForRole = allPending.filter(item =>
      !notifiedRequestIds.has(item.id) &&
      (currentRole === 'admin' || item.hotelId === currentHotelId)
    );

    if (unnotifiedForRole.length === 0) return;

    unnotifiedForRole.forEach(item => notifiedRequestIds.add(item.id));
    saveNotifiedRequestIds(notifiedRequestIds);

    const latest = unnotifiedForRole[0];
    const extraCount = unnotifiedForRole.length > 1 ? ` (+${unnotifiedForRole.length - 1})` : '';
    const alertTitle = `${latest.req.type === 'part' ? t('partReqBadge') : t('maintReqBadge')} — ${latest.hotelName}${extraCount}`;
    const alertBody = `${latest.assetName} (${latest.assetCode}): ${latest.req.title} - ${latest.req.detail || ''}`.trim();
    triggerSystemAlert(alertTitle, alertBody, latest.id);
  }

  const FIREBASE_CONFIG_REV = '2026-12-22-v7';
  const V2_SITE_BASE_URL = 'https://mohamedalsherpiny77a-oss.github.io/cmms-v2-test';

  function normalizeBaseUrlForV2(url) {
    const u = String(url || '').trim().replace(/\/+$/, '');
    if (!u || /\/cmms-site(\/|$|\?)/i.test(u)) return V2_SITE_BASE_URL;
    return u;
  }

  const DEFAULT_FIREBASE_CONFIG_OBJ = {
    apiKey: "AIzaSyAMSgGfT978500cFGDMcG-Hs43sHP48JTo",
    authDomain: "alwateen-cmms-v2.firebaseapp.com",
    projectId: "alwateen-cmms-v2",
    storageBucket: "alwateen-cmms-v2.firebasestorage.app",
    messagingSenderId: "292576778753",
    appId: "1:292576778753:web:3a4f822496151466747e00",
    measurementId: "G-VD0JHD09NW"
  };

  const DEFAULT_STATE = {
    adminAuth: {
      email: 'mohamedalsherpiny77a@gmail.com',
      phone: '',
      passwordHash: hashSecretSyncFallback('Esraa. 990'),
      authEpoch: 1
    },
    footerCompanyAfter: 'الوتين للصيانة',
    baseUrl: 'https://mohamedalsherpiny77a-oss.github.io/cmms-v2-test',
    firebaseConfig: JSON.stringify(DEFAULT_FIREBASE_CONFIG_OBJ),
    hotels: [
      {
        id: 'HTL-01',
        hotelCode: 'HTL-01',
        name: 'فندق الصفوة المكي',
        city: 'مكة المكرمة',
        hotelLogo: '',
        companyName: 'شركة الوتين للصيانة',
        companyLogo: '',
        welcomeMsg: 'مرحباً بك في بوابة الصيانة الذكية لمعدات المطابخ والمغاسل — امسح الباركود لمتابعة حالة المعدة أو طلب الصيانة.',
        reportFooter: 'معتمد من قسم الصيانة الهندسية ومعدات المطابخ — نسخة رسمية',
        techPin: hashSecretSyncFallback('1111'),
        respPin: hashSecretSyncFallback('2222'),
        mgmtPin: hashSecretSyncFallback('5555'),
      },
      {
        id: 'HTL-02',
        hotelCode: 'HTL-02',
        name: 'فندق دار التوحيد',
        city: 'مكة المكرمة',
        hotelLogo: '',
        companyName: 'شركة الوتين للصيانة',
        companyLogo: '',
        welcomeMsg: 'نظام الصيانة الوقائية والإصلاحية لمعدات المطابخ المركزية.',
        reportFooter: 'معتمد من إدارة الهندسة والصيانة',
        techPin: hashSecretSyncFallback('3333'),
        respPin: hashSecretSyncFallback('4444'),
        mgmtPin: hashSecretSyncFallback('6666'),
      }
    ],
    assets: [
      {
        id: 'AST-1001',
        hotelId: 'HTL-01',
        name: 'مربع أرز ستانلس ستيل',
        code: 'RW-01',
        model: 'RW-PRO 2026',
        dept: 'المطبخ الرئيسي - قسم الأرز',
        serial: 'SN-2026-8841',
        power: '380V / 3Ph / 9kW',
        status: 'operational',
        image: '',
        parts: [
          { id: 'PRT-1', name: 'هيتر تسخين سفلي 4500W', partNumber: 'HT-4500', specs: '380V ستانلس 316', stock: 3, image: '' },
          { id: 'PRT-2', name: 'ثرموستات تحكم حراري 120°C', partNumber: 'TH-120E', specs: 'EGO 3-Phase', stock: 2, image: '' },
          { id: 'PRT-3', name: 'كونتاكتور رئيسي 32 أمبير', partNumber: 'CN-32A', specs: '220V Coil', stock: 4, image: '' }
        ],
        requests: [
          { id: 'REQ-101', type: 'maintenance', title: 'فحص حساس الحرارة', detail: 'تأخر بسيط في فصل التسخين عند الوصول للدرجة المطلوبة', sender: 'شيف محمود', date: '2026-12-14 10:30 ص', status: 'pending' }
        ],
        logs: [
          { id: 'LOG-1', tech: 'م. محمد الشربيني', type: 'صيانة وقائية دورية', details: 'فحص الأمبير على الثلاث فازات (13.5A) وتنظيف الحساسات والتأكد من سلامة العزل.', date: '2026-12-10' }
        ],
        comments: [
          { id: 'CMT-1', author: 'مسؤول المطبخ', text: 'المعدة تعمل بكفاءة عالية بعد المعايرة الأخيرة.', date: '2026-12-11' }
        ]
      },
      {
        id: 'AST-1002',
        hotelId: 'HTL-01',
        name: 'غسالة أطباق تجارية هوبرت',
        code: 'DW-01',
        model: 'HOBART AMX-900',
        dept: 'قسم الاستيوارد والغسيل',
        serial: 'HB-77412',
        power: '380V / 3Ph / 14.5kW',
        status: 'maintenance',
        image: '',
        parts: [
          { id: 'PRT-4', name: 'هيتر بويلر الشطف 9kW', partNumber: 'HB-9000W', specs: '380V نحاس/ستانلس', stock: 1, image: '' },
          { id: 'PRT-5', name: 'مضخة غسيل رئيسية 1.5HP', partNumber: 'PMP-150', specs: '380V / 50-60Hz', stock: 1, image: '' }
        ],
        requests: [
          { id: 'REQ-102', type: 'part', title: 'طلب قطعة غيار: هيتر بويلر الشطف 9kW', detail: 'رقم القطعة: HB-9000W - مطلوب للتبديل الوقائي', sender: 'فني الصيانة', date: '2026-12-14 01:15 م', status: 'pending' }
        ],
        logs: [
          { id: 'LOG-2', tech: 'فني شينور', type: 'فحص ومعايرة', details: 'تنظيف أذرع الرش وفحص مضخة الصرف وضبط منسوب الصابون.', date: '2026-12-12' }
        ],
        comments: []
      },
      {
        id: 'AST-2001',
        hotelId: 'HTL-02',
        name: 'فريزر أرضي تبريد تجميد (Walk-in)',
        code: 'FR-01',
        model: 'BITZER-4EC',
        dept: 'مستودع اللحوم والمجمدات',
        serial: 'BZ-55019',
        power: '380V / 3Ph / 5.5HP',
        status: 'operational',
        image: '',
        parts: [
          { id: 'PRT-6', name: 'مروحة مبخر 400mm', partNumber: 'FN-400', specs: '220V IP54', stock: 2, image: '' }
        ],
        requests: [],
        logs: [
          { id: 'LOG-3', tech: 'م. محمد الشربيني', type: 'صيانة وقائية دورية', details: 'فحص ضغوط الفريون R404A وتنظيف المكثف الخارجي.', date: '2026-12-08' }
        ],
        comments: []
      }
    ]
  };

  let state = loadState();
  let currentRole = 'welcome'; // 'welcome' | 'visitor' | 'technician' | 'responsible' | 'hotel_admin' | 'admin'
  let selectedPinRole = 'technician';
  let selectedAppRole = 'technician';
  let currentHotelId = state.hotels[0]?.id || 'HTL-01';
  let currentAssetId = state.assets.find(a => a.hotelId === currentHotelId)?.id || state.assets[0]?.id;

  let firestoreDb = null;
  let firestoreUnsubscribe = null;
  let isApplyingRemoteState = false;
  let lastSyncedSignature = '';
  let firestorePushTimer = null;
  let firestorePersistenceEnabled = false;
  const FIRESTORE_PUSH_DEBOUNCE_MS = 250;
  const FIRESTORE_SAFE_DOC_BYTES = 900 * 1024; // Warn before hitting Firestore 1MB limit

  function loadState() {
    try {
      let saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        for (const k of LEGACY_STORAGE_KEYS) {
          saved = localStorage.getItem(k);
          if (saved) break;
        }
      }
      if (saved) {
        const parsed = JSON.parse(saved);
        const keepCustomFb = parsed.firebaseConfigRev === FIREBASE_CONFIG_REV && parsed.firebaseConfig;
        return {
          ...JSON.parse(JSON.stringify(DEFAULT_STATE)),
          ...parsed,
          firebaseConfigRev: FIREBASE_CONFIG_REV,
          adminAuth: { ...DEFAULT_STATE.adminAuth, ...(parsed.adminAuth || {}) },
          footerCompanyAfter: parsed.footerCompanyAfter || DEFAULT_STATE.footerCompanyAfter,
          baseUrl: normalizeBaseUrlForV2(parsed.baseUrl || DEFAULT_STATE.baseUrl),
          firebaseConfig: keepCustomFb ? parsed.firebaseConfig : DEFAULT_STATE.firebaseConfig,
          hotels: Array.isArray(parsed.hotels) && parsed.hotels.length ? parsed.hotels : DEFAULT_STATE.hotels,
          assets: Array.isArray(parsed.assets) ? parsed.assets : DEFAULT_STATE.assets
        };
      }
    } catch (e) {}
    const fresh = JSON.parse(JSON.stringify(DEFAULT_STATE));
    fresh.firebaseConfigRev = FIREBASE_CONFIG_REV;
    return fresh;
  }

  function parseFirebaseConfigInput(raw) {
    if (!raw || typeof raw !== 'string') return null;
    let cleaned = raw.trim();
    cleaned = cleaned.replace(/^[\s\S]*?const\s+firebaseConfig\s*=\s*/i, '');
    cleaned = cleaned.replace(/;\s*$/, '');
    cleaned = cleaned.replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      try {
        const normalized = cleaned.replace(/(['"])?([a-zA-Z0-9_]+)(['"])?\s*:/g, '"$2":');
        return JSON.parse(normalized);
      } catch (e2) {
        return null;
      }
    }
  }

  function refreshActiveViewAfterSync() {
    if (!state.hotels.some(h => h.id === currentHotelId) && state.hotels.length) {
      currentHotelId = state.hotels[0].id;
    }
    if (!state.assets.some(a => a.id === currentAssetId) && state.assets.length) {
      const hAsset = state.assets.find(a => a.hotelId === currentHotelId) || state.assets[0];
      currentAssetId = hAsset ? hAsset.id : '';
    }
    renderFooterTexts();

    if (!document.getElementById('view-app-login').classList.contains('hidden')) {
      initStandaloneAppLoginView();
    } else if (!document.getElementById('view-welcome').classList.contains('hidden')) {
      initWelcomePortal();
    } else if (!document.getElementById('view-machine').classList.contains('hidden')) {
      updateTopbar();
      const asset = state.assets.find(a => a.id === currentAssetId);
      if (asset) renderMachineDetails(asset);
    } else if (!document.getElementById('view-sections').classList.contains('hidden')) {
      updateTopbar();
      if (typeof renderSectionsView === 'function') renderSectionsView();
    } else if (currentRole === 'admin' && !document.getElementById('view-admin').classList.contains('hidden')) {
      showAdminDashboard();
    }
  }

  function getUnifiedFirebaseApp(rawConfig) {
    const cfg = parseFirebaseConfigInput(rawConfig || state.firebaseConfig);
    if (!cfg || !cfg.projectId || !isRealFirebaseApiKey(cfg.apiKey)) return null;
    if (typeof firebase === 'undefined') return null;
    const appName = 'cmms_' + cfg.projectId + '_' + String(cfg.apiKey).slice(-6);
    try {
      return firebase.app(appName);
    } catch (e) {
      try {
        return firebase.initializeApp(cfg, appName);
      } catch (e2) {
        return null;
      }
    }
  }

  function connectFirestoreSync(rawConfig) {
    const app = getUnifiedFirebaseApp(rawConfig);
    const statusEl = document.getElementById('cloud-status-text');
    if (!app) {
      if (statusEl) statusEl.textContent = 'الوضع الحالي: تخزين محلي (أدخل إعدادات Firebase صحيحة)';
      return;
    }

    try {
      const auth = app.auth ? app.auth() : null;
      firestoreDb = app.firestore();
      if (!firestorePersistenceEnabled && typeof firestoreDb.enablePersistence === 'function') {
        firestorePersistenceEnabled = true;
        firestoreDb.enablePersistence({ synchronizeTabs: true }).catch(() => {});
      }

      const attachListener = () => {
        if (firestoreUnsubscribe) {
          firestoreUnsubscribe();
          firestoreUnsubscribe = null;
        }

        const docRef = firestoreDb.collection(FIRESTORE_DOC_PATH[0]).doc(FIRESTORE_DOC_PATH[1]);
        firestoreUnsubscribe = docRef.onSnapshot(async (snap) => {
          if (snap.exists) {
            const remoteData = snap.data();
            if (remoteData && Array.isArray(remoteData.hotels) && Array.isArray(remoteData.assets)) {
              // Always accept authoritative Firestore snapshot changes (avoid dropping updates due to phone/laptop clock skew)
              const remoteHasMore = JSON.stringify(remoteData.assets || []) !== JSON.stringify(state.assets || []);
              if (!remoteHasMore && remoteData.updatedAt && state.updatedAt && Date.parse(remoteData.updatedAt) < Date.parse(state.updatedAt)) {
                return;
              }
              let effectiveAssets = remoteData.assets;
              if (remoteData.assetsSplitMode === true) {
                try {
                  const aSnap = await firestoreDb.collection('assets').get();
                  if (!aSnap.empty) {
                    const loaded = [];
                    aSnap.forEach(d => { const data = d.data(); if (data && data.deleted !== true) loaded.push(data); });
                    if (loaded.length) effectiveAssets = loaded;
                  }
                } catch (e) { console.warn('assets split read failed:', e && e.code); }
              }
              const payload = await normalizeSecretsInState({
                adminAuth: remoteData.adminAuth || state.adminAuth,
                footerCompanyAfter: remoteData.footerCompanyAfter || state.footerCompanyAfter,
                baseUrl: normalizeBaseUrlForV2(remoteData.baseUrl || state.baseUrl),
                firebaseConfig: state.firebaseConfig,
                updatedAt: remoteData.updatedAt || new Date().toISOString(),
                hotels: remoteData.hotels,
                assets: effectiveAssets
              });
              const sig = JSON.stringify({
                hotels: payload.hotels,
                assets: payload.assets,
                baseUrl: payload.baseUrl,
                footerCompanyAfter: payload.footerCompanyAfter
              });
              if (sig !== lastSyncedSignature) {
                isApplyingRemoteState = true;
                lastSyncedSignature = sig;
                const localSess = loadPersistentSession();
                const remoteEpoch = Number((payload.adminAuth && payload.adminAuth.authEpoch) || 1);
                const sessEpoch = Number((localSess && localSess.authEpoch) || 1);
                // Preserve supplier module collections managed in dedicated Firestore collections
                payload.suppliers = Array.isArray(state.suppliers) ? state.suppliers : [];
                payload.supplierQuotes = Array.isArray(state.supplierQuotes) ? state.supplierQuotes : [];
                payload.customPartRequests = Array.isArray(state.customPartRequests) ? state.customPartRequests : [];
                payload.hotelProfiles = (state.hotelProfiles && typeof state.hotelProfiles === 'object') ? state.hotelProfiles : {};
                payload.supplierCart = Array.isArray(state.supplierCart) ? state.supplierCart : [];
                state = payload;
                try { window.state = state; } catch (e) {}
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
                if (localSess && localSess.role === 'admin' && remoteEpoch > sessEpoch) {
                  isApplyingRemoteState = false;
                  clearPersistentSession();
                  currentRole = 'welcome';
                  initStandaloneAppLoginView();
                  showToast('تم تغيير كلمة مرور الإدارة — تم تسجيل الخروج تلقائياً لحماية الحساب', true);
                  return;
                }
                updateNotificationBell();
                checkAndAlertNewRequestsForStaff();
                refreshActiveViewAfterSync();
                isApplyingRemoteState = false;
              }
            }
          } else if (!isApplyingRemoteState) {
            pushStateToFirestore();
          }
          if (statusEl) statusEl.textContent = 'المزامنة السحابية الحية نشطة (Firebase Firestore) ✅';
        }, (err) => {
          if (statusEl) statusEl.textContent = 'تنبيه السحابة: تحقق من قواعد Firestore (' + err.code + ')';
        });

        try { window.firestoreDb = firestoreDb; } catch (e) {}
        try {
          if (rawConfig && typeof rawConfig === 'string') {
            localStorage.setItem('alwateen_firebase_config_v1', rawConfig);
          } else if (rawConfig && typeof rawConfig === 'object') {
            localStorage.setItem('alwateen_firebase_config_v1', JSON.stringify(rawConfig));
          }
        } catch (e) {}
        try {
          if (typeof window.onFirestoreReady === 'function') {
            window.onFirestoreReady(firestoreDb, auth, rawConfig);
          }
        } catch (e) { console.warn('onFirestoreReady error:', e); }
      };

      if (auth) {
        if (auth.currentUser) {
          attachListener();
        } else {
          auth.signInAnonymously().then(() => {
            attachListener();
          }).catch((authErr) => {
            if (statusEl) statusEl.textContent = 'فعّل Anonymous Auth في Firebase (' + authErr.code + ')';
          });
        }
      } else {
        attachListener();
      }
    } catch (err) {
      if (statusEl) statusEl.textContent = 'خطأ في تهيئة Firebase: ' + err.message;
    }
  }

  const _lastMirroredAssetSig = {};
  function mirrorScalableSubcollections(cleanPayload, fullAssetsList) {
    // Dual-write settings, hotels, and changed assets into dedicated Firestore collections (100% backward-compatible)
    if (!firestoreDb || !cleanPayload) return;
    try {
      const settingsRef = firestoreDb.collection('cmms_sync').doc('settings');
      settingsRef.set({
        adminAuth: cleanPayload.adminAuth || {},
        footerCompanyAfter: cleanPayload.footerCompanyAfter || '',
        baseUrl: cleanPayload.baseUrl || '',
        updatedAt: cleanPayload.updatedAt
      }, { merge: true }).catch(() => {});

      const hotelCount = Array.isArray(cleanPayload.hotels) ? cleanPayload.hotels.length : 0;
      if (hotelCount > 0 && hotelCount <= 400) {
        const hBatch = firestoreDb.batch();
        let hOps = 0;
        cleanPayload.hotels.forEach(h => {
          if (!h || !h.id) return;
          hBatch.set(firestoreDb.collection('hotels').doc(String(h.id)), { ...h, updatedAt: cleanPayload.updatedAt }, { merge: true });
          hOps++;
        });
        if (hOps > 0) hBatch.commit().catch(() => {});
      }

      // Mirror ONLY changed assets in chunks of 400 to minimize Spark writes & never hit 1MB main_state ceiling
      const assetsToMirror = Array.isArray(fullAssetsList) ? fullAssetsList : (Array.isArray(cleanPayload.assets) ? cleanPayload.assets : []);
      const changed = [];
      assetsToMirror.forEach(a => {
        if (!a || !a.id) return;
        const sig = JSON.stringify(a);
        if (_lastMirroredAssetSig[a.id] !== sig) {
          _lastMirroredAssetSig[a.id] = sig;
          changed.push(a);
        }
      });
      for (let i = 0; i < changed.length; i += 400) {
        const chunk = changed.slice(i, i + 400);
        const aBatch = firestoreDb.batch();
        chunk.forEach(a => {
          aBatch.set(firestoreDb.collection('assets').doc(String(a.id)), { ...a, deleted: false, updatedAt: cleanPayload.updatedAt }, { merge: true });
        });
        aBatch.commit().catch((err) => console.warn('assets mirror skipped:', err && err.code));
      }
    } catch (e) {}
  }

  function pushStateToFirestore(immediate = false) {
    if (!firestoreDb || isApplyingRemoteState) return;
    clearTimeout(firestorePushTimer);
    const executePush = () => {
      if (!firestoreDb || isApplyingRemoteState) return;
      try {
        const nowIso = new Date().toISOString();
        state.updatedAt = nowIso;
        const cleanPayload = JSON.parse(JSON.stringify({
          adminAuth: state.adminAuth,
          footerCompanyAfter: state.footerCompanyAfter,
          baseUrl: state.baseUrl,
          hotels: state.hotels,
          assets: state.assets,
          updatedAt: nowIso
        }));
        if (Array.isArray(cleanPayload.hotels)) {
          cleanPayload.hotels.forEach(h => {
            delete h.techPinPlain;
            delete h.respPinPlain;
            delete h.mgmtPinPlain;
          });
        }
        if (cleanPayload.adminAuth) {
          delete cleanPayload.adminAuth.password;
        }
        const serialized = JSON.stringify(cleanPayload);
        const approxBytes = typeof Blob !== 'undefined' ? new Blob([serialized]).size : serialized.length;
        const fullAssetsSnapshot = Array.isArray(cleanPayload.assets) ? JSON.parse(JSON.stringify(cleanPayload.assets)) : [];
        let docToWrite = cleanPayload;
        if (approxBytes > 850 * 1024) {
          // Auto-split mode: keep lightweight asset index in main_state and full specs/logs/requests in dedicated `assets` collection
          docToWrite = {
            ...cleanPayload,
            assetsSplitMode: true,
            assets: fullAssetsSnapshot.map(a => ({
              id: a.id, hotelId: a.hotelId, code: a.code, name: a.name,
              category: a.category, section: a.section, status: a.status
            }))
          };
          console.info('CMMS auto-split active for main_state:', Math.round(approxBytes / 1024), 'KB -> full assets stored in /assets collection');
        }
        lastSyncedSignature = JSON.stringify({
          hotels: cleanPayload.hotels,
          assets: cleanPayload.assets,
          baseUrl: cleanPayload.baseUrl,
          footerCompanyAfter: cleanPayload.footerCompanyAfter
        });
        const doWrite = () => {
          return firestoreDb.collection(FIRESTORE_DOC_PATH[0]).doc(FIRESTORE_DOC_PATH[1]).set(docToWrite).then(() => {
            mirrorScalableSubcollections(cleanPayload, fullAssetsSnapshot);
          }).catch((err) => {
            console.warn('Firestore write error:', err);
            const code = (err && (err.code || err.message)) || 'unknown';
            const statusEl = document.getElementById('cloud-status-text');
            if (statusEl) statusEl.textContent = 'خطأ مزامنة السحابة: ' + code;
            if (typeof showToast === 'function') {
              showToast('فشلت المزامنة السحابية (' + code + ')', true);
            }
          });
        };
        const fbAuth = (firestoreDb.app && typeof firestoreDb.app.auth === 'function') ? firestoreDb.app.auth() : null;
        if (fbAuth && !fbAuth.currentUser) {
          fbAuth.signInAnonymously().then(doWrite).catch((authErr) => {
            console.warn('Anonymous auth before write failed:', authErr);
            if (typeof showToast === 'function') {
              showToast('تعذر المصادقة للمزامنة السحابية: ' + ((authErr && authErr.code) || ''), true);
            }
          });
        } else {
          doWrite();
        }
      } catch (e) {}
    };
    if (immediate) {
      executePush();
    } else {
      firestorePushTimer = setTimeout(executePush, FIRESTORE_PUSH_DEBOUNCE_MS);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('تنبيه: مساحة التخزين المحلية ممتلئة بسبب حجم الصور', true);
    }
    renderFooterTexts();
    updateNotificationBell();
    checkAndAlertNewRequestsForStaff();
    if (currentRole && currentRole !== 'welcome' && currentRole !== 'visitor') {
      savePersistentSession(currentRole, currentHotelId, currentAssetId);
    }
    pushStateToFirestore();
  }

  function showToast(msg, isError = false) {
    const el = document.getElementById('toast-box');
    el.textContent = msg;
    el.style.background = isError ? '#ef4444' : '#10b981';
    el.classList.remove('hidden');
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
  }

  function openModal(id) { document.getElementById(id).classList.add('open'); }
  function closeModal(id) { document.getElementById(id).classList.remove('open'); }

  function getStatusBadgeHtml(status) {
    if (status === 'operational') return `<span class="badge badge-operational">${t('statusOp')}</span>`;
    if (status === 'maintenance') return `<span class="badge badge-maintenance">${t('statusMaint')}</span>`;
    return `<span class="badge badge-broken">${t('statusBroken')}</span>`;
  }

  function getStatusText(status) {
    if (status === 'operational') return t('statusOpPlain');
    if (status === 'maintenance') return t('statusMaintPlain');
    return t('statusBrokenPlain');
  }

  /* ================= MINIATURE PREVIEW & ≤150KB AUTO COMPRESSION ================= */
  function renderMiniPreview(inputId, previewBoxId, fallbackEmoji) {
    const box = document.getElementById(previewBoxId);
    const val = sanitizeImageUrl(document.getElementById(inputId)?.value || '');
    if (!box) return;
    if (val) {
      box.innerHTML = `<img src="${escapeHtml(val)}" alt="معاينة">`;
    } else {
      box.textContent = fallbackEmoji || '🖼️';
    }
  }

  function estimateDataUrlBytes(dataUrl) {
    const base64Part = (dataUrl || '').split(',')[1] || '';
    return Math.ceil((base64Part.length * 3) / 4);
  }

  function compressImageTo150KB(img, callback) {
    let maxDim = 900;
    let quality = 0.82;
    let attempts = 0;

    function encodeStep() {
      attempts++;
      const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round((img.width || 300) * ratio));
      canvas.height = Math.max(1, Math.round((img.height || 300) * ratio));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      let dataUrl = canvas.toDataURL('image/jpeg', quality);
      if (estimateDataUrlBytes(dataUrl) > MAX_IMAGE_BYTES && attempts < 10) {
        if (quality > 0.35) {
          quality = Math.max(0.32, +(quality - 0.12).toFixed(2));
        } else {
          maxDim = Math.max(240, Math.round(maxDim * 0.75));
          quality = 0.72;
        }
        encodeStep();
        return;
      }
      callback(dataUrl, estimateDataUrlBytes(dataUrl));
    }

    encodeStep();
  }

  async function tryUploadToFirebaseStorage(dataUrl) {
    try {
      const app = getUnifiedFirebaseApp();
      if (!app || typeof firebase === 'undefined' || !firebase.storage) return '';
      const storageRef = app.storage().ref().child('cmms_uploads/img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7) + '.jpg');
      await storageRef.putString(dataUrl, 'data_url');
      return await storageRef.getDownloadURL();
    } catch (e) {
      return '';
    }
  }

  function handleImageFileUpload(inputEl, targetInputId, previewBoxId = '', fallbackEmoji = '🖼️') {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        compressImageTo150KB(img, async (compressedUrl, byteSize) => {
          const target = document.getElementById(targetInputId);
          let finalUrl = compressedUrl;
          const cloudUrl = await tryUploadToFirebaseStorage(compressedUrl);
          if (cloudUrl) finalUrl = cloudUrl;
          if (target) target.value = finalUrl;
          if (previewBoxId) renderMiniPreview(targetInputId, previewBoxId, fallbackEmoji);
          const kb = Math.max(1, Math.round(byteSize / 1024));
          showToast(cloudUrl ? `تم رفع الصورة للسحابة بنجاح (${kb} KB) ☁️` : `تم ضغط الصورة تلقائياً (${kb} KB)`);
        });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }


  /* ================= LOCKED QR SCANNER & SINGLE-MACHINE MAINTENANCE REQUEST ================= */
  let qrCameraStream = null;
  let qrScanRafId = null;
  let qrBarcodeDetector = null;
  let lockedQrAssetId = '';

  function renderLockedQrMachineCard() {
    const card = document.getElementById('qr-scanned-machine-card');
    if (!card) return;
    const asset = lockedQrAssetId ? state.assets.find(a => a.id === lockedQrAssetId) : null;
    if (!asset) {
      card.classList.add('hidden');
      return;
    }

    card.classList.remove('hidden');
    document.getElementById('qr-card-asset-name').textContent = asset.name;
    document.getElementById('qr-card-asset-code').textContent = `${t('codePrefix')} ${asset.code}`;
    document.getElementById('qr-card-asset-meta').textContent =
      `${t('deptPrefix')} ${asset.dept || '-'} • ${t('modelPrefix')} ${asset.model || '-'}`;
    document.getElementById('qr-card-asset-extra').textContent =
      `${t('mSerial')} ${asset.serial || '-'} • ${t('mPower')} ${asset.power || '-'}`;

    const imgEl = document.getElementById('qr-card-asset-img');
    const emojiEl = document.getElementById('qr-card-asset-emoji');
    const safeImg = sanitizeImageUrl(asset.image);
    if (safeImg) {
      imgEl.src = safeImg;
      imgEl.classList.remove('hidden');
      emojiEl.classList.add('hidden');
    } else {
      imgEl.classList.add('hidden');
      emojiEl.classList.remove('hidden');
    }

    setBadgeElementStatus(document.getElementById('qr-card-asset-status'), asset.status);
  }

  function clearScannedQrMachine() {
    lockedQrAssetId = '';
    visitorQrScannedAssetId = '';
    renderLockedQrMachineCard();
    showToast('تم إلغاء تحديد المعدة الممسوحة');
  }

  function resolveAssetFromQrPayload(rawText) {
    const txt = String(rawText || '').trim();
    if (!txt) return null;

    try {
      const urlObj = new URL(txt, window.location.origin);
      const qAsset = urlObj.searchParams.get('asset');
      if (qAsset) {
        const byId = state.assets.find(a => a.id === qAsset);
        if (byId) return byId;
      }
    } catch (e) {}

    const matchParam = txt.match(/[?&]asset=([^&#]+)/i);
    if (matchParam && matchParam[1]) {
      const decodedId = decodeURIComponent(matchParam[1]);
      const byParamId = state.assets.find(a => a.id === decodedId);
      if (byParamId) return byParamId;
    }

    const lower = txt.toLowerCase();
    return state.assets.find(a =>
      String(a.id || '').toLowerCase() === lower ||
      String(a.code || '').toLowerCase() === lower
    ) || null;
  }

  function handleDecodedQrValue(rawText) {
    const matched = resolveAssetFromQrPayload(rawText);
    if (!matched) {
      showToast('لم يتم التعرف على معدة مطابقة لهذا الباركود', true);
      return false;
    }
    lockedQrAssetId = matched.id;
    visitorQrScannedAssetId = matched.id;
    currentAssetId = matched.id;
    currentHotelId = matched.hotelId;
    closeCameraQrModal();
    initStandaloneAppLoginView();
    showToast(`تم تحديد المعدة: ${matched.name} (${matched.code})`);
    return true;
  }

  async function startCameraQrStream() {
    const video = document.getElementById('qr-camera-video');
    const statusEl = document.getElementById('qr-camera-status');
    stopCameraQrStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.textContent = 'الكاميرا المباشرة غير متاحة في هذا المتصفح — استخدم زر التقاط الصورة أو أدخل الكود.';
      }
      return;
    }

    try {
      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.textContent = 'جاري فتح الكاميرا...';
      }
      qrCameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      if (!video) return;
      video.srcObject = qrCameraStream;
      video.style.display = 'block';
      if (statusEl) statusEl.style.display = 'none';
      await video.play().catch(() => {});

      if ('BarcodeDetector' in window) {
        try {
          qrBarcodeDetector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13', 'data_matrix'] });
        } catch (e) {
          qrBarcodeDetector = null;
        }
      }

      const tickScan = async () => {
        if (!qrCameraStream || !video || video.readyState < 2) {
          qrScanRafId = requestAnimationFrame(tickScan);
          return;
        }
        if (qrBarcodeDetector) {
          try {
            const barcodes = await qrBarcodeDetector.detect(video);
            if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
              handleDecodedQrValue(barcodes[0].rawValue);
              return;
            }
          } catch (e) {}
        }
        qrScanRafId = requestAnimationFrame(tickScan);
      };
      qrScanRafId = requestAnimationFrame(tickScan);
    } catch (err) {
      if (statusEl) {
        statusEl.style.display = 'block';
        statusEl.textContent = 'تعذر الوصول للكاميرا مباشرة — يمكنك التقاط صورة للباركود أو إدخال الكود يدوياً.';
      }
    }
  }

  function stopCameraQrStream() {
    if (qrScanRafId) {
      cancelAnimationFrame(qrScanRafId);
      qrScanRafId = null;
    }
    if (qrCameraStream) {
      qrCameraStream.getTracks().forEach(tr => tr.stop());
      qrCameraStream = null;
    }
    const video = document.getElementById('qr-camera-video');
    if (video) {
      video.pause();
      video.srcObject = null;
      video.style.display = 'none';
    }
  }

  function openCameraQrScannerModal() {
    const manualInp = document.getElementById('qr-manual-code-input');
    if (manualInp) manualInp.value = '';
    openModal('modal-camera-qr');
    startCameraQrStream();
  }

  function restartCameraQrStream() {
    startCameraQrStream();
  }

  function closeCameraQrModal() {
    stopCameraQrStream();
    closeModal('modal-camera-qr');
  }

  async function handleQrImageFileScan(inputEl) {
    const file = inputEl.files && inputEl.files[0];
    if (!file) return;
    if ('BarcodeDetector' in window) {
      try {
        const bitmap = await createImageBitmap(file);
        const detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13', 'data_matrix'] });
        const codes = await detector.detect(bitmap);
        if (codes && codes.length > 0 && codes[0].rawValue) {
          handleDecodedQrValue(codes[0].rawValue);
          inputEl.value = '';
          return;
        }
      } catch (e) {}
    }
    showToast('لم يتم التعرف على باركود في الصورة — أدخل كود المعدة يدوياً بالأسفل', true);
    inputEl.value = '';
  }

  function applyManualQrInput() {
    const val = document.getElementById('qr-manual-code-input')?.value || '';
    handleDecodedQrValue(val);
  }

  function openScannedQrMaintModal() {
    const asset = lockedQrAssetId ? state.assets.find(a => a.id === lockedQrAssetId) : null;
    if (!asset) {
      showToast('يرجى مسح باركود المعدة أولاً', true);
      return;
    }
    const hotel = state.hotels.find(h => h.id === asset.hotelId);
    document.getElementById('qr-req-asset-banner').textContent =
      `${asset.name} (${asset.code}) — ${hotel ? hotel.name : ''}`;
    document.getElementById('qr-maint-desc').value = '';
    openModal('modal-qr-maint-req');
  }

  function submitScannedQrMaintenanceRequest() {
    const asset = lockedQrAssetId ? state.assets.find(a => a.id === lockedQrAssetId) : null;
    if (!asset) return;
    const sender = document.getElementById('qr-maint-sender').value.trim() || 'موظف المطبخ';
    const desc = document.getElementById('qr-maint-desc').value.trim();
    if (!desc) {
      showToast(t('toastNeedDesc'), true);
      return;
    }

    asset.requests = asset.requests || [];
    asset.requests.unshift({
      id: 'REQ-' + Date.now(),
      type: 'maintenance',
      title: 'بلاغ عطل / طلب صيانة (عبر مسح QR)',
      detail: desc,
      sender,
      date: new Date().toLocaleString('ar-EG'),
      status: 'pending'
    });
    document.getElementById('qr-maint-desc').value = '';
    saveState();
    closeModal('modal-qr-maint-req');
    showToast(t('toastMaintReqSent'));
  }

  /* ================= DEFAULT CENTERED COMPANY LOGIN VIEW ================= */
  function findHotelByCodeOrId(codeInput) {
    const clean = String(codeInput || '').trim().toLowerCase();
    if (!clean) return null;
    return state.hotels.find(h =>
      String(h.hotelCode || '').trim().toLowerCase() === clean ||
      String(h.id || '').trim().toLowerCase() === clean
    ) || null;
  }

  function initStandaloneAppLoginView() {
    applyLanguageTexts();
    document.getElementById('main-topbar').classList.add('hidden');
    document.getElementById('view-welcome').classList.add('hidden');
    document.getElementById('view-sections')?.classList.add('hidden');
    document.getElementById('view-machine').classList.add('hidden');
    document.getElementById('view-admin').classList.add('hidden');
    document.getElementById('view-app-login').classList.remove('hidden');

    const primaryHotel = state.hotels.find(h => h.id === currentHotelId) || state.hotels[0];
    const compName = primaryHotel?.companyName || 'شركة الوتين للصيانة';
    const compLogo = primaryHotel?.companyLogo || '';

    document.getElementById('app-login-company-name').textContent = compName;
    const logoBox = document.getElementById('app-login-company-logo');
    const safeCompLogo = sanitizeImageUrl(compLogo);
    logoBox.innerHTML = safeCompLogo ? `<img src="${escapeHtml(safeCompLogo)}" alt="شعار الشركة">` : 'شركة';

    const dl = document.getElementById('app-hotels-datalist');
    dl.innerHTML = state.hotels.map(h => `<option value="${escapeHtml(h.hotelCode || h.id)}">${escapeHtml(h.name)}</option>`).join('');

    const codeInput = document.getElementById('app-hotel-code-input');
    if (!codeInput.value.trim() && primaryHotel) {
      codeInput.value = primaryHotel.hotelCode || primaryHotel.id;
    }
    selectAppLoginRole(selectedAppRole === 'admin' ? 'technician' : selectedAppRole);
    onAppHotelCodeInput();
    renderLockedQrMachineCard();
  }

  function selectAppLoginRole(role) {
    selectedAppRole = role === 'admin' ? 'technician' : role;
    ['technician', 'responsible', 'hotel_admin'].forEach(r => {
      const btn = document.getElementById('app-role-btn-' + r);
      if (btn) btn.className = r === selectedAppRole ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
    });
    document.getElementById('app-hotel-fields-box').classList.remove('hidden');
    document.getElementById('app-login-error').style.display = 'none';
  }

  function onAppHotelCodeInput() {
    const rawVal = document.getElementById('app-hotel-code-input').value;
    const matched = findHotelByCodeOrId(rawVal);
    const badgeEl = document.getElementById('app-hotel-matched-name');
    if (matched) {
      currentHotelId = matched.id;
      badgeEl.textContent = `${matched.name} (${matched.hotelCode || matched.id})`;
      badgeEl.className = 'badge badge-operational';
    } else {
      badgeEl.textContent = t('hotelNotFound');
      badgeEl.className = 'badge badge-broken';
    }
  }

  async function submitAppLogin() {
    const errEl = document.getElementById('app-login-error');
    const remember = document.getElementById('app-remember-me')?.checked;

    const hotel = findHotelByCodeOrId(document.getElementById('app-hotel-code-input').value);
    const pin = document.getElementById('app-hotel-pin-input').value.trim();
    if (!hotel) {
      errEl.style.display = 'block';
      return;
    }

    const targetPin = selectedAppRole === 'technician'
      ? hotel.techPin
      : (selectedAppRole === 'hotel_admin' ? hotel.mgmtPin : hotel.respPin);

    const ok = await verifySecretMatch(pin, targetPin);
    if (!ok) {
      errEl.style.display = 'block';
      return;
    }

    errEl.style.display = 'none';
    document.getElementById('app-hotel-pin-input').value = '';
    currentHotelId = hotel.id;
    currentRole = selectedAppRole;

    const hotelAssets = state.assets.filter(a => a.hotelId === hotel.id);
    if (!hotelAssets.some(a => a.id === currentAssetId)) {
      currentAssetId = hotelAssets[0]?.id || '';
    }

    if (remember) savePersistentSession(currentRole, currentHotelId, currentAssetId);
    requestBrowserNotificationPermissionIfNeeded();

    openHotelSectionsView(currentHotelId);
  }

  function openQrWelcomeFromApp() {
    document.getElementById('view-app-login').classList.add('hidden');
    goToWelcomePortal();
  }

  function backToCompanyCodeLogin() {
    currentRole = 'welcome';
    initStandaloneAppLoginView();
  }

  /* ================= WELCOME PORTAL (QR SCAN LANDING) ================= */
  function initWelcomePortal() {
    applyLanguageTexts();
    document.getElementById('view-app-login').classList.add('hidden');
    const hotelSel = document.getElementById('welcome-hotel-select');
    hotelSel.innerHTML = state.hotels.map(h => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('');
    if (!state.hotels.some(h => h.id === currentHotelId) && state.hotels.length) {
      currentHotelId = state.hotels[0].id;
    }
    hotelSel.value = currentHotelId;
    onWelcomeHotelChange(false);
  }

  function onWelcomeHotelChange(resetAsset = true) {
    currentHotelId = document.getElementById('welcome-hotel-select').value;
    const hotel = state.hotels.find(h => h.id === currentHotelId) || state.hotels[0];
    if (!hotel) return;

    document.getElementById('welcome-company-name').textContent = hotel.companyName || 'شركة الوتين للصيانة';
    document.getElementById('welcome-hotel-name').textContent = hotel.name;
    document.getElementById('welcome-hotel-city').textContent = hotel.city || '';
    document.getElementById('welcome-custom-msg').textContent = hotel.welcomeMsg || '';

    const compLogo = document.getElementById('welcome-company-logo');
    const safeWCompLogo = sanitizeImageUrl(hotel.companyLogo);
    compLogo.innerHTML = safeWCompLogo ? `<img src="${escapeHtml(safeWCompLogo)}" alt="شعار الشركة">` : 'شركة';

    const hotelLogo = document.getElementById('welcome-hotel-logo');
    const safeWHotelLogo = sanitizeImageUrl(hotel.hotelLogo);
    hotelLogo.innerHTML = safeWHotelLogo ? `<img src="${escapeHtml(safeWHotelLogo)}" alt="شعار الفندق">` : 'فندق';

    const hotelAssets = state.assets.filter(a => a.hotelId === hotel.id);
    const assetSel = document.getElementById('welcome-asset-select');
    if (hotelAssets.length) {
      assetSel.innerHTML = hotelAssets.map(a => `<option value="${a.id}">${escapeHtml(a.name)} (${escapeHtml(a.code)})</option>`).join('');
      if (resetAsset || !hotelAssets.some(a => a.id === currentAssetId)) {
        currentAssetId = hotelAssets[0].id;
      }
      assetSel.value = currentAssetId;
    } else {
      assetSel.innerHTML = `<option value="">${t('noAssets')}</option>`;
      currentAssetId = '';
    }
    onWelcomeAssetChange();
  }

  function onWelcomeAssetChange() {
    currentAssetId = document.getElementById('welcome-asset-select').value;
    const asset = state.assets.find(a => a.id === currentAssetId);
    const imgEl = document.getElementById('welcome-asset-img');
    const emojiEl = document.getElementById('welcome-asset-emoji');

    if (asset) {
      document.getElementById('welcome-asset-title').textContent = asset.name;
      document.getElementById('welcome-asset-code-label').textContent = `${t('codePrefix')} ${escapeHtml(asset.code)}`;
      document.getElementById('welcome-asset-meta-label').textContent =
        `${t('modelPrefix')} ${escapeHtml(asset.model || '-')} • ${t('deptPrefix')} ${escapeHtml(asset.dept || '-')}`;

      const safeWAssetImg = sanitizeImageUrl(asset.image);
      if (safeWAssetImg) {
        imgEl.src = safeWAssetImg;
        imgEl.classList.remove('hidden');
        emojiEl.classList.add('hidden');
      } else {
        imgEl.classList.add('hidden');
        emojiEl.classList.remove('hidden');
      }

      setBadgeElementStatus(document.getElementById('welcome-asset-status-badge'), asset.status);
    } else {
      document.getElementById('welcome-asset-title').textContent = t('noAssetSelected');
      document.getElementById('welcome-asset-code-label').textContent = `${t('codePrefix')} -`;
      document.getElementById('welcome-asset-meta-label').textContent = '-';
      imgEl.classList.add('hidden');
      emojiEl.classList.remove('hidden');
    }
    syncVisitorQrAccessState();
  }

  function syncVisitorQrAccessState() {
    const visitorBtn = document.getElementById('btn-enter-visitor');
    const hasScannedMachineQr = Boolean(
      visitorQrScannedAssetId && state.assets.some(a => a.id === visitorQrScannedAssetId)
    );
    if (visitorBtn) {
      visitorBtn.disabled = !hasScannedMachineQr;
      visitorBtn.style.opacity = hasScannedMachineQr ? '1' : '0.5';
      visitorBtn.style.cursor = hasScannedMachineQr ? 'pointer' : 'not-allowed';
    }
  }

  function selectPinRole(role) {
    selectedPinRole = role;
    document.getElementById('btn-select-tech').className = role === 'technician' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
    document.getElementById('btn-select-resp').className = role === 'responsible' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
    document.getElementById('btn-select-mgmt').className = role === 'hotel_admin' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
    document.getElementById('pin-error-msg').style.display = 'none';
  }

  function enterAsVisitor() {
    const scannedAsset = visitorQrScannedAssetId
      ? state.assets.find(a => a.id === visitorQrScannedAssetId)
      : null;
    if (!scannedAsset) {
      showToast(t('visitorQrRequiredError'), true);
      return;
    }
    currentHotelId = scannedAsset.hotelId;
    currentAssetId = scannedAsset.id;
    currentRole = 'visitor';
    openMachineWorkspace();
  }

  async function verifyStaffPin() {
    const pin = document.getElementById('pin-input-field').value.trim();
    const hotel = state.hotels.find(h => h.id === currentHotelId);
    const errEl = document.getElementById('pin-error-msg');
    if (!hotel) return;

    const targetPin = selectedPinRole === 'technician'
      ? hotel.techPin
      : (selectedPinRole === 'hotel_admin' ? hotel.mgmtPin : hotel.respPin);

    const ok = await verifySecretMatch(pin, targetPin);
    if (ok) {
      errEl.style.display = 'none';
      document.getElementById('pin-input-field').value = '';
      currentRole = selectedPinRole;
      const remember = document.getElementById('portal-remember-me')?.checked;
      if (remember) savePersistentSession(currentRole, currentHotelId, currentAssetId);
      if (currentRole === 'technician' || currentRole === 'responsible' || currentRole === 'hotel_admin') {
        requestBrowserNotificationPermissionIfNeeded();
      }
      if (!currentAssetId) {
        const firstAsset = state.assets.find(a => a.hotelId === hotel.id);
        if (firstAsset) currentAssetId = firstAsset.id;
      }
      if (!currentAssetId && (currentRole === 'responsible' || currentRole === 'hotel_admin')) {
        openHotelSummaryReport();
        return;
      }
      openMachineWorkspace();
    } else {
      errEl.style.display = 'block';
    }
  }

  function goToWelcomePortal() {
    currentRole = 'welcome';
    document.getElementById('main-topbar').classList.add('hidden');
    document.getElementById('view-sections')?.classList.add('hidden');
    document.getElementById('view-machine').classList.add('hidden');
    document.getElementById('view-admin').classList.add('hidden');
    document.getElementById('view-app-login').classList.add('hidden');
    document.getElementById('view-welcome').classList.remove('hidden');
    document.getElementById('bell-dropdown-menu').classList.add('hidden');
    initWelcomePortal();
  }

  function logoutPersistentSession() {
    clearPersistentSession();
    try {
      const fbAuth = getFirebaseAuthInstance();
      if (fbAuth && fbAuth.currentUser) fbAuth.signOut().catch(() => {});
    } catch (e) {}
    currentRole = 'welcome';
    initStandaloneAppLoginView();
  }

  /* ================= TOPBAR & NOTIFICATION BELL ================= */
  function updateTopbar() {
    applyLanguageTexts();
    const topbar = document.getElementById('main-topbar');
    topbar.classList.remove('hidden');
    const hotel = state.hotels.find(h => h.id === currentHotelId) || state.hotels[0];

    document.getElementById('topbar-company-name').textContent = hotel?.companyName || 'شركة الوتين للصيانة';
    document.getElementById('topbar-hotel-name').textContent = currentRole === 'admin' ? t('roleAdmin') : (hotel?.name || '');

    const compLogoEl = document.getElementById('topbar-company-logo');
    if (compLogoEl) {
      const safeTbComp = sanitizeImageUrl(hotel?.companyLogo);
      compLogoEl.innerHTML = safeTbComp ? `<img src="${escapeHtml(safeTbComp)}" alt="شعار الشركة">` : 'شركة';
    }

    const logoEl = document.getElementById('topbar-hotel-logo');
    const safeTbHotel = sanitizeImageUrl(hotel?.hotelLogo);
    logoEl.innerHTML = safeTbHotel ? `<img src="${escapeHtml(safeTbHotel)}" alt="شعار الفندق">` : (currentRole === 'admin' ? '👑' : 'فندق');

    const roleNames = {
      visitor: t('roleVisitor'),
      technician: t('roleTech'),
      responsible: t('roleResp'),
      hotel_admin: t('roleHotelAdmin'),
      admin: t('roleAdmin')
    };
    document.getElementById('role-badge').textContent = roleNames[currentRole] || '';

    document.getElementById('btn-hotel-mgmt-settings').classList.toggle('hidden', currentRole !== 'hotel_admin');

    const canSeeSummary = currentRole === 'responsible' || currentRole === 'hotel_admin' || currentRole === 'admin';
    document.getElementById('btn-hotel-summary-report').classList.toggle('hidden', !canSeeSummary);

    const canSeeBell = currentRole === 'technician' || currentRole === 'responsible' || currentRole === 'hotel_admin' || currentRole === 'admin';
    const bellBox = document.getElementById('notification-bell-box');
    if (canSeeBell) {
      bellBox.classList.remove('hidden');
      updateNotificationBell();
    } else {
      bellBox.classList.add('hidden');
    }
  }

  function getPendingNotifications() {
    const items = [];
    state.assets.forEach(asset => {
      if ((currentRole === 'technician' || currentRole === 'responsible' || currentRole === 'hotel_admin') && asset.hotelId !== currentHotelId) return;
      const hotel = state.hotels.find(h => h.id === asset.hotelId);
      (asset.requests || []).forEach(req => {
        if (req.status === 'pending') {
          items.push({
            hotelId: asset.hotelId,
            hotelName: hotel ? hotel.name : '',
            assetId: asset.id,
            assetName: asset.name,
            assetCode: asset.code,
            req
          });
        }
      });
    });
    return items;
  }

  function updateNotificationBell() {
    const items = getPendingNotifications();
    const badge = document.getElementById('bell-count-badge');
    const btn = document.getElementById('bell-trigger-btn');
    const listEl = document.getElementById('bell-items-list');
    const subEl = document.getElementById('bell-subtitle');

    if (subEl) subEl.textContent = currentRole === 'admin' ? t('bellAllHotels') : t('bellCurrentHotel');

    if (items.length > 0) {
      badge.textContent = items.length;
      badge.classList.remove('hidden');
      btn.classList.add('bell-ringing');
    } else {
      badge.classList.add('hidden');
      btn.classList.remove('bell-ringing');
    }

    if (!listEl) return;
    if (items.length === 0) {
      listEl.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:0.84rem;">${t('bellEmpty')}</div>`;
    } else {
      listEl.innerHTML = items.map(item => `
        <div onclick="jumpToRequest('${escapeHtml(item.hotelId)}', '${escapeHtml(item.assetId)}')" style="padding:10px;border-radius:10px;background:#0f172a;border:1px solid #24324d;margin-bottom:7px;cursor:pointer;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">
            <span style="font-size:0.74rem;font-weight:800;color:${item.req.type === 'part' ? '#34d399' : '#fbbf24'};">
              ${item.req.type === 'part' ? t('partReqBadge') : t('maintReqBadge')}
            </span>
            <span style="font-size:0.72rem;color:var(--text-muted);">${escapeHtml(item.assetCode)}</span>
          </div>
          <div style="font-weight:800;font-size:0.84rem;">${escapeHtml(item.assetName)}</div>
          <div style="font-size:0.78rem;color:#cbd5e1;">${escapeHtml(item.req.title)}</div>
          <div style="font-size:0.72rem;color:var(--primary);margin-top:3px;">🏨 ${escapeHtml(item.hotelName)}</div>
        </div>
      `).join('');
    }
  }

  function toggleBellDropdown(e) {
    e.stopPropagation();
    requestBrowserNotificationPermissionIfNeeded();
    document.getElementById('bell-dropdown-menu').classList.toggle('hidden');
  }

  document.addEventListener('click', (e) => {
    const box = document.getElementById('notification-bell-box');
    if (box && !box.contains(e.target)) {
      document.getElementById('bell-dropdown-menu').classList.add('hidden');
    }
  });

  function jumpToRequest(hotelId, assetId) {
    document.getElementById('bell-dropdown-menu').classList.add('hidden');
    currentHotelId = hotelId;
    currentAssetId = assetId;
    openMachineWorkspace();
    switchMachineTab('requests');
  }

  /* ================= HOTEL ADMIN SELF-SERVICE MODAL (SINGLE HOTEL ONLY) ================= */
  function openHotelMgmtModal() {
    const hotel = state.hotels.find(h => h.id === currentHotelId);
    if (!hotel) return;
    document.getElementById('hmgmt-hotel-banner').textContent = `${escapeHtml(hotel.name)} (${hotel.hotelCode || hotel.id})`;
    document.getElementById('hmgmt-hotel-logo').value = hotel.hotelLogo || '';
    renderMiniPreview('hmgmt-hotel-logo', 'prev-hmgmt-logo', '🏨');
    document.getElementById('hmgmt-tech-pin').value = '';
    document.getElementById('hmgmt-resp-pin').value = '';
    document.getElementById('hmgmt-self-pin').value = '';
    openModal('modal-hotel-mgmt');
  }

  async function saveHotelMgmtSettings() {
    const hotel = state.hotels.find(h => h.id === currentHotelId);
    if (!hotel) return;
    const newLogo = sanitizeImageUrl(document.getElementById('hmgmt-hotel-logo').value.trim());
    const techP = document.getElementById('hmgmt-tech-pin').value.trim();
    const respP = document.getElementById('hmgmt-resp-pin').value.trim();
    const mgmtP = document.getElementById('hmgmt-self-pin').value.trim();

    hotel.hotelLogo = newLogo;
    if (techP) hotel.techPin = await hashSecretAsync(techP);
    if (respP) hotel.respPin = await hashSecretAsync(respP);
    if (mgmtP) hotel.mgmtPin = await hashSecretAsync(mgmtP);
    delete hotel.techPinPlain;
    delete hotel.respPinPlain;
    delete hotel.mgmtPinPlain;

    saveState();
    updateTopbar();
    closeModal('modal-hotel-mgmt');
    showToast('تم حفظ شعار الفندق وتحديث أرقام PIN المشفرة بنجاح');
  }

  /* ================= MACHINE WORKSPACE ================= */
  function openMachineWorkspace() {
    document.getElementById('view-welcome').classList.add('hidden');
    document.getElementById('view-sections')?.classList.add('hidden');
    document.getElementById('view-admin').classList.add('hidden');
    document.getElementById('view-app-login').classList.add('hidden');
    document.getElementById('view-machine').classList.remove('hidden');
    updateTopbar();

    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    currentHotelId = asset.hotelId;
    if (currentRole && currentRole !== 'welcome' && currentRole !== 'visitor') {
      savePersistentSession(currentRole, currentHotelId, currentAssetId);
    }

    const currentHotelObj = state.hotels.find(h => h.id === currentHotelId);
    const hotelCats = ensureHotelCategories(currentHotelObj);
    const catFilterEl = document.getElementById('machine-category-filter');
    if (catFilterEl) {
      catFilterEl.innerHTML = `<option value="ALL">${t('allCategoriesLabel')} (${hotelCats.length})</option>` +
        hotelCats.map(c => `<option value="${escapeHtml(c)}">📁 ${escapeHtml(c)}</option>`).join('');
      if (currentMachineCategoryFilter !== 'ALL' && !hotelCats.includes(currentMachineCategoryFilter)) {
        currentMachineCategoryFilter = 'ALL';
      }
      catFilterEl.value = currentMachineCategoryFilter;
    }
    const hotelAssets = state.assets.filter(a => a.hotelId === currentHotelId);
    const visibleAssets = currentMachineCategoryFilter === 'ALL'
      ? hotelAssets
      : hotelAssets.filter(a => (a.category || inferAssetCategory(a)) === currentMachineCategoryFilter);
    const switcher = document.getElementById('machine-switcher');
    switcher.innerHTML = visibleAssets.map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} (${escapeHtml(a.code)})</option>`).join('');
    if (visibleAssets.some(a => a.id === asset.id)) {
      switcher.value = asset.id;
    }

    const isVisitor = currentRole === 'visitor';
    const isAdmin = currentRole === 'admin';
    const isHotelAdmin = currentRole === 'hotel_admin';
    const isTech = currentRole === 'technician';
    const canOperateMachine = isTech || currentRole === 'responsible' || isHotelAdmin || isAdmin;
    const canAddParts = isHotelAdmin || isAdmin;
    const canSubmitMaintRequest = !isTech && !isHotelAdmin;
    const canSubmitPartRequest = !isVisitor && !isTech && !isHotelAdmin;

    switcher.classList.toggle('hidden', isVisitor);
    const _cf = document.getElementById('machine-category-filter'); if (_cf) _cf.classList.toggle('hidden', isVisitor);
    document.getElementById('btn-print-machine-report').classList.toggle('hidden', isVisitor);
    document.getElementById('btn-back-to-admin').classList.toggle('hidden', !isAdmin);
    document.getElementById('btn-back-to-sections')?.classList.toggle('hidden', isVisitor);
    document.getElementById('btn-show-qr-modal').classList.toggle('hidden', !isAdmin);
    document.getElementById('admin-machine-edit-bar').classList.toggle('hidden', !isAdmin);
    document.getElementById('btn-add-part').classList.toggle('hidden', !canAddParts);
    document.getElementById('machine-status-controls').classList.toggle('hidden', !canOperateMachine);
    document.getElementById('add-log-box').classList.toggle('hidden', !canOperateMachine);
    document.getElementById('add-comment-box').classList.toggle('hidden', isVisitor);
    const maintReqCard = document.getElementById('req-maint-desc')?.closest('.card');
    if (maintReqCard) maintReqCard.classList.toggle('hidden', !canSubmitMaintRequest);
    document.getElementById('custom-part-req-box').classList.toggle('hidden', !canSubmitPartRequest);
    const reqGrid = document.getElementById('mtab-requests')?.querySelector('.grid-2');
    if (reqGrid) {
      const visibleCols = (canSubmitMaintRequest ? 1 : 0) + (canSubmitPartRequest ? 1 : 0);
      reqGrid.style.gridTemplateColumns = visibleCols === 1 ? '1fr' : '';
    }

    // Strictly hide Spare Parts & Maintenance Logs/Comments tabs for Visitor role
    document.getElementById('mtab-btn-parts').classList.toggle('hidden', isVisitor);
    document.getElementById('mtab-btn-logs').classList.toggle('hidden', isVisitor);

    renderMachineDetails(asset);

    if (isVisitor) {
      switchMachineTab('requests');
    } else {
      const activeTab = ['parts', 'requests', 'logs'].find(tab =>
        !document.getElementById(`mtab-${tab}`).classList.contains('hidden')
      ) || 'parts';
      switchMachineTab(activeTab);
    }
  }

  function switchCurrentAsset(assetId) {
    if (currentRole === 'visitor') return;
    currentAssetId = assetId;
    openMachineWorkspace();
  }

  function renderMachineDetails(asset) {
    document.getElementById('machine-name').textContent = asset.name;
    document.getElementById('machine-code').textContent = asset.code;
    document.getElementById('machine-model').textContent = asset.model || '-';
    document.getElementById('machine-dept').textContent = asset.dept || '-';
    document.getElementById('machine-serial').textContent = asset.serial || '-';
    document.getElementById('machine-power').textContent = asset.power || '-';

    const imgEl = document.getElementById('machine-img');
    const emojiEl = document.getElementById('machine-emoji');
    const safeMAssetImg = sanitizeImageUrl(asset.image);
    if (safeMAssetImg) {
      imgEl.src = safeMAssetImg;
      imgEl.classList.remove('hidden');
      emojiEl.classList.add('hidden');
    } else {
      imgEl.classList.add('hidden');
      emojiEl.classList.remove('hidden');
    }

    setBadgeElementStatus(document.getElementById('machine-status-badge'), asset.status);

    if (currentRole !== 'visitor') {
      renderSpareParts(asset);
      renderMachineLogsAndComments(asset);
      populateLogPartSelect(asset);
    } else {
      document.getElementById('parts-grid').innerHTML = '';
      document.getElementById('machine-logs-list').innerHTML = '';
      document.getElementById('machine-comments-list').innerHTML = '';
    }
    renderMachineRequests(asset);
  }

  function updateMachineStatus(newStatus) {
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    asset.status = newStatus;
    saveState();
    renderMachineDetails(asset);
    showToast(t('toastStatusUpdated'));
  }

  function switchMachineTab(tab) {
    if (currentRole === 'visitor' && (tab === 'parts' || tab === 'logs')) {
      tab = 'requests';
    }
    ['parts', 'requests', 'logs'].forEach(tabKey => {
      document.getElementById(`mtab-${tabKey}`).classList.toggle('hidden', tabKey !== tab);
      document.getElementById(`mtab-btn-${tabKey}`).classList.toggle('active', tabKey === tab);
    });
  }


  /* ================= AUTO SVG MOCKUP GENERATOR FOR SPARE PARTS ================= */
  function generatePartMockupDataUrl(partName, partNumber = '') {
    const label = String(partName || 'قطعة غيار').trim();
    const shortLabel = label.length > 26 ? label.slice(0, 26) + '…' : label;
    const code = String(partNumber || 'SPARE').trim();
    const palettes = [
      ['#0f172a', '#0ea5e9'],
      ['#0f172a', '#10b981'],
      ['#1e1b4b', '#38bdf8'],
      ['#1f2937', '#f59e0b'],
      ['#0b132b', '#6366f1']
    ];
    let hash = 0;
    for (let i = 0; i < label.length; i++) hash = ((hash << 5) - hash) + label.charCodeAt(i);
    const [bg, accent] = palettes[Math.abs(hash) % palettes.length];
    const safeTitle = escapeHtml(shortLabel);
    const safeCode = escapeHtml(code);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="#172033"/>
        </linearGradient>
      </defs>
      <rect width="320" height="200" rx="14" fill="url(#g)"/>
      <rect x="10" y="10" width="300" height="180" rx="10" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.5" stroke-dasharray="6 4"/>
      <circle cx="160" cy="68" r="28" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="2"/>
      <path d="M150 68h20M160 58v20" stroke="${accent}" stroke-width="2.5" stroke-linecap="round"/>
      <text x="160" y="126" text-anchor="middle" fill="#f8fafc" font-family="Cairo, Arial, sans-serif" font-size="16" font-weight="700">${safeTitle}</text>
      <rect x="100" y="142" width="120" height="24" rx="12" fill="${accent}" fill-opacity="0.22"/>
      <text x="160" y="159" text-anchor="middle" fill="${accent}" font-family="Cairo, Arial, sans-serif" font-size="12" font-weight="700">${safeCode}</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  /* Spare Parts */
  function renderSpareParts(asset) {
    const grid = document.getElementById('parts-grid');
    const isAdmin = currentRole === 'admin';
    const isHotelAdmin = currentRole === 'hotel_admin';
    const canRequestPart = currentRole !== 'visitor';

    if (!asset.parts || asset.parts.length === 0) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);">${t('noParts')}</div>`;
      return;
    }

    grid.innerHTML = asset.parts.map(p => {
      const safePartImg = sanitizeImageUrl(p.image);
      return `
      <div class="part-card">
        <div>
          <div class="part-thumb">
            ${safePartImg ? `<img src="${escapeHtml(safePartImg)}" alt="${escapeHtml(p.name)}">` : `<img src="${escapeHtml(generatePartMockupDataUrl(p.name, p.partNumber))}" alt="${escapeHtml(p.name)}">`}
          </div>
          <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
            <strong style="font-size:0.95rem;">${escapeHtml(p.name)}</strong>
            <span style="font-size:0.75rem;background:#1e293b;padding:2px 8px;border-radius:6px;color:#38bdf8;font-weight:800;">${escapeHtml(p.partNumber)}</span>
          </div>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:4px;">${escapeHtml(p.specs || '')}</div>
          <div style="font-size:0.82rem;margin-top:6px;font-weight:700;color:${p.stock > 0 ? '#34d399' : '#f87171'};">
            ${t('stockLabel')} ${Number(p.stock || 0)} ${t('piecesUnit')}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px;">
          ${canRequestPart ? `
            <button class="btn btn-primary btn-sm btn-block" onclick="requestExistingPart('${escapeHtml(p.id)}')">
              ${t('requestPartBtn')}
            </button>
          ` : ''}
          ${isHotelAdmin ? `
            <button class="btn btn-outline btn-sm btn-block" onclick="openPartModal('${escapeHtml(p.id)}')">🖼️ تعديل / صورة القطعة</button>
          ` : ''}
          ${isAdmin ? `
            <div style="display:flex;gap:6px;">
              <button class="btn btn-outline btn-sm" style="flex:1;" onclick="openPartModal('${escapeHtml(p.id)}')">🖼️ تغيير الصورة / تعديل</button>
              <button class="btn btn-red btn-sm" onclick="deleteSparePart('${escapeHtml(p.id)}')">🗑️</button>
            </div>
          ` : ''}
        </div>
      </div>
    `;
    }).join('');
  }

  function openPartModal(partId = '') {
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    document.getElementById('part-edit-id').value = partId;
    if (partId) {
      const p = asset.parts.find(x => x.id === partId);
      document.getElementById('modal-part-title').textContent = '✏️ تعديل قطعة الغيار وصورتها';
      document.getElementById('part-name').value = p.name;
      document.getElementById('part-number').value = p.partNumber;
      document.getElementById('part-stock').value = p.stock;
      document.getElementById('part-specs').value = p.specs || '';
      document.getElementById('part-image-url').value = p.image || '';
    } else {
      document.getElementById('modal-part-title').textContent = '➕ إضافة قطعة غيار جديدة';
      document.getElementById('part-name').value = '';
      document.getElementById('part-number').value = '';
      document.getElementById('part-stock').value = 1;
      document.getElementById('part-specs').value = '';
      document.getElementById('part-image-url').value = '';
    }
    renderMiniPreview('part-image-url', 'prev-part-img', '🔩');
    openModal('modal-part');
  }

  function saveSparePart() {
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    const editId = document.getElementById('part-edit-id').value;
    const name = document.getElementById('part-name').value.trim();
    const partNumber = document.getElementById('part-number').value.trim() || 'N/A';
    const stock = parseInt(document.getElementById('part-stock').value || '0', 10);
    const specs = document.getElementById('part-specs').value.trim();
    const image = sanitizeImageUrl(document.getElementById('part-image-url').value.trim());

    if (!name) { showToast('يرجى إدخال اسم قطعة الغيار', true); return; }

    if (editId) {
      const p = asset.parts.find(x => x.id === editId);
      if (p) Object.assign(p, { name, partNumber, stock, specs, image });
    } else {
      asset.parts.push({
        id: 'PRT-' + Date.now(),
        name, partNumber, stock, specs, image
      });
    }
    saveState();
    closeModal('modal-part');
    renderSpareParts(asset);
    showToast('تم حفظ قطعة الغيار وصورتها بنجاح');
  }

  function deleteSparePart(partId) {
    if (currentRole !== 'admin') return;
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    asset.parts = asset.parts.filter(p => p.id !== partId);
    saveState();
    renderSpareParts(asset);
    showToast('تم حذف قطعة الغيار');
  }

  function requestExistingPart(partId) {
    const asset = state.assets.find(a => a.id === currentAssetId);
    const part = asset?.parts.find(p => p.id === partId);
    if (!part) return;
    const newId = 'REQ-' + Date.now();
    const senderLabel = currentRole === 'technician'
      ? 'فني الصيانة'
      : (currentRole === 'responsible' ? 'مهندس الصيانة' : (currentRole === 'hotel_admin' ? 'إدارة الفندق' : 'الإدارة'));
    asset.requests.unshift({
      id: newId,
      type: 'part',
      title: `طلب قطعة غيار: ${part.name}`,
      detail: `رقم القطعة: ${part.partNumber} | المتوفر حالياً: ${part.stock}`,
      sender: senderLabel,
      date: new Date().toLocaleString('ar-EG'),
      status: 'pending'
    });
    saveState();
    renderMachineRequests(asset);
    showToast(t('toastPartReqSent'));
  }

  /* Requests */
  function submitMaintenanceRequest() {
    const asset = state.assets.find(a => a.id === currentAssetId);
    const sender = document.getElementById('req-maint-sender').value.trim() || 'موظف المطبخ';
    const desc = document.getElementById('req-maint-desc').value.trim();
    if (!desc) { showToast(t('toastNeedDesc'), true); return; }

    const newId = 'REQ-' + Date.now();
    asset.requests.unshift({
      id: newId,
      type: 'maintenance',
      title: 'بلاغ عطل / طلب صيانة',
      detail: desc,
      sender,
      date: new Date().toLocaleString('ar-EG'),
      status: 'pending'
    });
    document.getElementById('req-maint-desc').value = '';
    saveState();
    pushStateToFirestore(true);
    renderMachineRequests(asset);
    showToast(t('toastMaintReqSent'));
  }

  function submitCustomPartRequest() {
    const asset = state.assets.find(a => a.id === currentAssetId);
    const name = document.getElementById('req-part-name').value.trim();
    const note = document.getElementById('req-part-note').value.trim();
    if (!name) { showToast(t('toastNeedPartName'), true); return; }

    const newId = 'REQ-' + Date.now();
    const senderLabel = currentRole === 'technician'
      ? 'فني الصيانة'
      : (currentRole === 'responsible' ? 'مهندس الصيانة' : 'إدارة الفندق');
    asset.requests.unshift({
      id: newId,
      type: 'part',
      title: `طلب قطعة غيار خاصة: ${name}`,
      detail: note || 'طلب توفير قطعة غيار',
      sender: senderLabel,
      date: new Date().toLocaleString('ar-EG'),
      status: 'pending'
    });
    document.getElementById('req-part-name').value = '';
    document.getElementById('req-part-note').value = '';
    saveState();
    pushStateToFirestore(true);
    renderMachineRequests(asset);
    showToast(t('toastPartReqSent'));
  }

  function renderMachineRequests(asset) {
    const list = document.getElementById('machine-requests-list');
    const reqs = asset.requests || [];
    const pendingCount = reqs.filter(r => r.status === 'pending').length;
    document.getElementById('tab-req-count').textContent = pendingCount;

    const canAccept = currentRole === 'technician' || currentRole === 'admin';
    const isAdmin = currentRole === 'admin';

    if (reqs.length === 0) {
      list.innerHTML = `<div class="card" style="text-align:center;color:var(--text-muted);">${t('noReqs')}</div>`;
      return;
    }

    list.innerHTML = reqs.map(r => `
      <div class="card" style="padding:14px;background:#0f172a;display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
            <span class="badge ${r.status === 'pending' ? 'badge-maintenance' : (r.status === 'accepted' ? 'badge-info' : 'badge-operational')}">
              ${r.status === 'pending' ? t('reqPending') : (r.status === 'accepted' ? t('reqAcceptedBadge') : t('reqDone'))}
            </span>
            <strong style="font-size:0.95rem;">${escapeHtml(r.title)}</strong>
          </div>
          <div style="font-size:0.86rem;color:#cbd5e1;">${escapeHtml(r.detail)}</div>
          ${r.replacedPartTitle || r.resolutionSummary ? `
            <div style="margin-top:6px;padding:6px 10px;border-radius:8px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);font-size:0.82rem;color:#a7f3d0;">
              ${r.replacedPartTitle ? `<div style="font-weight:700;">🔩 ${escapeHtml(r.replacedPartTitle)}</div>` : ''}
              ${r.resolutionSummary ? `<div>${escapeHtml(r.resolutionSummary)}</div>` : ''}
              ${r.completedBy || r.completedAt ? `<div style="font-size:0.75rem;color:#6ee7b7;margin-top:2px;">${escapeHtml(r.completedBy || '')}${r.completedBy && r.completedAt ? ' • ' : ''}${escapeHtml(r.completedAt || '')}</div>` : ''}
            </div>
          ` : ''}
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:4px;">${t('reqBy')} ${escapeHtml(r.sender)} • ${escapeHtml(r.date)}</div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${canAccept && r.status === 'pending' ? `<button class="btn btn-outline btn-sm" style="border-color:#3b82f6;color:#93c5fd;" onclick="acceptRequest('${escapeHtml(r.id)}')">${t('reqAcceptBtn')}</button>` : ''}
          ${canAccept && (r.status === 'pending' || r.status === 'accepted') ? `<button class="btn btn-emerald btn-sm" onclick="executeRequest('${escapeHtml(r.id)}')">${t('reqExecuteBtn')}</button>` : ''}
          ${isAdmin ? `<button class="btn btn-red btn-sm" onclick="deleteRequest('${escapeHtml(r.id)}')">🗑️</button>` : ''}
        </div>
      </div>
    `).join('');
  }

  function acceptRequest(reqId) {
    const asset = state.assets.find(a => a.id === currentAssetId);
    const req = asset?.requests.find(r => r.id === reqId);
    if (!req) return;
    req.status = 'accepted';
    req.acceptedAt = new Date().toLocaleString('ar-SA');
    saveState();
    renderMachineRequests(asset);
    showToast(t('toastReqAccepted'));
  }

  let pendingCompletionReqId = null;
  let pendingCompletionAssetId = null;

  function executeRequest(reqId) {
    const asset = state.assets.find(a => a.id === currentAssetId);
    const req = asset?.requests.find(r => r.id === reqId);
    if (!req) return;
    // Do NOT mark as completed yet — require logging the completed maintenance work first!
    pendingCompletionReqId = req.id;
    pendingCompletionAssetId = asset.id;
    if (req.status === 'pending') {
      req.status = 'accepted';
      req.acceptedAt = new Date().toLocaleString('ar-SA');
      saveState();
      renderMachineRequests(asset);
    }
    showToast(t('toastExecuteLogFirst'));
    try {
      if (typeof switchMachineTab === 'function') switchMachineTab('logs');
      const detailsEl = document.getElementById('log-details');
      const techEl = document.getElementById('log-tech-name');
      const tabLogs = document.getElementById('mtab-logs');
      const formEl = (detailsEl && detailsEl.closest('.card, form, section')) || tabLogs;
      if (detailsEl) {
        detailsEl.value = `تنفيذ طلب رقم (${req.id}): ${req.detail || req.title || ''}`.trim();
      }
      if (formEl) {
        formEl.classList.remove('hidden');
        formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      setTimeout(() => {
        if (techEl && !techEl.value.trim()) techEl.focus();
        else if (detailsEl) detailsEl.focus();
      }, 220);
    } catch (_) {}
  }
  window.executeRequest = executeRequest;

  function deleteRequest(reqId) {
    if (currentRole !== 'admin') return;
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    asset.requests = asset.requests.filter(r => r.id !== reqId);
    saveState();
    renderMachineRequests(asset);
  }

  /* Maintenance Logs & Comments */
  function populateLogPartSelect(asset) {
    const sel = document.getElementById('log-part-select');
    if (!sel) return;
    if (!asset || !Array.isArray(asset.parts) || asset.parts.length === 0) {
      sel.innerHTML = `<option value="">-- لا توجد قطع مسجلة --</option>`;
      return;
    }
    sel.innerHTML = `<option value="">-- اختر القطعة المستبدلة --</option>` +
      asset.parts.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.name)} (${escapeHtml(p.partNumber || '-')}) [متوفر: ${Number(p.stock || 0)}]</option>`).join('');
  }

  function toggleLogPartDeductFields() {
    const typeEl = document.getElementById('log-type');
    const row = document.getElementById('log-part-deduct-row');
    if (!typeEl || !row) return;
    const isReplace = typeEl.value === 'استبدال قطعة غيار';
    row.classList.toggle('hidden', !isReplace);
    if (isReplace) {
      const asset = state.assets.find(a => a.id === currentAssetId);
      populateLogPartSelect(asset);
    }
  }

  function deductStockForReplacedPart(asset, detailsText, selectedPartId = '', explicitQty = 0) {
    if (!asset || !Array.isArray(asset.parts) || asset.parts.length === 0) return { error: 'no_parts' };
    let matchedPart = null;

    if (selectedPartId) {
      matchedPart = asset.parts.find(p => p.id === selectedPartId) || null;
    }
    if (!matchedPart) {
      const text = String(detailsText || '').toLowerCase();
      matchedPart = asset.parts.find(p =>
        (p.partNumber && p.partNumber !== 'N/A' && text.includes(String(p.partNumber).trim().toLowerCase())) ||
        (p.name && text.includes(String(p.name).trim().toLowerCase()))
      ) || null;
    }
    if (!matchedPart) return { error: 'not_found' };

    let qtyToDeduct = parseInt(explicitQty || '0', 10);
    if (!qtyToDeduct || qtyToDeduct < 1) {
      const text = String(detailsText || '');
      const qtyMatch = text.match(/(?:عدد|كمية|qty|x)\s*[:=]?\s*(\d+)/i);
      qtyToDeduct = qtyMatch ? Math.max(1, parseInt(qtyMatch[1], 10)) : 1;
    }

    const currentStock = Number(matchedPart.stock || 0);
    if (currentStock <= 0) return { error: 'out_of_stock', partName: matchedPart.name, remaining: 0 };

    const actualDeducted = Math.min(currentStock, qtyToDeduct);
    matchedPart.stock = Math.max(0, currentStock - actualDeducted);
    return {
      partName: matchedPart.name,
      partNumber: matchedPart.partNumber || '',
      deducted: actualDeducted,
      requested: qtyToDeduct,
      remaining: matchedPart.stock
    };
  }

  function addMaintenanceLog() {
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    const tech = document.getElementById('log-tech-name').value.trim() || 'فني / مهندس الصيانة';
    const type = document.getElementById('log-type').value;
    const details = document.getElementById('log-details').value.trim();
    if (!details) { showToast(t('toastNeedLogDetails'), true); return; }

    let stockMsg = '';
    let replacedInfo = null;
    if (type === 'استبدال قطعة غيار') {
      const selectedPartId = document.getElementById('log-part-select')?.value || '';
      const qtyVal = document.getElementById('log-part-qty')?.value || '1';
      const res = deductStockForReplacedPart(asset, details, selectedPartId, qtyVal);
      if (res.error === 'not_found') {
        showToast('يرجى اختيار قطعة الغيار من القائمة لخصمها بدقة من المستودع', true);
        return;
      }
      if (res.error === 'out_of_stock') {
        showToast(`رصيد (${res.partName}) صفر في المستودع ولا يمكن الخصم`, true);
        return;
      }
      if (res.error === 'no_parts') {
        stockMsg = ' — لا توجد قطع مسجلة لهذه المعدة للخصم منها';
      } else {
        stockMsg = ` — تم خصم ${res.deducted} من (${res.partName}) والمتبقي ${res.remaining}`;
        replacedInfo = res;
      }
    }

    const completingLinked = Boolean(pendingCompletionReqId && pendingCompletionAssetId === asset.id);
    const lowStockWarn = replacedInfo && replacedInfo.remaining <= 1 ? ' ⚠️ (مخزون منخفض!)' : '';
    const replacedTitleText = replacedInfo ? `تم استبدال قطعة: ${replacedInfo.partName}${lowStockWarn}` : '';
    const replacedSummaryText = replacedInfo
      ? `تم خصم ${replacedInfo.deducted} | المتبقي بالمخزن: ${replacedInfo.remaining} | ملاحظة: ${details}`
      : details;

    if (replacedInfo) {
      const hotel = state.hotels.find(h => h.id === asset.hotelId);
      const alertTitle = `🔩 تنبيه استبدال قطعة غيار — ${hotel ? hotel.name : ''}`;
      const alertBody = `${asset.name} (${asset.code}): تم استبدال ${replacedInfo.deducted} من (${replacedInfo.partName}) بواسطة ${tech} • المتبقي: ${replacedInfo.remaining}${lowStockWarn}`;
      triggerSystemAlert(alertTitle, alertBody, 'rep-' + Date.now());
      // Only add a standalone card if NOT completing an existing request; and mark it completed so no 'Execute' button appears!
      if (!completingLinked) {
        asset.requests = asset.requests || [];
        asset.requests.unshift({
          id: 'REQ-REP-' + Date.now(),
          type: 'part',
          title: `استبدال قطعة غيار: ${replacedInfo.partName}${lowStockWarn}`,
          detail: replacedSummaryText,
          sender: tech,
          date: new Date().toLocaleString('ar-EG'),
          status: 'completed',
          completedAt: new Date().toLocaleString('ar-SA'),
          completedBy: tech
        });
      }
    }

    const newLogId = 'LOG-' + Date.now();
    asset.logs = asset.logs || [];
    asset.logs.unshift({
      id: newLogId,
      tech,
      type,
      details: details + stockMsg,
      linkedRequestId: completingLinked ? pendingCompletionReqId : '',
      date: new Date().toISOString().split('T')[0]
    });
    let completedLinkedReq = false;
    if (completingLinked) {
      const targetReq = (asset.requests || []).find(r => r.id === pendingCompletionReqId);
      if (targetReq) {
        targetReq.status = 'completed';
        targetReq.completedAt = new Date().toLocaleString('ar-SA');
        targetReq.completedBy = tech;
        targetReq.completedLogId = newLogId;
        if (replacedInfo) targetReq.replacedPartTitle = replacedTitleText;
        targetReq.resolutionSummary = replacedSummaryText;
        completedLinkedReq = true;
      }
      pendingCompletionReqId = null;
      pendingCompletionAssetId = null;
    }
    document.getElementById('log-details').value = '';
    if (document.getElementById('log-part-qty')) document.getElementById('log-part-qty').value = '1';
    if (document.getElementById('log-part-select')) document.getElementById('log-part-select').value = '';
    saveState();
    pushStateToFirestore(true);
    renderMachineRequests(asset);
    renderMachineLogsAndComments(asset);
    renderSpareParts(asset);
    populateLogPartSelect(asset);
    showToast((completedLinkedReq ? t('toastLogAndCompleted') : t('toastLogSaved')) + stockMsg);
  }

  function addMachineComment() {
    if (currentRole === 'visitor') return;
    const asset = state.assets.find(a => a.id === currentAssetId);
    const author = document.getElementById('comment-author').value.trim() || 'مستخدم';
    const text = document.getElementById('comment-text').value.trim();
    if (!text) return;

    asset.comments.unshift({
      id: 'CMT-' + Date.now(),
      author,
      text,
      date: new Date().toISOString().split('T')[0]
    });
    document.getElementById('comment-text').value = '';
    saveState();
    renderMachineLogsAndComments(asset);
    showToast(t('toastCommentAdded'));
  }

  function renderMachineLogsAndComments(asset) {
    const isAdmin = currentRole === 'admin';
    const logsEl = document.getElementById('machine-logs-list');
    logsEl.innerHTML = (asset.logs && asset.logs.length) ? asset.logs.map(l => `
      <div class="card" style="padding:12px;background:#0f172a;">
        <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#38bdf8;font-weight:800;">
          <span>${escapeHtml(l.type)} — ${escapeHtml(l.tech)}</span>
          <span>${escapeHtml(l.date)} ${isAdmin ? `<button onclick="deleteLog('${escapeHtml(l.id)}')" style="background:none;border:none;color:#f87171;cursor:pointer;margin-right:6px;">✕</button>` : ''}</span>
        </div>
        <div style="font-size:0.86rem;margin-top:4px;">${escapeHtml(l.details)}</div>
      </div>
    `).join('') : `<div style="color:var(--text-muted);font-size:0.84rem;">${t('noLogs')}</div>`;

    const cmtEl = document.getElementById('machine-comments-list');
    cmtEl.innerHTML = (asset.comments && asset.comments.length) ? asset.comments.map(c => `
      <div class="card" style="padding:12px;background:#0f172a;">
        <div style="display:flex;justify-content:space-between;font-size:0.8rem;color:#94a3b8;font-weight:700;">
          <span>👤 ${escapeHtml(c.author)}</span>
          <span>${escapeHtml(c.date)} ${isAdmin ? `<button onclick="deleteComment('${escapeHtml(c.id)}')" style="background:none;border:none;color:#f87171;cursor:pointer;margin-right:6px;">✕</button>` : ''}</span>
        </div>
        <div style="font-size:0.86rem;margin-top:4px;">${escapeHtml(c.text)}</div>
      </div>
    `).join('') : `<div style="color:var(--text-muted);font-size:0.84rem;">${t('noComments')}</div>`;
  }

  function deleteLog(id) {
    if (currentRole !== 'admin') return;
    const asset = state.assets.find(a => a.id === currentAssetId);
    asset.logs = asset.logs.filter(x => x.id !== id);
    saveState();
    renderMachineLogsAndComments(asset);
  }

  function deleteComment(id) {
    if (currentRole !== 'admin') return;
    const asset = state.assets.find(a => a.id === currentAssetId);
    asset.comments = asset.comments.filter(x => x.id !== id);
    saveState();
    renderMachineLogsAndComments(asset);
  }

  /* ================= OFFICIAL A4 WHITE PRINT REPORTS ================= */
  function openMachineReportPreview() {
    const asset = state.assets.find(a => a.id === currentAssetId);
    const hotel = state.hotels.find(h => h.id === asset.hotelId) || state.hotels[0];
    const now = new Date();
    const refNo = `RPT-${hotel.id}-${escapeHtml(asset.code)}-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
    const isLtr = currentLang === 'en';

    const html = `
      <div class="a4-paper" dir="${isLtr ? 'ltr' : 'rtl'}" style="text-align:${isLtr ? 'left' : 'right'};">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:14px;">
          <div style="display:flex;align-items:center;gap:10px;">
            ${sanitizeImageUrl(hotel.companyLogo) ? `<img src="${escapeHtml(sanitizeImageUrl(hotel.companyLogo))}" style="width:52px;height:52px;object-fit:contain;border-radius:8px;">` : ''}
            <div>
              <div style="font-weight:900;font-size:1.1rem;">${escapeHtml(hotel.companyName || 'شركة الوتين للصيانة')}</div>
              <div style="font-size:0.82rem;color:#475569;">${t('rptEngDept')}</div>
            </div>
          </div>
          <div style="text-align:${isLtr ? 'right' : 'left'};">
            <div style="font-weight:900;font-size:1.05rem;">${escapeHtml(hotel.name)}</div>
            <div style="font-size:0.82rem;color:#475569;">${escapeHtml(hotel.city || '')}</div>
          </div>
        </div>

        <div style="text-align:center;margin-bottom:14px;">
          <h2 style="font-size:1.25rem;font-weight:900;">${t('rptMachineTitle')}</h2>
          <div style="font-size:0.8rem;color:#475569;">${t('rptRefNo')} ${refNo} | ${t('rptDate')} ${now.toLocaleDateString(currentLang === 'en' ? 'en-US' : 'ar-EG')} - ${now.toLocaleTimeString(currentLang === 'en' ? 'en-US' : 'ar-EG', {hour:'2-digit', minute:'2-digit'})}</div>
        </div>

        <table class="a4-table" style="margin-bottom:16px;">
          <tr>
            <th style="width:20%;">${t('rptMachineName')}</th>
            <td style="width:30%;font-weight:800;">${escapeHtml(asset.name)}</td>
            <th style="width:20%;">${t('rptMachineCode')}</th>
            <td style="width:30%;font-weight:800;">${escapeHtml(asset.code)}</td>
          </tr>
          <tr>
            <th>${t('rptModel')}</th>
            <td>${escapeHtml(asset.model || '-')}</td>
            <th>${t('rptSerial')}</th>
            <td>${escapeHtml(asset.serial || '-')}</td>
          </tr>
          <tr>
            <th>${t('rptDept')}</th>
            <td>${escapeHtml(asset.dept || asset.category || inferAssetCategory(asset) || '-')}</td>
            <th>${t('rptStatus')}</th>
            <td style="font-weight:900;">${getStatusText(asset.status)}</td>
          </tr>
        </table>

        <h4 style="font-size:0.95rem;font-weight:900;margin-top:12px;">${t('rptSec1')}</h4>
        <table class="a4-table" style="margin-bottom:16px;">
          <thead>
            <tr>
              <th>${t('rptPartName')}</th>
              <th>${t('rptPartNo')}</th>
              <th>${t('rptSpecs')}</th>
              <th>${t('rptStock')}</th>
            </tr>
          </thead>
          <tbody>
            ${(asset.parts && asset.parts.length) ? asset.parts.map(p => `
              <tr>
                <td>${escapeHtml(p.name)}</td>
                <td>${escapeHtml(p.partNumber)}</td>
                <td>${escapeHtml(p.specs || '-')}</td>
                <td>${p.stock}</td>
              </tr>
            `).join('') : `<tr><td colspan="4" style="text-align:center;">${t('rptNoParts')}</td></tr>`}
          </tbody>
        </table>

        <h4 style="font-size:0.95rem;font-weight:900;">${t('rptSec2')}</h4>
        <table class="a4-table" style="margin-bottom:18px;">
          <thead>
            <tr>
              <th style="width:16%;">${t('rptDateCol')}</th>
              <th style="width:22%;">${t('rptTypeCol')}</th>
              <th style="width:20%;">${t('rptTechCol')}</th>
              <th>${t('rptDetailsCol')}</th>
            </tr>
          </thead>
          <tbody>
            ${(asset.logs && asset.logs.length) ? asset.logs.map(l => `
              <tr>
                <td>${escapeHtml(l.date)}</td>
                <td>${escapeHtml(l.type)}</td>
                <td>${escapeHtml(l.tech)}</td>
                <td>${escapeHtml(l.details)}</td>
              </tr>
            `).join('') : `<tr><td colspan="4" style="text-align:center;">${t('rptNoLogs')}</td></tr>`}
          </tbody>
        </table>

        <div style="display:flex;justify-content:space-between;margin-top:28px;padding-top:14px;border-top:1px dashed #94a3b8;font-size:0.85rem;">
          <div>${t('rptSignTech')}</div>
          <div>${t('rptSignResp')}</div>
        </div>
        <div style="text-align:center;font-size:0.75rem;color:#64748b;margin-top:14px;">
          ${escapeHtml(hotel.reportFooter || '')}
        </div>
      </div>
    `;

    document.getElementById('report-preview-container').innerHTML = html;
    document.getElementById('printable-report-area').innerHTML = html;
    openModal('modal-report-preview');
  }

  function openHotelSummaryReport() {
    const hotel = state.hotels.find(h => h.id === currentHotelId) || state.hotels[0];
    const hotelAssets = state.assets.filter(a => a.hotelId === hotel.id);
    const total = hotelAssets.length;
    const opCount = hotelAssets.filter(a => a.status === 'operational').length;
    const maintCount = hotelAssets.filter(a => a.status === 'maintenance').length;
    const brokenCount = hotelAssets.filter(a => a.status === 'broken').length;
    const pendingReqs = hotelAssets.reduce((acc, a) => acc + (a.requests || []).filter(r => r.status === 'pending').length, 0);

    const now = new Date();
    const refNo = `SUM-${hotel.id}-${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}`;
    const isLtr = currentLang === 'en';

    const html = `
      <div class="a4-paper" dir="${isLtr ? 'ltr' : 'rtl'}" style="text-align:${isLtr ? 'left' : 'right'};">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:14px;">
          <div>
            <div style="font-weight:900;font-size:1.1rem;">${escapeHtml(hotel.companyName || 'شركة الوتين للصيانة')}</div>
            <div style="font-size:0.82rem;color:#475569;">${t('rptSumSub')}</div>
          </div>
          <div style="text-align:${isLtr ? 'right' : 'left'};">
            <div style="font-weight:900;font-size:1.1rem;">${escapeHtml(hotel.name)}</div>
            <div style="font-size:0.82rem;color:#475569;">${escapeHtml(hotel.city || '')}</div>
          </div>
        </div>

        <div style="text-align:center;margin-bottom:14px;">
          <h2 style="font-size:1.22rem;font-weight:900;">${t('rptSumTitle')}</h2>
          <div style="font-size:0.8rem;color:#475569;">${t('rptRefNo')} ${refNo} | ${t('rptDate')} ${now.toLocaleDateString(currentLang === 'en' ? 'en-US' : 'ar-EG')}</div>
        </div>

        <table class="a4-table" style="margin-bottom:16px;text-align:center;">
          <thead>
            <tr>
              <th style="text-align:center;">${t('rptKpiTotal')}</th>
              <th style="text-align:center;">${t('rptKpiOp')}</th>
              <th style="text-align:center;">${t('rptKpiMaint')}</th>
              <th style="text-align:center;">${t('rptKpiBroken')}</th>
              <th style="text-align:center;">${t('rptKpiPending')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align:center;font-weight:900;font-size:1rem;">${total}</td>
              <td style="text-align:center;font-weight:900;font-size:1rem;">${opCount}</td>
              <td style="text-align:center;font-weight:900;font-size:1rem;">${maintCount}</td>
              <td style="text-align:center;font-weight:900;font-size:1rem;">${brokenCount}</td>
              <td style="text-align:center;font-weight:900;font-size:1rem;">${pendingReqs}</td>
            </tr>
          </tbody>
        </table>

        <h4 style="font-size:0.95rem;font-weight:900;margin-bottom:6px;">${t('rptDetailTitle')}</h4>
        <table class="a4-table">
          <thead>
            <tr>
              <th style="width:6%;">#</th>
              <th style="width:12%;">${t('rptCodeCol')}</th>
              <th style="width:24%;">${t('rptNameModelCol')}</th>
              <th style="width:20%;">${t('rptDept')}</th>
              <th style="width:16%;">${t('rptStatus')}</th>
              <th>${t('rptLastLogCol')}</th>
            </tr>
          </thead>
          <tbody>
            ${hotelAssets.length ? hotelAssets.map((a, idx) => {
              const lastLog = (a.logs && a.logs[0]) ? `${a.logs[0].date}: ${a.logs[0].details}` : t('rptNoLastLog');
              return `
                <tr>
                  <td>${idx + 1}</td>
                  <td style="font-weight:800;">${escapeHtml(a.code)}</td>
                  <td><strong>${escapeHtml(a.name)}</strong><br><span style="font-size:0.76rem;color:#475569;">${escapeHtml(a.model || '')}</span></td>
                  <td>${escapeHtml(a.dept || a.category || inferAssetCategory(a) || '-')}</td>
                  <td style="font-weight:800;">${getStatusText(a.status)}</td>
                  <td style="font-size:0.8rem;">${escapeHtml(lastLog)}</td>
                </tr>
              `;
            }).join('') : `<tr><td colspan="6" style="text-align:center;">${t('rptNoHotelAssets')}</td></tr>`}
          </tbody>
        </table>

        <div style="display:flex;justify-content:space-between;margin-top:28px;padding-top:14px;border-top:1px dashed #94a3b8;font-size:0.85rem;">
          <div>${t('rptSignResp')}</div>
          <div>${t('rptSignTech')}</div>
        </div>
        <div style="text-align:center;font-size:0.75rem;color:#64748b;margin-top:12px;">
          ${escapeHtml(hotel.reportFooter || '')}
        </div>
      </div>
    `;

    document.getElementById('report-preview-container').innerHTML = html;
    document.getElementById('printable-report-area').innerHTML = html;
    openModal('modal-report-preview');
  }

  function triggerActualPrint() {
    window.print();
  }

  /* ================= ANNUAL EXCEL ARCHIVE PER HOTEL (COMPANY ADMIN ONLY) ================= */
  function extractYearFromDateString(dateStr) {
    const s = String(dateStr || '');
    const m = s.match(/(20\d{2})/);
    if (m) return m[1];
    const arabicDigits = s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const mAr = arabicDigits.match(/(20\d{2})/);
    return mAr ? mAr[1] : '';
  }

  function buildStyledSheet(aoaRows, colWidths) {
    const ws = XLSX.utils.aoa_to_sheet(aoaRows);
    ws['!cols'] = colWidths.map(w => ({ wch: w }));
    ws['!views'] = [{ rightToLeft: true }];
    return ws;
  }

  function archiveHotelYearToExcel(hotelId) {
    if (currentRole !== 'admin') return;
    const hotel = state.hotels.find(h => h.id === hotelId);
    if (!hotel) return;
    const yearInput = document.getElementById('admin-archive-year');
    const year = (yearInput && yearInput.value.trim()) || String(new Date().getFullYear());
    const hotelAssets = state.assets.filter(a => a.hotelId === hotelId);

    const assetsSheetRows = [
      ['الفندق', 'رقم الفندق', 'المدينة', 'سنة الأرشفة', 'كود المعدة', 'اسم المعدة', 'الموديل', 'القسم / الموقع', 'الرقم التسلسلي (S/N)', 'القدرة / الكهرباء', 'الحالة الفنية الحالية', 'عدد قطع الغيار', 'عدد الصيانات بالسنة', 'عدد البلاغات بالسنة']
    ];

    const partsSheetRows = [
      ['الفندق', 'كود المعدة', 'اسم المعدة', 'اسم قطعة الغيار', 'رقم القطعة (Part No.)', 'المواصفات الفنية', 'الرصيد المتوفر بالمخزن']
    ];

    const logsSheetRows = [
      ['التاريخ', 'الفندق', 'كود المعدة', 'اسم المعدة', 'القسم', 'نوع الصيانة', 'الفني / المهندس المنفذ', 'تفاصيل الأعمال المنفذة']
    ];

    const requestsSheetRows = [
      ['التاريخ والوقت', 'الفندق', 'كود المعدة', 'اسم المعدة', 'نوع الطلب', 'عنوان البلاغ / الطلب', 'التفاصيل والملاحظات', 'اسم المُبلّغ', 'حالة التنفيذ']
    ];

    hotelAssets.forEach(a => {
      const yearLogs = (a.logs || []).filter(l => {
        const y = extractYearFromDateString(l.date);
        return !y || y === year;
      });
      const yearReqs = (a.requests || []).filter(r => {
        const y = extractYearFromDateString(r.date);
        return !y || y === year;
      });

      assetsSheetRows.push([
        hotel.name,
        hotel.hotelCode || hotel.id,
        hotel.city || '-',
        year,
        a.code,
        a.name,
        a.model || '-',
        a.dept || '-',
        a.serial || '-',
        a.power || '-',
        getStatusText(a.status),
        (a.parts || []).length,
        yearLogs.length,
        yearReqs.length
      ]);

      (a.parts || []).forEach(p => {
        partsSheetRows.push([
          hotel.name,
          a.code,
          a.name,
          p.name,
          p.partNumber || '-',
          p.specs || '-',
          Number(p.stock || 0)
        ]);
      });

      yearLogs.forEach(l => {
        logsSheetRows.push([
          l.date || '-',
          hotel.name,
          a.code,
          a.name,
          a.dept || '-',
          l.type || '-',
          l.tech || '-',
          l.details || '-'
        ]);
      });

      yearReqs.forEach(r => {
        requestsSheetRows.push([
          r.date || '-',
          hotel.name,
          a.code,
          a.name,
          r.type === 'part' ? 'طلب قطعة غيار' : 'بلاغ عطل / صيانة',
          r.title || '-',
          r.detail || '-',
          r.sender || '-',
          r.status === 'pending' ? 'قيد الانتظار' : 'تم التنفيذ'
        ]);
      });
    });

    if (partsSheetRows.length === 1) {
      partsSheetRows.push([hotel.name, '-', 'لا توجد قطع غيار مسجلة', '-', '-', '-', 0]);
    }
    if (logsSheetRows.length === 1) {
      logsSheetRows.push(['-', hotel.name, '-', `لا توجد سجلات صيانة مسجلة لسنة ${year}`, '-', '-', '-', '-']);
    }
    if (requestsSheetRows.length === 1) {
      requestsSheetRows.push(['-', hotel.name, '-', `لا توجد طلبات أو بلاغات مسجلة لسنة ${year}`, '-', '-', '-', '-', '-']);
    }

    const safeHotelName = hotel.name.replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, '_');

    if (typeof XLSX !== 'undefined') {
      const wb = XLSX.utils.book_new();
      wb.Workbook = { Views: [{ RTL: true }] };

      XLSX.utils.book_append_sheet(wb, buildStyledSheet(assetsSheetRows, [22, 14, 16, 12, 14, 26, 18, 22, 18, 18, 20, 14, 16, 16]), 'المعدات');
      XLSX.utils.book_append_sheet(wb, buildStyledSheet(partsSheetRows, [22, 14, 26, 28, 18, 26, 18]), 'قطع الغيار');
      XLSX.utils.book_append_sheet(wb, buildStyledSheet(logsSheetRows, [14, 22, 14, 26, 20, 22, 20, 45]), 'سجل الصيانة');
      XLSX.utils.book_append_sheet(wb, buildStyledSheet(requestsSheetRows, [22, 22, 14, 26, 18, 28, 42, 18, 16]), 'الطلبات والبلاغات');

      XLSX.writeFile(wb, `Archive_${safeHotelName}_${year}.xlsx`);
      showToast(`تم تصدير ملف Excel منظم (4 جداول) لفندق (${escapeHtml(hotel.name)}) لسنة ${year} ✅`);
    }
  }

  /* ================= ADMIN AUTH & CENTRAL DASHBOARD ================= */
  function openAdminLoginModal() {
    document.getElementById('admin-login-error').style.display = 'none';
    document.getElementById('admin-login-email').value = '';
    const phEl = document.getElementById('admin-login-phone'); if (phEl) phEl.value = '';
    document.getElementById('admin-login-pass').value = '';
    openModal('modal-admin-login');
  }

  function isRealFirebaseApiKey(key) {
    const k = String(key || '').trim();
    if (!k || k.length < 25) return false;
    if (/^(AIzaSyDummy|YOUR_|DEMO_|TEST_|FAKE_)/i.test(k)) return false;
    return true;
  }

  function getFirebaseAuthInstance() {
    try {
      const app = getUnifiedFirebaseApp();
      if (!app || typeof firebase === 'undefined' || !firebase.auth) return null;
      return app.auth();
    } catch (e) {
      return null;
    }
  }

  async function verifyAdminLogin() {
    const email = document.getElementById('admin-login-email').value.trim();
    const pass = document.getElementById('admin-login-pass').value;
    const errEl = document.getElementById('admin-login-error');
    const auth = getFirebaseAuthInstance();
    let authed = false;

    if (auth && email && pass) {
      try {
        await auth.signInWithEmailAndPassword(email, pass);
        authed = true;
      } catch (e) {
        authed = false;
      }
    }

    if (!authed) {
      const phoneInput = (document.getElementById('admin-login-phone')?.value || '').replace(/\s+/g, '');
      const savedPhone = (state.adminAuth.phone || '').replace(/\s+/g, '');
      const storedHash = state.adminAuth.passwordHash || state.adminAuth.password;
      const passOk = await verifySecretMatch(pass, storedHash);
      const emailMatch = email && email.toLowerCase() === (state.adminAuth.email || '').toLowerCase();
      const phoneMatch = phoneInput && savedPhone && phoneInput === savedPhone;
      if ((emailMatch || phoneMatch) && passOk) {
        authed = true;
      }
    }

    if (authed) {
      errEl.style.display = 'none';
      closeModal('modal-admin-login');
      currentRole = 'admin';
      if (document.getElementById('admin-modal-remember-me')?.checked) {
        savePersistentSession('admin', currentHotelId, currentAssetId);
      }
      requestBrowserNotificationPermissionIfNeeded();
      showAdminDashboard();
    } else {
      errEl.style.display = 'block';
    }
  }

  async function sendAdminPasswordResetEmail() {
    const emailInput = document.getElementById('admin-login-email');
    const email = (emailInput?.value || state.adminAuth.email || '').trim();
    if (!email) {
      showToast('يرجى إدخال البريد الإلكتروني للإدارة أولاً', true);
      return;
    }
    const auth = getFirebaseAuthInstance();
    if (auth) {
      try {
        await auth.sendPasswordResetEmail(email);
        showToast('تم إرسال رابط استعادة كلمة المرور إلى ' + email + ' ✅');
        return;
      } catch (e) {
        showToast('تعذر الإرسال عبر Firebase Auth: ' + (e && e.message ? e.message : ''), true);
        return;
      }
    }
    showToast('لإرسال رابط الاستعادة عبر البريد، اربط مشروع Firebase Auth من تبويب السحابة أولاً', true);
  }

  function showAdminDashboard() {
    currentRole = 'admin';
    savePersistentSession('admin', currentHotelId, currentAssetId);
    document.getElementById('view-welcome').classList.add('hidden');
    document.getElementById('view-sections')?.classList.add('hidden');
    document.getElementById('view-machine').classList.add('hidden');
    document.getElementById('view-app-login').classList.add('hidden');
    document.getElementById('view-admin').classList.remove('hidden');
    updateTopbar();

    document.getElementById('kpi-hotels').textContent = state.hotels.length;
    document.getElementById('kpi-assets').textContent = state.assets.length;
    document.getElementById('kpi-issues').textContent = state.assets.filter(a => a.status !== 'operational').length;
    const pendingReqs = state.assets.reduce((sum, a) => sum + (a.requests || []).filter(r => r.status === 'pending').length, 0);
    document.getElementById('kpi-pending').textContent = pendingReqs;

    const filterSel = document.getElementById('admin-hotel-filter');
    filterSel.innerHTML = `<option value="ALL">جميع الفنادق (${state.hotels.length})</option>` +
      state.hotels.map(h => `<option value="${h.id}">${escapeHtml(h.name)} [${escapeHtml(h.hotelCode || h.id)}]</option>`).join('');

    const brandSel = document.getElementById('brand-hotel-select');
    brandSel.innerHTML = state.hotels.map(h => `<option value="${h.id}">${escapeHtml(h.name)}</option>`).join('');
    loadHotelBrandingForm();

    const secSel = document.getElementById('sec-hotel-select');
    secSel.innerHTML = state.hotels.map(h => `<option value="${h.id}">${escapeHtml(h.name)}</option>`).join('');
    document.getElementById('sec-admin-email').value = state.adminAuth.email;
    const secPhoneEl = document.getElementById('sec-admin-phone');
    if (secPhoneEl) secPhoneEl.value = state.adminAuth.phone || '';
    loadHotelPinsForm();

    document.getElementById('cloud-base-url').value = state.baseUrl || '';
    const fbInp = document.getElementById('firebase-config-input');
    fbInp.value = state.firebaseConfig || '';
    fbInp.readOnly = true;
    fbInp.style.opacity = '0.75';
    fbInp.style.cursor = 'not-allowed';
    document.getElementById('btn-unlock-fb-config')?.classList.remove('hidden');
    document.getElementById('btn-save-fb-config')?.classList.add('hidden');

    renderAdminHotelsAndAssets();
  }

  function switchAdminTab(tab) {
    ['hotels', 'suppliers', 'branding', 'security', 'cloud'].forEach(tKey => {
      document.getElementById(`atab-${tKey}`).classList.toggle('hidden', tKey !== tab);
      const btn = document.getElementById(`atab-btn-${tKey}`); if (btn) btn.classList.toggle('active', tKey === tab);
    });
    if (tab === 'suppliers' && window.AlwateenSupply && typeof window.AlwateenSupply.renderAdminSuppliersTab === 'function') { window.AlwateenSupply.renderAdminSuppliersTab(); }
  }

  function renderAdminHotelsAndAssets() {
    const filterHotel = document.getElementById('admin-hotel-filter').value;
    const search = document.getElementById('admin-asset-search').value.trim().toLowerCase();
    const container = document.getElementById('admin-hotels-container');

    const hotelsToShow = filterHotel === 'ALL' ? state.hotels : state.hotels.filter(h => h.id === filterHotel);

    container.innerHTML = hotelsToShow.map(h => {
      let assets = state.assets.filter(a => a.hotelId === h.id);
      if (search) {
        assets = assets.filter(a => a.name.toLowerCase().includes(search) || a.code.toLowerCase().includes(search));
      }

      return `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--border-color);margin-bottom:12px;">
            <div>
              <h3 style="font-size:1.1rem;font-weight:900;">
                🏨 ${escapeHtml(h.name)}
                <span style="font-size:0.78rem;background:#1e293b;color:#38bdf8;padding:2px 9px;border-radius:7px;margin-right:6px;">رقم الفندق: ${escapeHtml(h.hotelCode || h.id)}</span>
                <span style="font-size:0.8rem;color:var(--text-muted);font-weight:600;">(${escapeHtml(h.city || '')})</span>
              </h3>
              <div style="font-size:0.78rem;color:var(--text-muted);">عدد المعدات المعروضة: ${assets.length}</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-amber btn-sm" onclick="archiveHotelYearToExcel('${escapeHtml(h.id)}')">📥 أرشفة وتصدير Excel للسنة</button>
              <button class="btn btn-primary btn-sm" onclick="openHotelSectionsView('${escapeHtml(h.id)}')">🗂️ فتح الأقسام</button>
              <button class="btn btn-outline btn-sm" onclick="adminOpenHotelReport('${escapeHtml(h.id)}')">📊 تقرير الفندق</button>
              <button class="btn btn-emerald btn-sm" onclick="openQuickAddCategoryModal('${escapeHtml(h.id)}')">➕ إضافة قسم</button>
              ${state.hotels.length > 1 ? `<button class="btn btn-red btn-sm" onclick="deleteHotel('${escapeHtml(h.id)}')">🗑️ حذف الفندق</button>` : ''}
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            ${ensureHotelCategories(h).map(catName => {
              const catAssets = assets.filter(a => (a.category || inferAssetCategory(a)) === catName);
              if (search && catAssets.length === 0) return '';
              return `
                <div class="section-group-box">
                  <div class="section-group-header">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <strong style="font-size:0.98rem;color:#38bdf8;">📁 ${escapeHtml(catName)}</strong>
                      <span class="badge badge-operational" style="font-size:0.72rem;padding:2px 8px;">${catAssets.length} معدة</span>
                    </div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button class="btn btn-outline btn-sm" onclick="openAddMachineModal('${escapeHtml(h.id)}', '${escapeHtml(catName)}')">➕ معدة لهذا القسم</button>
                      <button class="btn btn-red btn-sm" onclick="adminDeleteHotelCategory('${escapeHtml(h.id)}', '${escapeHtml(catName)}')">🗑️ حذف القسم</button>
                    </div>
                  </div>
                  <div class="grid-3">
                    ${catAssets.length ? catAssets.map(a => `
                      <div style="background:#111827;border:1px solid var(--border-color);border-radius:12px;padding:12px;display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
                        <div>
                          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                            <span style="font-weight:800;font-size:0.8rem;color:var(--primary);">${escapeHtml(a.code)}</span>
                            ${getStatusBadgeHtml(a.status)}
                          </div>
                          <div style="font-weight:800;font-size:0.95rem;">${escapeHtml(a.name)}</div>
                          <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(a.dept || '-')}</div>
                        </div>
                        <div style="display:flex;gap:6px;margin-top:6px;">
                          <button class="btn btn-primary btn-sm" style="flex:1;" onclick="adminInspectAsset('${escapeHtml(a.id)}')">فتح وإدارة المعدة</button>
                          <button class="btn btn-red btn-sm" onclick="deleteAsset('${escapeHtml(a.id)}')">🗑️</button>
                        </div>
                      </div>
                    `).join('') : `<div style="color:var(--text-muted);font-size:0.82rem;">لا توجد معدات مضافة في هذا القسم حالياً.</div>`}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  function adminInspectAsset(assetId) {
    currentAssetId = assetId;
    const asset = state.assets.find(a => a.id === assetId);
    if (asset) currentHotelId = asset.hotelId;
    openMachineWorkspace();
  }

  function adminOpenHotelReport(hotelId) {
    currentHotelId = hotelId;
    openHotelSummaryReport();
  }

  /* Add Hotel */
  function openAddHotelModal() {
    document.getElementById('new-hotel-name').value = '';
    document.getElementById('new-hotel-code').value = 'HTL-' + String(state.hotels.length + 1).padStart(2, '0');
    document.getElementById('new-hotel-city').value = 'مكة المكرمة';
    openModal('modal-add-hotel');
  }


  /* ================= STANDARD 21-MACHINE CATALOG WITH SPARE PARTS ================= */
  function createStandard21AssetsForHotel(hotelId) {
    const baseTs = Date.now();
    return STANDARD_21_MACHINES_CATALOG.map((tpl, idx) => ({
      id: `AST-${hotelId}-${idx + 1}-${baseTs.toString().slice(-4)}`,
      hotelId,
      name: tpl.name,
      code: `${tpl.code}`,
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
      logs: [],
      comments: []
    }));
  }

  async function createNewHotel() {
    const name = document.getElementById('new-hotel-name').value.trim();
    const rawCode = document.getElementById('new-hotel-code').value.trim();
    const city = document.getElementById('new-hotel-city').value.trim();
    const techPin = document.getElementById('new-hotel-tech-pin').value.trim() || '1111';
    const respPin = document.getElementById('new-hotel-resp-pin').value.trim() || '2222';
    const mgmtPin = document.getElementById('new-hotel-mgmt-pin').value.trim() || '5555';
    if (!name) { showToast('يرجى إدخال اسم الفندق', true); return; }

    const newId = 'HTL-' + Date.now().toString().slice(-4);
    const defaultCompName = state.hotels[0]?.companyName || 'شركة الوتين للصيانة';
    const defaultCompLogo = state.hotels[0]?.companyLogo || '';
    state.hotels.push({
      id: newId,
      hotelCode: rawCode || newId,
      name,
      city,
      hotelLogo: '',
      companyName: defaultCompName,
      companyLogo: defaultCompLogo,
      welcomeMsg: 'مرحباً بك في نظام إدارة صيانة المعدات — امسح الباركود للمتابعة.',
      reportFooter: 'معتمد من قسم الصيانة الهندسية',
      techPin: await hashSecretAsync(techPin),
      respPin: await hashSecretAsync(respPin),
      mgmtPin: await hashSecretAsync(mgmtPin)
    });
    const newHotelAssets = createStandard21AssetsForHotel(newId);
    state.assets.push(...newHotelAssets);
    saveState();
    closeModal('modal-add-hotel');
    showAdminDashboard();
    showToast(`تم إنشاء الفندق وإضافة ${newHotelAssets.length} معدة بقطع غيارها تلقائياً ✅`);
  }

  async function verifyAdminPasswordForDelete(enteredPassword) {
    const pass = String(enteredPassword || '').trim();
    if (!pass) return false;
    // 1) Try Firebase Auth re-authentication if admin is signed in with email
    try {
      const fbApp = typeof getFirebaseApp === 'function' ? getFirebaseApp(state.firebaseConfig) : null;
      const authInst = fbApp && typeof firebase !== 'undefined' && firebase.auth ? firebase.auth(fbApp) : null;
      const user = authInst && authInst.currentUser;
      if (user && user.email) {
        const cred = firebase.auth.EmailAuthProvider.credential(user.email, pass);
        await user.reauthenticateWithCredential(cred);
        return true;
      }
    } catch (_) {
      // Fallback to local admin password hash check
    }
    // 2) Check against local adminAuth.passwordHash
    try {
      if (typeof hashSecret === 'function') {
        const h = await hashSecret(pass);
        if (state.adminAuth && state.adminAuth.passwordHash && h === state.adminAuth.passwordHash) return true;
      }
    } catch (_) {}
    try {
      if (typeof hashSecretSyncFallback === 'function') {
        const hs = hashSecretSyncFallback(pass);
        if (state.adminAuth && state.adminAuth.passwordHash && hs === state.adminAuth.passwordHash) return true;
      }
    } catch (_) {}
    return false;
  }

  async function deleteHotel(hotelId) {
    if (currentRole !== 'admin' || state.hotels.length <= 1) return;
    const hotel = state.hotels.find(h => h.id === hotelId);
    const hotelName = hotel ? hotel.name : hotelId;
    const assetCount = state.assets.filter(a => a.hotelId === hotelId).length;
    const ok = window.confirm(
      `تأكيد حذف الفندق:
هل أنت متأكد من حذف فندق "${hotelName}" وجميع معداته (${assetCount} معدة)؟
لا يمكن التراجع عن هذا الإجراء.`
    );
    if (!ok) return;

    const enteredPass = window.prompt(
      `لحذف الفندق "${hotelName}" نهائياً، أدخل الرقم السري الخاص بدخول الإدارة:`
    );
    if (!enteredPass) {
      showToast('تم إلغاء الحذف: لم يتم إدخال الرقم السري', true);
      return;
    }

    const isValid = await verifyAdminPasswordForDelete(enteredPass);
    if (!isValid) {
      showToast('الرقم السري غير صحيح. تم إلغاء حذف الفندق', true);
      return;
    }

    state.hotels = state.hotels.filter(h => h.id !== hotelId);
    state.assets = state.assets.filter(a => a.hotelId !== hotelId);
    saveState();
    showAdminDashboard();
    showToast('تم حذف الفندق ومعداته');
  }

  /* Add / Edit / Clone / Delete Machine */
  function openAddMachineModal(preselectHotelId = '', preselectCategory = '') {
    document.getElementById('mach-edit-mode').value = 'add';
    document.getElementById('modal-machine-title').textContent = '⚙️ إضافة معدة جديدة';
    const sel = document.getElementById('mach-hotel-select');
    sel.innerHTML = state.hotels.map(h => `<option value="${h.id}">${escapeHtml(h.name)}</option>`).join('');
    if (preselectHotelId) sel.value = preselectHotelId;
    populateMachineCategorySelect(sel.value, preselectCategory);

    document.getElementById('mach-name').value = '';
    document.getElementById('mach-code').value = 'EQ-' + (state.assets.length + 101);
    document.getElementById('mach-model').value = '';
    document.getElementById('mach-dept').value = '';
    document.getElementById('mach-serial').value = '';
    document.getElementById('mach-power').value = '380V / 3Ph';
    document.getElementById('mach-image-url').value = '';
    renderMiniPreview('mach-image-url', 'prev-mach-img', '⚙️');
    openModal('modal-machine');
  }

  function openEditMachineModal() {
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    document.getElementById('mach-edit-mode').value = 'edit';
    document.getElementById('modal-machine-title').textContent = '✏️ تعديل بيانات وصورة المعدة (الباركود ثابت)';
    const sel = document.getElementById('mach-hotel-select');
    sel.innerHTML = state.hotels.map(h => `<option value="${h.id}">${escapeHtml(h.name)}</option>`).join('');
    sel.value = asset.hotelId;
    populateMachineCategorySelect(asset.hotelId, asset.category || inferAssetCategory(asset));

    document.getElementById('mach-name').value = asset.name;
    document.getElementById('mach-code').value = asset.code;
    document.getElementById('mach-model').value = asset.model || '';
    document.getElementById('mach-dept').value = asset.dept || '';
    document.getElementById('mach-serial').value = asset.serial || '';
    document.getElementById('mach-power').value = asset.power || '';
    document.getElementById('mach-image-url').value = asset.image || '';
    renderMiniPreview('mach-image-url', 'prev-mach-img', '⚙️');
    openModal('modal-machine');
  }

  function saveMachine() {
    const mode = document.getElementById('mach-edit-mode').value;
    const hotelId = document.getElementById('mach-hotel-select').value;
    const name = document.getElementById('mach-name').value.trim();
    const code = document.getElementById('mach-code').value.trim();
    const model = document.getElementById('mach-model').value.trim();
    const category = document.getElementById('mach-category-select')?.value || 'معدات المطبخ';
    const dept = document.getElementById('mach-dept').value.trim();
    const serial = document.getElementById('mach-serial').value.trim();
    const power = document.getElementById('mach-power').value.trim();
    const image = sanitizeImageUrl(document.getElementById('mach-image-url').value.trim());

    if (!name || !code) { showToast('يرجى إدخال اسم وكود المعدة', true); return; }

    if (mode === 'edit') {
      const asset = state.assets.find(a => a.id === currentAssetId);
      if (asset) {
        Object.assign(asset, { hotelId, category, name, code, model, dept, serial, power, image });
      }
      saveState();
      closeModal('modal-machine');
      openMachineWorkspace();
      showToast('تم تحديث بيانات وصورة المعدة مع الحفاظ على الباركود ثابتاً');
    } else {
      const newAsset = {
        id: 'AST-' + Date.now(),
        hotelId, category, name, code, model, dept, serial, power,
        status: 'operational',
        image,
        parts: [],
        requests: [],
        logs: [],
        comments: []
      };
      state.assets.push(newAsset);
      saveState();
      closeModal('modal-machine');
      showAdminDashboard();
      showToast('تمت إضافة المعدة وتوليد رمز QR خاص بها');
    }
  }

  function cloneCurrentMachine() {
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (!asset) return;
    const cloned = JSON.parse(JSON.stringify(asset));
    cloned.id = 'AST-' + Date.now();
    cloned.code = asset.code + '-COPY';
    cloned.name = asset.name + ' (نسخة)';
    cloned.requests = [];
    state.assets.push(cloned);
    currentAssetId = cloned.id;
    saveState();
    openMachineWorkspace();
    showToast('تم استنساخ المعدة وقطع غيارها برمز QR مستقل');
  }

  function deleteAsset(assetId) {
    if (currentRole !== 'admin') return;
    const asset = state.assets.find(a => a.id === assetId);
    const hotel = asset ? state.hotels.find(h => h.id === asset.hotelId) : null;
    const assetName = asset ? asset.name : assetId;
    const hotelLabel = hotel ? ` في فندق "${hotel.name}"` : '';
    const ok = window.confirm(
      `تأكيد حذف المعدة:
هل أنت متأكد من حذف المعدة "${assetName}"${hotelLabel}؟`
    );
    if (!ok) return;
    if (firestoreDb) {
      try {
        firestoreDb.collection('assets').doc(String(assetId)).set({ id: assetId, deleted: true, updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
        delete _lastMirroredAssetSig[assetId];
      } catch (_) {}
    }
    state.assets = state.assets.filter(a => a.id !== assetId);
    saveState();
    showAdminDashboard();
    showToast('تم حذف المعدة');
  }

  /* Fixed QR Code Generator */
  function openQrLabelModal() {
    const asset = state.assets.find(a => a.id === currentAssetId);
    const hotel = state.hotels.find(h => h.id === asset.hotelId);
    if (!asset) return;

    const cleanBase = normalizeBaseUrlForV2(state.baseUrl || window.location.href.split('?')[0]);
    const qrUrl = `${cleanBase}?hotel=${encodeURIComponent(asset.hotelId)}&asset=${encodeURIComponent(asset.id)}`;

    document.getElementById('qr-sticker-hotel').textContent = hotel ? hotel.name : '';
    document.getElementById('qr-sticker-name').textContent = asset.name;
    document.getElementById('qr-sticker-code').textContent = asset.code;
    document.getElementById('qr-url-display').textContent = qrUrl;

    const qrBox = document.getElementById('qr-code-canvas');
    qrBox.innerHTML = '';
    if (typeof QRCode !== 'undefined') {
      new QRCode(qrBox, { text: qrUrl, width: 170, height: 170 });
    } else {
      qrBox.textContent = qrUrl;
    }
    openModal('modal-qr');
  }

  /* Branding, Company Owner & Footer Customization */
  function syncFooterAfterFromCompany() {
    const compName = document.getElementById('brand-company-name')?.value.trim() || 'شركة الوتين للصيانة';
    const derivedAfter = compName.replace(/^شركة\s+/u, '').trim() || compName;
    const prevEl = document.getElementById('footer-after-preview');
    if (prevEl) prevEl.textContent = derivedAfter;
  }

  function loadHotelBrandingForm() {
    const hId = document.getElementById('brand-hotel-select').value;
    const h = state.hotels.find(x => x.id === hId);
    if (!h) return;
    document.getElementById('brand-company-name').value = h.companyName || 'شركة الوتين للصيانة';
    document.getElementById('brand-company-logo').value = h.companyLogo || '';
    document.getElementById('brand-hotel-name').value = h.name || '';
    document.getElementById('brand-hotel-city').value = h.city || '';
    document.getElementById('brand-hotel-logo').value = h.hotelLogo || '';
    document.getElementById('brand-report-footer').value = h.reportFooter || '';
    document.getElementById('brand-welcome-msg').value = h.welcomeMsg || '';
    renderMiniPreview('brand-company-logo', 'prev-company-logo', '🏢');
    renderMiniPreview('brand-hotel-logo', 'prev-hotel-logo', '🏨');
    syncFooterAfterFromCompany();
  }

  function saveHotelBranding() {
    const hId = document.getElementById('brand-hotel-select').value;
    const h = state.hotels.find(x => x.id === hId);
    if (!h) return;

    const compName = document.getElementById('brand-company-name').value.trim() || 'شركة الوتين للصيانة';
    const compLogo = sanitizeImageUrl(document.getElementById('brand-company-logo').value.trim());
    const applyAll = document.getElementById('brand-apply-all-hotels').checked;
    const footerAfter = compName.replace(/^شركة\s+/u, '').trim() || compName;

    h.companyName = compName;
    h.companyLogo = compLogo;
    h.name = document.getElementById('brand-hotel-name').value.trim() || h.name;
    h.city = document.getElementById('brand-hotel-city').value.trim();
    h.hotelLogo = sanitizeImageUrl(document.getElementById('brand-hotel-logo').value.trim());
    h.reportFooter = document.getElementById('brand-report-footer').value.trim();
    h.welcomeMsg = document.getElementById('brand-welcome-msg').value.trim();

    if (applyAll) {
      state.hotels.forEach(item => {
        item.companyName = compName;
        item.companyLogo = compLogo;
      });
    }

    state.footerCompanyAfter = footerAfter;

    saveState();
    showAdminDashboard();
    showToast('تم حفظ هوية مالك الموقع وشركة الصيانة والهامش بنجاح');
  }

  /* Security Settings */
  function loadHotelPinsForm() {
    const hId = document.getElementById('sec-hotel-select').value;
    const h = state.hotels.find(x => x.id === hId);
    if (!h) return;
    document.getElementById('sec-hotel-code').value = h.hotelCode || h.id;
    document.getElementById('sec-tech-pin').value = '';
    document.getElementById('sec-resp-pin').value = '';
    document.getElementById('sec-mgmt-pin').value = '';
  }

  async function saveHotelPins() {
    const hId = document.getElementById('sec-hotel-select').value;
    const h = state.hotels.find(x => x.id === hId);
    if (!h) return;
    const codeVal = document.getElementById('sec-hotel-code').value.trim();
    const techP = document.getElementById('sec-tech-pin').value.trim();
    const respP = document.getElementById('sec-resp-pin').value.trim();
    const mgmtP = document.getElementById('sec-mgmt-pin').value.trim();
    if (codeVal) h.hotelCode = codeVal;
    if (techP) h.techPin = await hashSecretAsync(techP);
    if (respP) h.respPin = await hashSecretAsync(respP);
    if (mgmtP) h.mgmtPin = await hashSecretAsync(mgmtP);
    delete h.techPinPlain;
    delete h.respPinPlain;
    delete h.mgmtPinPlain;
    document.getElementById('sec-tech-pin').value = '';
    document.getElementById('sec-resp-pin').value = '';
    document.getElementById('sec-mgmt-pin').value = '';
    saveState();
    renderAdminHotelsAndAssets();
    showToast('تم تحديث رقم الفندق وأرقام PIN المشفرة بنجاح');
  }

  async function saveAdminCredentials() {
    const email = document.getElementById('sec-admin-email').value.trim();
    const phone = (document.getElementById('sec-admin-phone')?.value || '').trim();
    const pass = document.getElementById('sec-admin-pass').value.trim();
    if (email) state.adminAuth.email = email;
    state.adminAuth.phone = phone;
    if (pass) {
      state.adminAuth.passwordHash = await hashSecretAsync(pass);
      state.adminAuth.authEpoch = Date.now();
      delete state.adminAuth.password;
      const auth = getFirebaseAuthInstance();
      if (auth && auth.currentUser) {
        auth.currentUser.updatePassword(pass).catch(() => {});
      }
      savePersistentSession('admin', currentHotelId, currentAssetId);
    }
    document.getElementById('sec-admin-pass').value = '';
    saveState();
    showToast(pass ? 'تم تغيير كلمة المرور وإبطال الجلسات القديمة على باقي الأجهزة ✅' : 'تم تحديث بيانات دخول الإدارة بنجاح');
  }

  /* Cloud & Direct Admin Link */
  function saveBaseUrl() {
    state.baseUrl = normalizeBaseUrlForV2(document.getElementById('cloud-base-url').value.trim());
    saveState();
    showToast('تم حفظ الرابط الأساسي للموقع');
  }

  function copyDirectAdminLink() {
    const base = normalizeBaseUrlForV2(state.baseUrl || window.location.href.split('?')[0]);
    const adminUrl = `${base}?admin=1`;
    navigator.clipboard?.writeText(adminUrl);
    showToast('تم نسخ رابط الإدارة المباشر: ' + adminUrl);
  }

  async function unlockFirebaseConfigWithPassword() {
    const fbInp = document.getElementById('firebase-config-input');
    if (!fbInp) return;
    if (!fbInp.readOnly) return;
    const entered = window.prompt('أدخل كلمة مرور إدارة الشركة لفك قفل تعديل إعدادات السحابة:');
    if (entered === null) return;
    const storedHash = state.adminAuth.passwordHash || state.adminAuth.password;
    const ok = await verifySecretMatch(entered.trim(), storedHash);
    if (!ok) {
      showToast('كلمة مرور الإدارة غير صحيحة — تم إبقاء الإعدادات مقفلة', true);
      return;
    }
    fbInp.readOnly = false;
    fbInp.style.opacity = '1';
    fbInp.style.cursor = 'text';
    document.getElementById('btn-unlock-fb-config')?.classList.add('hidden');
    document.getElementById('btn-save-fb-config')?.classList.remove('hidden');
    fbInp.focus();
    showToast('تم فك القفل — يمكنك تعديل إعدادات Firebase الآن');
  }

  function saveFirebaseConfig() {
    const fbInp = document.getElementById('firebase-config-input');
    const raw = fbInp.value.trim();
    const parsed = parseFirebaseConfigInput(raw);
    if (!parsed || !parsed.projectId || !isRealFirebaseApiKey(parsed.apiKey)) {
      showToast('صيغة إعدادات Firebase غير صحيحة. تأكد من لصق firebaseConfig الصحيح.', true);
      return;
    }
    state.firebaseConfig = JSON.stringify(parsed);
    state.firebaseConfigRev = FIREBASE_CONFIG_REV;
    fbInp.readOnly = true;
    fbInp.style.opacity = '0.75';
    fbInp.style.cursor = 'not-allowed';
    document.getElementById('btn-unlock-fb-config')?.classList.remove('hidden');
    document.getElementById('btn-save-fb-config')?.classList.add('hidden');
    saveState();
    connectFirestoreSync(state.firebaseConfig);
    showToast('تم حفظ إعدادات السحابة وتفعيل المزامنة الحية ☁️');
  }

  /* Seed 10 Hotels & 100 Assets */
  async function seed10Hotels100Assets() {
    const hotelNames = [
      'فندق الصفوة المكي', 'فندق دار التوحيد', 'فندق أبراج الكسوة', 'فندق مكة هيلتون',
      'فندق سويس أوتيل', 'فندق بولمان زمزم', 'فندق موفنبيك هاجر', 'فندق فيرمونت الساعة',
      'فندق كونراد جبل عمر', 'فندق حياة ريجنسي'
    ];
    const machineTemplates = [
      { name: 'مربع أرز ستانلس ستيل', code: 'RW', model: 'RW-PRO', dept: 'المطبخ الساخن' },
      { name: 'غسالة أطباق تجارية', code: 'DW', model: 'HOBART AMX', dept: 'قسم الغسيل' },
      { name: 'فرن كومبي ستيمر 10 صواني', code: 'OV', model: 'RATIONAL SCC', dept: 'المطبخ الرئيسي' },
      { name: 'قلاية بطاطس مزدوجة', code: 'FRY', model: 'PITCO-35', dept: 'المطبخ الساخن' },
      { name: 'ثلاجة تبريد 4 أبواب', code: 'CH', model: 'WILLIAMS-4D', dept: 'المطبخ البارد' },
      { name: 'فريزر تجميد أرضي', code: 'FZ', model: 'BITZER-EC', dept: 'المستودع' },
      { name: 'عجانة مخبز 60 لتر', code: 'MX', model: 'SINMAG-60', dept: 'المخبز والحلواني' },
      { name: 'غلاية مياه وقهوة مركزية', code: 'BL', model: 'BUNN-PRO', dept: 'البوفيه' },
      { name: 'غسالة ملابس صناعية 50 كجم', code: 'WM', model: 'PRIMUS-50', dept: 'المغسلة المركزية' },
      { name: 'مجفف ملابس بخاري', code: 'DR', model: 'PRIMUS-DX', dept: 'المغسلة المركزية' }
    ];
    const statuses = ['operational', 'operational', 'operational', 'maintenance', 'broken'];

    const newHotels = [];
    const newAssets = [];

    const defaultTechPinHash = await hashSecretAsync('1111');
    const defaultRespPinHash = await hashSecretAsync('2222');
    const defaultMgmtPinHash = await hashSecretAsync('5555');

    for (let i = 0; i < 10; i++) {
      const hId = `HTL-${String(i + 1).padStart(2, '0')}`;
      newHotels.push({
        id: hId,
        hotelCode: hId,
        name: hotelNames[i],
        city: 'مكة المكرمة',
        hotelLogo: '',
        companyName: 'شركة الوتين للصيانة',
        companyLogo: '',
        welcomeMsg: 'مرحباً بك في نظام إدارة صيانة المعدات — امسح الباركود للمتابعة.',
        reportFooter: 'معتمد من قسم الصيانة الهندسية',
        techPin: defaultTechPinHash,
        respPin: defaultRespPinHash,
        mgmtPin: defaultMgmtPinHash
      });

      for (let j = 0; j < 10; j++) {
        const tpl = machineTemplates[j];
        newAssets.push({
          id: `AST-${i + 1}-${j + 1}`,
          hotelId: hId,
          name: `${tpl.name} #${j + 1}`,
          code: `${tpl.code}-${i + 1}${j + 1}`,
          model: tpl.model,
          dept: tpl.dept,
          serial: `SN-${202600 + i * 10 + j}`,
          power: '380V / 3Ph',
          status: statuses[(i + j) % statuses.length],
          image: '',
          parts: [
            { id: `P-${i}-${j}-1`, name: 'هيتر تسخين / عنصر تشغيل رئيسي', partNumber: `PN-${100 + j}`, specs: '380V صناعي', stock: 2, image: '' }
          ],
          requests: [],
          logs: [
            { id: `L-${i}-${j}`, tech: 'م. محمد الشربيني', type: 'صيانة وقائية دورية', details: 'فحص شامل وتشغيل تجريبي ناجح.', date: '2026-12-10' }
          ],
          comments: []
        });
      }
    }

    state.hotels = newHotels;
    state.assets = newAssets;
    state.footerCompanyAfter = 'الوتين للصيانة';
    currentHotelId = newHotels[0].id;
    currentAssetId = newAssets[0].id;
    saveState();
    showAdminDashboard();
    showToast('تم توليد 10 فنادق و100 معدة بنجاح لاختبار الأداء الكامل');
  }

  
  /* ================= HOTEL INTERNAL CATEGORIES / SECTIONS ================= */
  const DEFAULT_HOTEL_CATEGORIES = ['معدات المطبخ', 'التكييفات', 'المضخات', 'المغاسل', 'الكهرباء واللوحات'];

  function ensureHotelCategories(hotel) {
    if (!hotel) return DEFAULT_HOTEL_CATEGORIES.slice();
    if (!Array.isArray(hotel.categories) || hotel.categories.length === 0) {
      hotel.categories = DEFAULT_HOTEL_CATEGORIES.slice();
    }
    return hotel.categories;
  }

  function inferAssetCategory(asset) {
    if (asset && asset.category) return asset.category;
    const text = `${asset?.name || ''} ${asset?.dept || ''} ${asset?.code || ''}`.toLowerCase();
    if (/تكييف|مكيف|تشيلر|hvac|ac|split|duct/.test(text)) return 'التكييفات';
    if (/مضخ|طلمب|pump|booster/.test(text)) return 'المضخات';
    if (/مغسل|ملابس|مجفف|مكبس|كوي|laundry|wm-|dr-/.test(text)) return 'المغاسل';
    if (/كهرباء|لوحة|قاطع|موتور|mdp|mccb/.test(text)) return 'الكهرباء واللوحات';
    return 'معدات المطبخ';
  }

  function ensureAllCategoriesAndAssetsMapped() {
    if (!state || !Array.isArray(state.hotels)) return;
    state.hotels.forEach(h => ensureHotelCategories(h));
    if (Array.isArray(state.assets)) {
      state.assets.forEach(a => {
        if (!a.category) a.category = inferAssetCategory(a);
        const hotel = state.hotels.find(h => h.id === a.hotelId);
        if (hotel && !hotel.categories.includes(a.category)) {
          hotel.categories.push(a.category);
        }
      });
    }
  }

  let currentMachineCategoryFilter = 'ALL';

  function onMachineCategoryFilterChange(catVal) {
    currentMachineCategoryFilter = catVal || 'ALL';
    const hotelAssets = state.assets.filter(a => a.hotelId === currentHotelId);
    const filtered = currentMachineCategoryFilter === 'ALL'
      ? hotelAssets
      : hotelAssets.filter(a => (a.category || inferAssetCategory(a)) === currentMachineCategoryFilter);
    const switcher = document.getElementById('machine-switcher');
    if (switcher) {
      switcher.innerHTML = filtered.map(a => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.name)} (${escapeHtml(a.code)})</option>`).join('');
      if (filtered.length > 0 && !filtered.some(a => a.id === currentAssetId)) {
        currentAssetId = filtered[0].id;
      }
      if (filtered.length > 0) switcher.value = currentAssetId;
    }
    const asset = state.assets.find(a => a.id === currentAssetId);
    if (asset) renderMachineDetails(asset);
  }

  function populateMachineCategorySelect(hotelId, selectedCat = '') {
    const sel = document.getElementById('mach-category-select');
    if (!sel) return;
    const hotel = state.hotels.find(h => h.id === hotelId) || state.hotels[0];
    const cats = ensureHotelCategories(hotel);
    sel.innerHTML = cats.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    if (selectedCat && cats.includes(selectedCat)) {
      sel.value = selectedCat;
    } else if (cats.length > 0) {
      sel.value = cats[0];
    }
  }

  function openQuickAddCategoryModal(hotelId) {
    openManageCategoriesModal(hotelId);
    setTimeout(() => {
      const inp = document.getElementById('cat-mgr-new-name');
      if (inp) inp.focus();
    }, 60);
  }

  function adminDeleteHotelCategory(hotelId, catName) {
    if (currentRole !== 'admin') return;
    const hotel = state.hotels.find(h => h.id === hotelId);
    if (!hotel) return;
    const cats = ensureHotelCategories(hotel);
    if (cats.length <= 1) {
      showToast('يجب الإبقاء على قسم واحد على الأقل داخل الفندق', true);
      return;
    }
    const idx = cats.indexOf(catName);
    if (idx === -1) return;

    const affectedAssets = state.assets.filter(
      a => a.hotelId === hotelId && (a.category || inferAssetCategory(a)) === catName
    );

    if (affectedAssets.length > 0) {
      const fallbackCat = cats.find((_, i) => i !== idx) || 'معدات المطبخ';
      const ok = window.confirm(
        `القسم "${catName}" يحتوي على ${affectedAssets.length} معدة. هل تريد حذف القسم ونقل معداته إلى "${fallbackCat}"؟`
      );
      if (!ok) return;
      affectedAssets.forEach(a => { a.category = fallbackCat; });
    } else {
      const ok = window.confirm(
        `تأكيد حذف القسم:
هل أنت متأكد من حذف قسم "${catName}" من فندق "${hotel.name}"؟`
      );
      if (!ok) return;
    }

    cats.splice(idx, 1);
    saveState();
    renderAdminHotelsAndAssets();
    if (document.getElementById('modal-manage-categories')?.classList.contains('open')) {
      renderCategoryManagerList();
    }
    showToast(`تم حذف قسم "${catName}" بنجاح`);
  }

  function openManageCategoriesModal(preselectHotelId = '') {
    if (currentRole !== 'admin') return;
    const sel = document.getElementById('cat-mgr-hotel-select');
    if (!sel) return;
    sel.innerHTML = state.hotels.map(h => `<option value="${escapeHtml(h.id)}">${escapeHtml(h.name)}</option>`).join('');
    if (preselectHotelId && state.hotels.some(h => h.id === preselectHotelId)) {
      sel.value = preselectHotelId;
    }
    document.getElementById('cat-mgr-new-name').value = '';
    renderCategoryManagerList();
    openModal('modal-manage-categories');
  }

  function renderCategoryManagerList() {
    const hId = document.getElementById('cat-mgr-hotel-select')?.value;
    const hotel = state.hotels.find(h => h.id === hId);
    const listEl = document.getElementById('cat-mgr-list');
    if (!hotel || !listEl) return;
    const cats = ensureHotelCategories(hotel);
    listEl.innerHTML = cats.map((cat, idx) => {
      const count = state.assets.filter(a => a.hotelId === hotel.id && (a.category || inferAssetCategory(a)) === cat).length;
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;background:#0b1220;border:1px solid var(--border-color);border-radius:10px;padding:8px 12px;">
          <div>
            <strong style="font-size:0.9rem;">📁 ${escapeHtml(cat)}</strong>
            <span style="font-size:0.76rem;color:var(--text-muted);margin-right:8px;">(${count} معدة)</span>
          </div>
          <button type="button" class="btn btn-red btn-sm" onclick="deleteHotelCategory('${escapeHtml(hotel.id)}', ${idx})">حذف</button>
        </div>
      `;
    }).join('');
  }

  function addHotelCategory() {
    if (currentRole !== 'admin') return;
    const hId = document.getElementById('cat-mgr-hotel-select')?.value;
    const hotel = state.hotels.find(h => h.id === hId);
    const inp = document.getElementById('cat-mgr-new-name');
    const name = (inp?.value || '').trim();
    if (!hotel || !name) { showToast('يرجى إدخال اسم القسم أولاً', true); return; }
    const cats = ensureHotelCategories(hotel);
    if (cats.includes(name)) { showToast('هذا القسم موجود بالفعل في هذا الفندق', true); return; }
    cats.push(name);
    inp.value = '';
    saveState();
    renderCategoryManagerList();
    renderAdminHotelsAndAssets();
    if (!document.getElementById('view-sections').classList.contains('hidden')) backToBigSectionsGrid();
    showToast(`تمت إضافة قسم "${name}" بنجاح`);
  }

  function deleteHotelCategory(hotelId, idx) {
    if (currentRole !== 'admin') return;
    const hotel = state.hotels.find(h => h.id === hotelId);
    if (!hotel) return;
    const cats = ensureHotelCategories(hotel);
    if (cats.length <= 1) { showToast('يجب الإبقاء على قسم واحد على الأقل داخل الفندق', true); return; }
    const removed = cats[idx];
    const hasAssets = state.assets.some(a => a.hotelId === hotelId && (a.category || inferAssetCategory(a)) === removed);
    if (hasAssets) {
      showToast('لا يمكن حذف قسم يحتوي على معدات — انقل المعدات أولاً', true);
      return;
    }
    const ok = window.confirm(
      `تأكيد حذف القسم:
هل أنت متأكد من حذف قسم "${removed}" من فندق "${hotel.name}"؟`
    );
    if (!ok) return;
    cats.splice(idx, 1);
    saveState();
    renderCategoryManagerList();
    renderAdminHotelsAndAssets();
    showToast('تم حذف القسم');
  }

  
  /* ================= BIG CLICKABLE SECTIONS VIEW (ALL STAFF ROLES) ================= */
  let activeSelectedSection = '';

  function getCategoryIconEmoji(catName) {
    const c = String(catName || '').toLowerCase();
    if (/مطبخ|طباخ|فرن|kitchen|أرز/.test(c)) return '🍳';
    if (/تكييف|مكيف|تشيلر|تبريد|hvac|ac/.test(c)) return '❄️';
    if (/مضخ|طلمب|مياه|pump|water/.test(c)) return '💧';
    if (/مغسل|غسيل|مجفف|كوي|laundry/.test(c)) return '🧺';
    if (/كهرباء|لوح|طاقة|مولد|electric/.test(c)) return '⚡';
    if (/مخبز|عجين|حلواني|bakery/.test(c)) return '🥐';
    if (/حريق|سلامة|أمن|fire|safety/.test(c)) return '🧯';
    return '🗂️';
  }

  function openHotelSectionsView(hotelId = '') {
    if (currentRole === 'visitor') {
      openMachineWorkspace();
      return;
    }
    if (hotelId && state.hotels.some(h => h.id === hotelId)) {
      currentHotelId = hotelId;
    }
    const hotel = state.hotels.find(h => h.id === currentHotelId) || state.hotels[0];
    if (!hotel) return;
    currentHotelId = hotel.id;

    document.getElementById('view-app-login').classList.add('hidden');
    document.getElementById('view-welcome').classList.add('hidden');
    document.getElementById('view-machine').classList.add('hidden');
    document.getElementById('view-admin').classList.add('hidden');
    document.getElementById('view-sections').classList.remove('hidden');

    updateTopbar();

    const isAdmin = currentRole === 'admin';
    document.getElementById('btn-sections-back-admin').classList.toggle('hidden', !isAdmin);
    document.getElementById('btn-sections-manage-cats').classList.toggle('hidden', !isAdmin);
    document.getElementById('btn-add-machine-in-section').classList.toggle('hidden', !isAdmin);

    document.getElementById('sections-view-title').textContent = `${t('sectionsTitlePrefix')}${hotel.name}`;
    document.getElementById('sections-view-subtitle').textContent = t('sectionsSubtitle');

    activeSelectedSection = '';
    backToBigSectionsGrid();
  }

  function backToBigSectionsGrid() {
    activeSelectedSection = '';
    const cardsBox = document.getElementById('sections-cards-container');
    const assetsWrap = document.getElementById('sections-assets-wrapper');
    if (cardsBox) cardsBox.classList.remove('hidden');
    if (assetsWrap) assetsWrap.classList.add('hidden');

    const hotel = state.hotels.find(h => h.id === currentHotelId) || state.hotels[0];
    const cats = ensureHotelCategories(hotel);
    const hotelAssets = state.assets.filter(a => a.hotelId === hotel.id);

    cardsBox.innerHTML = cats.map(catName => {
      const catAssets = hotelAssets.filter(a => (a.category || inferAssetCategory(a)) === catName);
      const issuesCount = catAssets.filter(a => a.status !== 'operational').length;
      const emoji = getCategoryIconEmoji(catName);
      return `
        <div class="big-cat-card" onclick="openSectionAssets('${escapeHtml(catName)}')">
          <div class="big-cat-icon">${emoji}</div>
          <div class="big-cat-title">${escapeHtml(catName)}</div>
          <div class="big-cat-count">${catAssets.length} ${t('sectionsCountUnit')}</div>
          ${issuesCount > 0 ? `<div class="big-cat-issues">${t('sectionsIssuesPrefix')}${issuesCount}${t('sectionsIssuesSuffix')}</div>` : ''}
        </div>
      `;
    }).join('');
  }

  function openSectionAssets(catName) {
    activeSelectedSection = catName;
    currentMachineCategoryFilter = catName;
    const cardsBox = document.getElementById('sections-cards-container');
    const assetsWrap = document.getElementById('sections-assets-wrapper');
    const grid = document.getElementById('sections-assets-grid');
    if (cardsBox) cardsBox.classList.add('hidden');
    if (assetsWrap) assetsWrap.classList.remove('hidden');

    const emoji = getCategoryIconEmoji(catName);
    document.getElementById('selected-section-heading').textContent = `${emoji} ${catName}`;

    const catAssets = state.assets.filter(a =>
      a.hotelId === currentHotelId && (a.category || inferAssetCategory(a)) === catName
    );
    const isAdmin = currentRole === 'admin';

    if (catAssets.length === 0) {
      grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:28px;">${t('sectionsEmptyPrefix')}${escapeHtml(catName)}${t('sectionsEmptySuffix')}</div>`;
      return;
    }

    grid.innerHTML = catAssets.map(a => {
      const safeImg = sanitizeImageUrl(a.image);
      return `
        <div class="card" style="padding:14px;display:flex;flex-direction:column;justify-content:space-between;gap:10px;background:#0f172a;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span style="font-weight:800;font-size:0.8rem;color:var(--primary);">${escapeHtml(a.code)}</span>
              ${getStatusBadgeHtml(a.status)}
            </div>
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:52px;height:52px;border-radius:12px;background:#1e293b;display:flex;align-items:center;justify-content:center;font-size:1.5rem;overflow:hidden;flex-shrink:0;">
                ${safeImg ? `<img src="${escapeHtml(safeImg)}" alt="" style="width:100%;height:100%;object-fit:cover;">` : emoji}
              </div>
              <div>
                <div style="font-weight:900;font-size:0.98rem;">${escapeHtml(a.name)}</div>
                <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(a.dept || '-')}</div>
              </div>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-primary btn-sm" style="flex:1;" onclick="openAssetFromSection('${escapeHtml(a.id)}')">${t('sectionsOpenMachineBtn')}</button>
            ${isAdmin ? `<button class="btn btn-red btn-sm" onclick="deleteAsset('${escapeHtml(a.id)}')">🗑️</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function openAssetFromSection(assetId) {
    const asset = state.assets.find(a => a.id === assetId);
    if (!asset) return;
    currentAssetId = asset.id;
    currentHotelId = asset.hotelId;
    currentMachineCategoryFilter = asset.category || inferAssetCategory(asset);
    openMachineWorkspace();
  }

  /* ================= URL PARAMETER ROUTING & BOOT ================= */
  async function handleInitialRouting() {
    state = await normalizeSecretsInState(state);
    state.baseUrl = normalizeBaseUrlForV2(state.baseUrl);
    ensureAllCategoriesAndAssetsMapped();
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}

    setupPwaManifestAndServiceWorker();
    renderFooterTexts();
    applyLanguageTexts();

    if (state.firebaseConfig) {
      connectFirestoreSync(state.firebaseConfig);
    }

    const params = new URLSearchParams(window.location.search);
    const paramAdmin = params.get('admin');
    const paramHotel = params.get('hotel');
    const paramAsset = params.get('asset');

    // 1. Direct Stealth Admin Link (?admin=1)
    if (paramAdmin === '1') {
      initStandaloneAppLoginView();
      openAdminLoginModal();
      return;
    }

    // 2. Direct QR Scan Link (?asset=...) -> Lock ONLY that single scanned machine on main screen
    if (paramAsset) {
      const targetAsset = state.assets.find(a => a.id === paramAsset);
      if (targetAsset) {
        lockedQrAssetId = targetAsset.id;
        visitorQrScannedAssetId = targetAsset.id;
        currentAssetId = targetAsset.id;
        currentHotelId = targetAsset.hotelId;
        initStandaloneAppLoginView();
        return;
      }
    }

    // 3. Auto-restore persistent session if saved on this device
    const savedSession = loadPersistentSession();
    if (savedSession) {
      const currentEpoch = Number((state.adminAuth && state.adminAuth.authEpoch) || 1);
      if (savedSession.role === 'admin') {
        if (Number(savedSession.authEpoch || 1) < currentEpoch) {
          clearPersistentSession();
          initStandaloneAppLoginView();
          return;
        }
        currentRole = 'admin';
        if (savedSession.hotelId && state.hotels.some(h => h.id === savedSession.hotelId)) {
          currentHotelId = savedSession.hotelId;
        }
        showAdminDashboard();
        return;
      }
      if (['technician', 'responsible', 'hotel_admin'].includes(savedSession.role)) {
        const validHotel = state.hotels.find(h => h.id === savedSession.hotelId);
        if (validHotel) {
          currentHotelId = validHotel.id;
          currentRole = savedSession.role;
          const validAsset = state.assets.find(a => a.id === savedSession.assetId && a.hotelId === validHotel.id)
            || state.assets.find(a => a.hotelId === validHotel.id);
          if (validAsset) {
            currentAssetId = validAsset.id;
            openMachineWorkspace();
            return;
          }
          if (currentRole === 'responsible' || currentRole === 'hotel_admin') {
            updateTopbar();
            openHotelSummaryReport();
            return;
          }
        }
      }
    }

    // 4. Default main screen: Centered Company Login View
    if (paramHotel && state.hotels.some(h => h.id === paramHotel)) {
      currentHotelId = paramHotel;
    }
    initStandaloneAppLoginView();
  }

  window.addEventListener('DOMContentLoaded', handleInitialRouting);

if (typeof window !== 'undefined') {
  try {
    if (typeof state !== 'undefined') window.state = state;
    if (typeof currentRole !== 'undefined') window.currentRole = currentRole;
    if (typeof currentHotelId !== 'undefined') window.currentHotelId = currentHotelId;
    if (typeof firestoreDb !== 'undefined') window.firestoreDb = firestoreDb;
  } catch (_) {}
}
