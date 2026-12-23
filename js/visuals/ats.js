// شبكة ومولد وبيت، وبينهما مفتاح تحويل لا يصل الاثنين معًا. ويقارن بالخطأ القاتل: توصيل المولد بمقبس.
import { $, choice } from '../ui.js';
import { board, lamp, put, text } from './kit.js';

export default function () {
  const s = { g: 'on', w: 'ats' }; let t = 0, k = 9, pos = 'g', was = 'on', spin = 0;
  const el = board('شبكة ومولد يغذيان بيتًا عبر مفتاح تحويل', `
    <g data-part="grid"><path d="M50 190L86 40L122 190M62 140H110M70 104H102M46 62H126" stroke="var(--steel)" stroke-width="5"/><text class="mid" x="86" y="222" text-anchor="middle">الشبكة</text><path class="wire" d="M126 62H232V150H262"/><path class="wire dotflow fg" d="M126 62H232V150H262"/></g>
    <g data-part="worker"><circle cx="152" cy="104" r="11" fill="#e2ab84" stroke="var(--draw)" stroke-width="3"/><path d="M141 98a11 11 0 0 1 22 0z" fill="var(--or)" stroke="var(--draw)" stroke-width="2"/><path d="M152 116V152M152 126L132 108M152 152L143 180M152 152L161 180" stroke="var(--draw)" stroke-width="5"/><path class="zap" d="M122 80l12 10l-8 3l13 12" stroke="var(--bad)" stroke-width="5"/></g>
    <g data-part="gen"><rect x="36" y="300" width="124" height="84" rx="8" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/><g class="rot"><circle r="24" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path d="M-20 0H20M0 -20V20" stroke="var(--draw)" stroke-width="4"/></g><g class="smk" fill="var(--soft)"><circle cx="50" cy="284" r="6"/><circle cx="42" cy="268" r="9"/></g><text class="mid" x="98" y="414" text-anchor="middle">المولد</text></g>
    <g data-part="switch"><path class="wire gw" d="M160 342H232V250H262"/><path class="wire dotflow fm" d="M160 342H232V250H262"/><rect class="bx" x="254" y="120" width="112" height="160" rx="8" fill="none" stroke="var(--draw)" stroke-width="3" stroke-dasharray="7 6"/><circle class="term" cx="272" cy="150" r="7"/><circle class="term" cx="272" cy="250" r="7"/><circle class="term" cx="344" cy="200" r="7"/><path class="arm" stroke="var(--or)" stroke-width="8"/><text class="mid sw" x="310" y="106" text-anchor="middle"></text></g>
    <g data-part="house"><path class="wire" d="M344 200H452"/><path class="wire dotflow fh" d="M344 200H452"/><path d="M452 150L532 84L612 150V280H452z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/>${lamp(532, 190, 'l1', 24)}<text class="mid" x="532" y="262" text-anchor="middle">بيتك</text></g>
    <path class="bad" d="M160 342H532V280" stroke="var(--bad)" stroke-width="6" stroke-dasharray="10 7"/>
    <text class="big m1" x="400" y="388" text-anchor="middle"></text><text class="mid m2" x="400" y="422" text-anchor="middle"></text>`);
  const cg = choice('الشبكة', [['on', 'موجودة'], ['off', 'مقطوعة']], s.g, v => { s.g = v; }), cw = choice('توصيل المولد', [['ats', 'مفتاح تحويل'], ['plug', 'في مقبس البيت']], s.w, v => { s.w = v; k = 9; });
  return {
    el, controls: [cg, cw],
    set(o) { Object.assign(s, o); cg.set(s.g); cw.set(s.w); },
    frame(dt) {
      if (s.g !== was) { was = s.g; k = 0; } t += dt; k += dt; const off = s.g === 'off', ats = s.w === 'ats';
      const run = ats ? (off ? k > 1.2 : k < 5.4) && !(k > 5.4 && !off) : off; if (ats) pos = off ? (k > 3.2 ? 'm' : 'g') : (k > 2.4 ? 'g' : pos); else pos = 'g';
      const live = ats ? (pos === 'g' ? !off : run && (!off || k > 3.2)) : true; spin += run ? dt * 500 : 0;
      put(el, '.rot', { transform: `translate(98 342) rotate(${(spin % 360).toFixed(0)})` }); $('.smk', el).style.opacity = run ? 0.35 + 0.25 * Math.sin(t * 5) : 0;
      put(el, '.arm', { d: pos === 'g' ? 'M344 200L272 150' : 'M344 200L272 250' });
      const back = !ats && off; el.style.setProperty('--pc', (-t * 40 % 20).toFixed(1));
      for (const [c, on] of [['.fg', !off || back], ['.fm', ats && run], ['.fh', live]]) $(c, el).style.opacity = on ? 1 : 0;
      $('.gw', el).style.opacity = ats ? 1 : 0; $('.bx', el).style.opacity = ats ? 1 : 0.15; $('.bad', el).style.opacity = ats ? 0 : 1; $('.zap', el).style.opacity = back && t % 0.5 < 0.3 ? 1 : 0;
      $('.l1 .glow', el).style.opacity = live ? 0.9 : 0;
      text(el, { '.sw': ats ? 'مفتاح التحويل' : 'لا مفتاح', '.m1': back ? 'خطر قاتل' : !ats ? 'توصيل محظور' : off ? (k < 1.2 ? 'ينتظر لحظة' : k < 3.2 ? 'المولد يبدأ' : 'البيت على المولد') : pos === 'm' ? 'يتأكد من عودتها' : run ? 'المولد يبرد' : 'البيت على الشبكة', '.m2': back ? 'الجهد خرج إلى الشارع والعامل يلمسه' : !ats ? 'عودة الشبكة تصطدم بالمولد' : 'لا يصل المصدرين معًا أبدًا' });
    },
  };
}
