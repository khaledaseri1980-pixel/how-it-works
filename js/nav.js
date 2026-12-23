// خريطة الموقع: الأقسام الخمسة وصفحاتها. منها تُبنى القوائم المنسدلة والتذييل والبحث ومسار التصفح.
const link = (base, list) => list.map(x => ({ ...x, href: x.href || base + x.id }));
export const LAB = link('#lab-', [
  { id: 'start', href: '#start', title: 'دائرة اللمبة', desc: 'ابدأ بمصدر ولمبة، ثم أضف ما تشاء وشاهد ما يتغير.', kw: 'ابدأ مبتدئ أول دائرة بسيطة لمبة مسار من الصفر' },
  { id: 'experiments', title: 'التجارب التفاعلية', desc: 'دوائر جاهزة تغيّر قيمها بنفسك، ومعها خطوات التجربة وتفسير ما يحدث.', kw: 'تجربة experiment' },
  { id: 'values', title: 'تأثير القيم', desc: 'غيّر متغيرًا في القانون وشاهد المنحنى والنتيجة يتحركان معه.', kw: 'حاسبة منحنى calculator' },
  { id: 'models', title: 'المقاطع المتحركة', desc: 'مقاطع لأجهزة تعمل أمامك وتتحكم في ظروفها.', kw: 'رسوم متحركة نماذج تفاعلية model' },
  { id: '3d', title: 'النماذج ثلاثية الأبعاد', desc: 'أدر الجهاز، وافصل أجزاءه، واضغط أي جزء لتعرف وظيفته.', kw: '3D تفكيك مجسم استكشاف' },
  { id: 'builder', title: 'محاكاة الدوائر', desc: 'ضع المكونات وصِلها بنفسك، وراقب التيار والجهد لحظيًا.', kw: 'محاكي مختبر افتراضي simulator توصيل بناء الدوائر' },
]);
// picks: عناصر شائعة تظهر في القائمة المنسدلة، بأرقام مواضعها في ملف القسم
export const LIBRARY = link('#library-', [
  { id: 'devices', title: 'دليل الأجهزة', desc: 'أجهزة المنزل والورشة: ما هي، وكيف تعمل، وأرقامها وأعطالها.', kw: 'جهاز كهربائي منزلي غسالة ثلاجة مكيف device appliance', picks: [0, 9, 15, 26] },
  { id: 'parts', title: 'دليل المكونات', desc: 'القطع الكهربائية والإلكترونية: شكل عملها وأرقامها وأعطالها.', kw: 'قطعة مكون إلكتروني component part', picks: [1, 7, 13, 25] },
  { id: 'laws', title: 'القوانين والمعادلات', desc: 'المعادلة ومتغيراتها وحدود استخدامها.', kw: 'قانون formula', picks: [0, 8, 18, 22] },
  { id: 'terms', title: 'قاموس المصطلحات', desc: 'المصطلح بالعربية والإنجليزية مع معناه.', kw: 'dictionary ترجمة معجم', picks: [3, 15, 26, 43] },
  { id: 'symbols', title: 'الرموز الكهربائية', desc: 'رمز كل مكوّن وحرفه ووظيفته وطريقة عمله.', kw: 'symbol مخطط IEC', picks: [3, 9, 16, 23] },
  { id: 'units', title: 'الوحدات والقياسات', desc: 'وحدة كل كمية، وبماذا تُقاس، ومضاعفاتها.', kw: 'unit بادئات تحويل', picks: [0, 1, 2, 7] },
  { id: 'sources', title: 'المراجع', desc: 'معايير وكتب وأدلة روجعت عليها الأرقام الأساسية، مع روابطها.', kw: 'مصادر مصدر references standards', picks: [0, 10, 23, 57] },
]);
export const MORE = link('#', [
  { id: 'compare', title: 'المقارنات', desc: 'جهازان متشابهان جنبًا إلى جنب: الفرق ومتى تختار كلًا منهما.', kw: 'فرق مقارنة' },
  { id: 'favorites', title: 'المفضلة', desc: 'المواضيع التي حفظتها للرجوع إليها.', kw: 'محفوظات' },
  { id: 'history', title: 'سجل المشاهدة', desc: 'المواضيع التي فتحتها، من الأحدث إلى الأقدم.', kw: 'سجل زيارات' },
  { id: 'preferences', title: 'الإعدادات', desc: 'المظهر وحجم النص والحركة وبياناتك المحفوظة.', kw: 'خط ليلي نهاري settings' },
]);
export const SITE = [
  { id: 'home', title: 'الرئيسية', link: true, match: /^(home)?$/ },
  { id: 'start', title: 'ابدأ من هنا', link: true, match: /^start/ },
  { id: 'explore', title: 'استكشف', all: 'كل الشروحات', mega: true, match: /^(explore|sections|section-|topic-)/ },
  { id: 'lab', title: 'المختبر', all: 'عن المختبر', pages: LAB, match: /^lab/ },
  { id: 'library', title: 'المكتبة', all: 'صفحة المكتبة', mega: true, pages: LIBRARY, match: /^library/ },
  { id: 'more', title: 'المزيد', all: 'كل الصفحات', pages: MORE, match: /^(more|compare|favorites|history|preferences)/ },
];
