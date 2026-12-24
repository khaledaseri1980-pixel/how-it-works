// مشروع كهربائي من الفكرة إلى التشغيل: الوثيقة في كل مرحلة، وثمن اكتشاف الخطأ متأخرًا.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const ST = [['الطلب', 'ماذا يريد المالك؟ أجهزة وأوقات وتوسع قادم', 'قائمة الأحمال', 1], ['التصميم', 'حساب ومخطط خط واحد واختيار الحماية', 'مخططات وجدول كميات', 2], ['الاعتماد', 'المقاول يقدم المواد، والمهندس يقبل أو يرد', 'اعتماد مواد ومخططات ورشة', 4], ['المصنع', 'اللوحة تختبر قبل أن تشحن', 'اختبار مصنع ⁦FAT⁩', 9], ['التركيب', 'سحب وتثبيت، وفحص ما سيختفي خلف الجدار', 'طلبات فحص', 22], ['الاختبار', 'عزل ثم استمرارية ثم تشغيل بلا حمل', 'اختبار موقع ⁦SAT⁩', 48], ['التسليم', 'مخططات كما نُفذت، وتدريب، وقطع غيار', 'ملف ⁦As-built⁩', 100]];
export default function () {
  const s = { m: 'way', i: 0 }; let t = 0;
  const X = i => 590 - i * 90, el = board('سبع محطات من الفكرة إلى الكهرباء', `
    <path d="M50 70H590" stroke="var(--steel)" stroke-width="10"/><path class="dn" stroke="#35c46a" stroke-width="10"/>
    ${ST.map((_, i) => `<g class="n${i}" data-part="${['need', 'design', 'submit', 'fat', 'site', 'sat', 'built'][i]}"><circle cx="${X(i)}" cy="70" r="25" stroke="var(--draw)" stroke-width="5"/><text x="${X(i)}" y="79" text-anchor="middle" style="fill:#0e1a2e;font-size:26px;font-weight:800">${i + 1}</text></g>`).join('')}
    <g class="v-way"><rect x="130" y="126" width="380" height="118" rx="10" fill="#fff" stroke="var(--draw)" stroke-width="5"/><path d="M160 212H480M210 230H480" stroke="#b9c2cc" stroke-width="5"/><text class="dc" x="320" y="176" text-anchor="middle" style="fill:#0e1a2e;font-size:27px;font-weight:800"></text></g>
    <g class="v-cost"><path d="M50 250H620" stroke="var(--draw)" stroke-width="4"/>${ST.map((q, i) => `<rect class="k${i}" x="${X(i) - 24}" y="${246 - q[3] * 1.3}" width="48" height="${q[3] * 1.3 + 4}" rx="4"/>`).join('')}</g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const cm = choice('اعرض', [['way', 'الوثائق'], ['cost', 'ثمن الخطأ']], s.m, v => { s.m = v; }), ci = slider('المرحلة', '', 1, 7, 1, s.i + 1, v => { s.i = v - 1; });
  return {
    el, controls: [cm, ci],
    set(o) { Object.assign(s, o); cm.set(s.m); ci.set(s.i + 1); },
    frame(dt) {
      t += dt; const c = s.m === 'cost', q = ST[s.i]; $('.v-way', el).style.display = c ? 'none' : ''; $('.v-cost', el).style.display = c ? '' : 'none'; $('.dn', el).setAttribute('d', `M590 70H${X(s.i)}`);
      ST.forEach((_, i) => { $(`.n${i} circle`, el).style.fill = i < s.i ? '#7fd99a' : i === s.i ? '#ffd24a' : '#dfe5ea'; $('.k' + i, el).style.fill = i === s.i ? '#e03a2f' : '#9cc9ff'; });
      $(`.n${s.i} circle`, el).style.strokeWidth = 5 + Math.sin(t * 5) * 1.5;
      text(el, c ? { '.m1': s.i ? `خطأ اكتشفته في «${q[0]}» أغلى بكثير` : 'خطأ على الورق يصلحه قلم', '.m2': ['', 'تعيد الحساب والرسم', 'ترد المواد وتنتظر غيرها', 'يعاد تعديل اللوحة في المصنع', 'تكسر جدارًا وتسحب كابلًا', 'يتوقف التسليم كله', 'مصنع واقف وعميل غاضب'][s.i] || 'سؤال واحد الآن يوفر أسابيع', '.m3': 'الأعمدة للتوضيح: المعنى أن الثمن يتضاعف مع كل مرحلة' } : { '.dc': q[2], '.m1': `${s.i + 1}. ${q[0]}`, '.m2': q[1], '.m3': 'لا تبدأ مرحلة قبل أن توقع ورقة التي قبلها' });
    },
  };
}
