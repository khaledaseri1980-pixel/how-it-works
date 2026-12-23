// تخطيط القلب: ملّي فولت على شاشة. والرنين: نواة هيدروجين تصطف ثم تجيب بموجة راديو.
import { $, choice } from '../ui.js';
import { board, put, sin, cos, TAU, text } from './kit.js';

const G = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), beat = p => 0.13 * G(p, 0.2, 0.03) - 0.12 * G(p, 0.335, 0.011) + G(p, 0.36, 0.013) - 0.24 * G(p, 0.388, 0.012) + 0.28 * G(p, 0.62, 0.05);
const HZ = 60;
export default function () {
  const s = { m: 'ecg', f: 'on', r: 'rest' }; let t = 0, k = 0;
  const el = board('جهاز تخطيط القلب أو الرنين المغناطيسي', `
    <g class="v-e"><g data-part="body"><circle cx="100" cy="58" r="28" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path d="M48 250V120Q48 92 80 92H120Q152 92 152 120V250" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path class="hrt" d="M0 14C-26 -8 -14 -24 0 -10C14 -24 26 -8 0 14z" fill="var(--bad)"/></g><g data-part="pads">${[[66, 118], [134, 118], [66, 214]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/>`).join('')}<path d="M75 118C120 60 170 70 214 92M143 118H214M75 214C150 214 170 150 214 144" stroke="var(--draw)" stroke-width="3"/></g><g data-part="amp"><path d="M214 72V164L286 118z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text x="241" y="123" text-anchor="middle">1000×</text><path d="M286 118H318" stroke="var(--draw)" stroke-width="4"/></g><g data-part="trace"><rect x="318" y="30" width="298" height="226" rx="10" fill="#10233f"/><path class="gr" stroke="#2a4368" stroke-width="1.5"/><path class="tr" stroke="#5ff0a0" stroke-width="3.5"/><text class="mid bp" x="560" y="60" text-anchor="middle" style="fill:#5ff0a0"></text></g></g>
    <g class="v-m"><g data-part="mag"><rect x="60" y="30" width="520" height="54" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><rect x="60" y="212" width="520" height="54" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="320" y="64" text-anchor="middle">ملف فائق التوصيل، 1.5 تسلا، 269− درجة</text></g><g data-part="spin" class="sp"></g><g data-part="rf"><path class="rf" stroke="var(--or)" stroke-width="4"/></g><text class="mid" x="320" y="246" text-anchor="middle">ملف الراديو: يرسل ثم يستمع</text></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const cm = choice('الجهاز', [['ecg', 'تخطيط القلب'], ['mri', 'الرنين']], s.m, v => { s.m = v; k = 0; }), cf = choice('مرشح التشويش', [['on', 'يعمل'], ['off', 'مطفأ']], s.f, v => { s.f = v; s.m = 'ecg'; cm.set('ecg'); }), cr = choice('خطوة الرنين', [['none', 'بلا مجال'], ['rest', 'مجال قوي'], ['pulse', 'نبضة راديو'], ['echo', 'استمع']], s.r, v => { s.r = v; s.m = 'mri'; cm.set('mri'); k = 0; });
  put(el, '.gr', { d: Array.from({ length: 11 }, (_, i) => `M${330 + i * 28} 36V250`).join('') + Array.from({ length: 8 }, (_, i) => `M324 ${44 + i * 28}H610`).join('') });
  return {
    el, controls: [cm, cf, cr],
    set(o) { Object.assign(s, o); cm.set(s.m); cf.set(s.f); cr.set(s.r); k = 0; },
    frame(dt) {
      t += dt; k += dt; const e = s.m === 'ecg'; $('.v-e', el).style.display = e ? '' : 'none'; $('.v-m', el).style.display = e ? 'none' : '';
      if (e) {
        const T = 60 / 72, no = s.f === 'off'; let d = ''; for (let i = 0; i <= 290; i++) { const x = t - (290 - i) / 290 * 2.6, p = ((x / T) % 1 + 1) % 1, v = beat(p) + (no ? 0.22 * sin(x * TAU * 17) + 0.1 * sin(x * 31) : 0); d += `${i ? 'L' : 'M'}${322 + i} ${(176 - v * 100).toFixed(1)}`; } put(el, '.tr', { d });
        const p = (t / T) % 1, z = 1 + 0.22 * G(p, 0.42, 0.08); put(el, '.hrt', { transform: `translate(112 158) scale(${z.toFixed(3)})` }); text(el, { '.bp': '72 bpm', '.m1': no ? 'تشويش الشبكة غطى النبضة' : p < 0.29 ? 'P: الأذينان ينقبضان' : p < 0.46 ? 'QRS: البطينان ينقبضان' : p < 0.76 ? 'T: البطينان يستعدان من جديد' : 'راحة قصيرة', '.m2': 'إشارة نحو 1 mV على الجلد، تُكبَّر ثم تُرسم', '.m3': no ? `أسلاك الجدار حولك تبث ${HZ} هرتز في جسمك` : '' });
      } else {
        let q = ''; const B = s.r !== 'none', th = s.r === 'pulse' ? Math.min(1, k / 1.6) * TAU / 4 : s.r === 'echo' ? TAU / 4 * Math.exp(-k / 2.2) : 0; for (let i = 0; i < 14; i++) { const x = 100 + (i % 7) * 73, y = 122 + Math.floor(i / 7) * 54, an = B ? th * cos(t * 9) * 1 : i * 2.4 + t * 0.6, dx = 21 * (B ? cos(th) * 1 : cos(an)), dy = 21 * (B ? sin(th) * sin(t * 9) : sin(an)); q += `<circle cx="${x}" cy="${y}" r="9" fill="var(--blue)"/><path d="M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}" stroke="var(--draw)" stroke-width="4"/><circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="5" fill="var(--bad)"/>`; } $('.sp', el).innerHTML = q;
        const am = s.r === 'pulse' && k < 1.6 ? 13 : s.r === 'echo' ? 11 * Math.exp(-k / 2.2) : 0; let d = ''; for (let i = 0; i <= 200; i++) d += `${i ? 'L' : 'M'}${70 + i * 2.5} ${(200 + am * sin(i * 0.55 - t * 14)).toFixed(1)}`; put(el, '.rf', { d: am > 0.3 ? d : 'M0 0' });
        text(el, { '.m1': { none: 'كل نواة في اتجاه', rest: 'أغلبها اصطف مع المجال', pulse: 'النبضة أمالتها', echo: 'تعود وتبث إشارة' }[s.r], '.m2': { none: 'نوى الهيدروجين في ماء جسمك', rest: 'كل واحدة إبرة بوصلة صغيرة', pulse: 'موجة راديو بنحو 64 ميجاهرتز بالضبط', echo: 'كل نسيج يعود بسرعة مختلفة، فتظهر الصورة' }[s.r], '.m3': 'رسم مبسط: الفرق الحقيقي نوى قليلة من كل مليون' });
      }
    },
  };
}
