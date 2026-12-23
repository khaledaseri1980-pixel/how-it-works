// سير ينقل قطعًا أمام حساس تختاره: أي حساس يرى أي مادة، ومن أي بعد؟
import { $, choice } from '../ui.js';
import { board, lamp, put, text } from './kit.js';

// لكل نوع: الاسم، ثم حكمه على كل قطعة [يكشف؟، السبب]
const OB = { steel: ['حديد', '#9aa7b8'], alu: ['ألمنيوم', '#dfe6ee'], plastic: ['بلاستيك أسود', '#20262f'], glass: ['زجاج شفاف', 'rgba(150,200,240,.28)'], mirror: ['علبة لامعة', '#f4f8fc'] };
const KIND = {
  ind: ['حثي', '4 mm', { steel: [1, 'المعدن أضعف المجال المغناطيسي'], alu: [0, 'مداه للألمنيوم أقصر كثيرًا، فلا يصل إليه'], plastic: [0, 'لا يحس إلا بالمعدن'], glass: [0, 'لا يحس إلا بالمعدن'], mirror: [0, 'رقيقة الألمنيوم أبعد من مداه القصير'] }],
  cap: ['سعوي', '10 mm', { steel: [1, 'أي مادة تقترب تغير السعة'], alu: [1, 'أي مادة تقترب تغير السعة'], plastic: [1, 'البلاستيك أيضًا، لكن بمدى أقصر'], glass: [1, 'الزجاج يزيد السعة فيراه'], mirror: [1, 'أي مادة تقترب تغير السعة'] }],
  beam: ['ضوئي متقابل', 'أمتار', { steel: [1, 'حجب الشعاع'], alu: [1, 'حجب الشعاع'], plastic: [1, 'اللون لا يهم ما دام يحجب'], glass: [0, 'الضوء يعبر الزجاج'], mirror: [1, 'حجب الشعاع، واللمعان لا يخدعه'] }],
  retro: ['ضوئي بعاكس', 'بضعة أمتار', { steel: [1, 'لم يرجع الضوء من العاكس'], alu: [1, 'سطح خشن لا يعيد الضوء مستقيمًا'], plastic: [1, 'لم يرجع الضوء من العاكس'], glass: [0, 'عبر الضوء الزجاج ذهابًا وإيابًا'], mirror: [0, 'اللامع أعاد الضوء كأنه العاكس'] }],
  diff: ['ضوئي منتشر', 'عشرات السنتيمترات', { steel: [1, 'ارتد عنه ضوء كاف'], alu: [1, 'ارتد عنه ضوء كاف'], plastic: [0, 'الأسود يبتلع الضوء'], glass: [0, 'أغلب الضوء يعبره'], mirror: [1, 'ارتد عنه الضوء، ويفوته إذا مال'] }],
  us: ['فوق صوتي', 'حتى أمتار', { steel: [1, 'ارتد الصدى'], alu: [1, 'ارتد الصدى'], plastic: [1, 'الصدى لا يهمه اللون'], glass: [1, 'الصوت لا يعبر الزجاج كالضوء'], mirror: [1, 'ارتد الصدى'] }],
};
export default function () {
  const s = { k: 'ind', o: 'steel' }; let t = 0;
  const el = board('سير يحمل قطعة أمام حساس، ولمبة تبين هل كشفها', `
    <g data-part="target"><rect x="20" y="300" width="430" height="22" rx="11" fill="var(--steel)" stroke="var(--draw)" stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map(i => `<circle class="term" cx="${40 + i * 78}" cy="311" r="6"/>`).join('')}<g class="ob"><rect class="obr" x="-36" y="214" width="72" height="86" rx="6" stroke="var(--draw)" stroke-width="3"/><text class="obn mid" y="350" text-anchor="middle"></text></g></g>
    <g data-part="field"><path class="mag" d="M208 122q26 26 52 0M196 126q38 52 76 0M184 130q50 80 100 0" stroke="var(--blue)" stroke-width="3"/><path class="ray r1" stroke="var(--bad)" stroke-width="4"/><path class="ray r2" stroke="var(--bad)" stroke-width="4" stroke-dasharray="7 6"/><g class="ech" stroke="var(--blue)" stroke-width="3">${[0, 1, 2].map(i => `<path class="e${i}"/>`).join('')}</g></g>
    <g data-part="sensor"><rect x="196" y="32" width="76" height="84" rx="8" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/><circle class="led" cx="234" cy="52" r="7"/><text x="234" y="94" text-anchor="middle" style="fill:#fff" class="sn"></text></g>
    <g data-part="far"><g class="rx"><rect x="200" y="372" width="68" height="34" rx="6" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/><text x="234" y="395" text-anchor="middle" style="fill:#fff">مستقبل</text></g><g class="rf"><rect x="190" y="374" width="88" height="16" rx="3" fill="var(--ok,#1f9d61)" stroke="var(--draw)" stroke-width="2"/><path d="M196 382l8 -6l8 6l8 -6l8 6l8 -6l8 6l8 -6l8 6l8 -6l8 6" stroke="#fff" stroke-width="2"/><text x="296" y="390">عاكس</text></g></g>
    <g data-part="out"><path class="wire" d="M272 74H548V112"/>${lamp(548, 134, 'l1', 22)}<text class="big v" x="548" y="212" text-anchor="middle"></text></g>
    <text class="mid w1" x="548" y="256" text-anchor="middle"></text><text class="w2" x="548" y="284" text-anchor="middle"></text><text class="mid w3" x="470" y="424" text-anchor="middle"></text>`);
  const ck = choice('الحساس', Object.entries(KIND).map(([k, v]) => [k, v[0]]), s.k, v => { s.k = v; }), co = choice('القطعة', Object.entries(OB).map(([k, v]) => [k, v[0]]), s.o, v => { s.o = v; });
  return {
    el, controls: [ck, co],
    set(o) { Object.assign(s, o); ck.set(s.k); co.set(s.o); t = 0; },
    frame(dt) {
      t += dt; const u = (t * 0.22 + 0.4) % 1, x = 60 + u * 350, K = KIND[s.k], on = Math.abs(x - 234) < 36, hit = on && K[2][s.o][0], opt = 'beam retro diff'.includes(s.k), pass = s.o === 'glass';
      put(el, '.ob', { transform: `translate(${x.toFixed(1)} 0)` }); $('.obr', el).style.fill = OB[s.o][1];
      $('.mag', el).style.opacity = s.k === 'ind' || s.k === 'cap' ? (hit ? 0.35 : 1) : 0;
      const far = s.k === 'diff' ? 298 : 372, stop = on && !pass ? 214 : far, back = s.k === 'retro' ? (on && !pass && s.o !== 'mirror' ? 0 : 1) : s.k === 'diff' && hit;
      put(el, '.r1', { d: opt ? `M${s.k === 'beam' ? 234 : 224} 118V${stop}` : 'M0 0' }); put(el, '.r2', { d: opt && back && s.k !== 'beam' ? `M246 ${stop}V118` : 'M0 0', 'stroke-dashoffset': (t * 60 % 13).toFixed(1) });
      const end = on ? 212 : 298; for (let i = 0; i < 3; i++) { const q = (t * 0.7 + i / 3) % 1, y = 122 + (end - 122) * (q < 0.5 ? q * 2 : 2 - q * 2); put(el, '.e' + i, { d: s.k === 'us' ? (q < 0.5 ? `M${234 - 26} ${y}q26 16 52 0` : `M${234 - 26} ${y}q26 -16 52 0`) : 'M0 0' }); }
      $('.rx', el).style.opacity = s.k === 'beam' ? 1 : 0; $('.rf', el).style.opacity = s.k === 'retro' ? 1 : 0;
      $('.led', el).style.fill = hit ? '#ffd23a' : '#0c2c66'; $('.l1 .glow', el).style.opacity = hit ? 0.9 : 0;
      text(el, { '.sn': K[0].split(' ').pop(), '.v': on ? (hit ? 'كشفها' : 'لم يرها') : 'ينتظر', '.obn': OB[s.o][0], '.w1': 'المدى المعتاد', '.w2': K[1], '.w3': K[2][s.o][1] });
    },
  };
}
