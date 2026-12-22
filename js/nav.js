// خريطة التنقل: التبويبات الخمسة وأدوات المختبر وأقسام المكتبة والمزيد. البحث والقوائم ومسار التصفح تُبنى منها.
export const TABS = [
  { id: 'home', title: 'الرئيسية', match: /^(home|quiz)?$/ },
  { id: 'explore', title: 'استكشف', match: /^(explore|sections|section-|topic-)/ },
  { id: 'lab', title: 'المختبر', match: /^lab/ },
  { id: 'library', title: 'المكتبة', match: /^library/ },
  { id: 'more', title: 'المزيد', match: /^(more|compare|favorites|history|preferences)/ },
];
export const LAB = [
  { id: 'builder', title: 'بناء الدوائر', desc: 'ضع المكونات وصِلها بنفسك، وراقب التيار والجهد لحظيًا.', kw: 'محاكي مختبر افتراضي simulator توصيل' },
  { id: 'experiments', title: 'التجارب', desc: 'مهام قصيرة على دوائر جاهزة، تتحقق منها المحاكاة وتفسّر نتيجتها.', kw: 'تجربة experiment' },
  { id: 'values', title: 'تأثير القيم', desc: 'غيّر متغيرًا في القانون وشاهد المنحنى والنتيجة يتحركان معه.', kw: 'حاسبة منحنى calculator' },
  { id: 'models', title: 'النماذج التفاعلية', desc: 'مقاطع متحركة لأجهزة تعمل أمامك وتتحكم في ظروفها.', kw: 'رسوم متحركة model' },
  { id: '3d', title: 'استكشاف ثلاثي الأبعاد', desc: 'أدر الجهاز، وافصل أجزاءه، واضغط أي جزء لتعرف وظيفته.', kw: '3D تفكيك مجسم' },
].map(x => ({ ...x, href: '#lab-' + x.id }));
export const LIBRARY = [
  { id: 'laws', title: 'القوانين والمعادلات', desc: 'المعادلة ومتغيراتها وحدود استخدامها.', kw: 'قانون formula' },
  { id: 'terms', title: 'قاموس المصطلحات', desc: 'المصطلح بالعربية والإنجليزية مع معناه.', kw: 'dictionary ترجمة معجم' },
  { id: 'symbols', title: 'الرموز الكهربائية', desc: 'رمز كل مكوّن وحرفه ووظيفته وطريقة عمله.', kw: 'symbol مخطط IEC' },
  { id: 'units', title: 'الوحدات والقياسات', desc: 'وحدة كل كمية، وبماذا تُقاس، ومضاعفاتها.', kw: 'unit بادئات تحويل' },
].map(x => ({ ...x, href: '#library-' + x.id }));
export const MORE = [
  { id: 'compare', title: 'المقارنات', desc: 'جهازان متشابهان جنبًا إلى جنب: الفرق ومتى تختار كلًا منهما.', kw: 'فرق مقارنة' },
  { id: 'favorites', title: 'المفضلة والتقدّم', desc: 'المواضيع التي حفظتها وما أتممته.', kw: 'محفوظات' },
  { id: 'history', title: 'سجل الزيارات', desc: 'المواضيع التي فتحتها، من الأحدث إلى الأقدم.', kw: 'سجل' },
  { id: 'preferences', title: 'الإعدادات', desc: 'حجم النص والحركة وبياناتك المحفوظة.', kw: 'خط settings' },
].map(x => ({ ...x, href: '#' + x.id }));
