// أنظمة الإنارة: إنارة الطوارئ، ثم تعتيم كل كشاف بعنوانه، ثم أعمدة الشارع.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

export default function () {
  const s = { m: 'emg', p: '1', day: 30, sp: 30 }; let t = 0, off = 0;
  const F = [0, 1, 2, 3], el = board('إنارة الطوارئ والتحكم بالإنارة وأعمدة الشارع', `
    <g class="v-emg"><path d="M40 30H600V240H40z" class="room" stroke="var(--draw)" stroke-width="5"/><g data-part="main">${[150, 320, 490].map(x => `<rect class="ml" x="${x - 45}" y="34" width="90" height="12"/>`).join('')}</g><g data-part="emg">${[110, 320, 530].map(x => `<path class="ec" d="M${x - 8} 60L${x - 80} 236H${x + 80}L${x + 8} 60z" fill="#ffe08a"/><rect class="eb" x="${x - 16}" y="50" width="32" height="12" stroke="var(--draw)" stroke-width="2"/>`).join('')}</g><g data-part="exit"><rect x="500" y="92" width="78" height="38" fill="#1f8f4d"/><path d="M560 111H520M532 101L520 111L532 121" stroke="#fff" stroke-width="5" fill="none"/></g></g>
    <g class="v-dali"><rect data-part="win" x="34" y="60" width="26" height="150" stroke="var(--draw)" stroke-width="4" class="wn"/>${F.map(i => `<g data-part="lum"><path class="dc" d="M${146 + i * 126} 60L${100 + i * 126} 226H${200 + i * 126}L${166 + i * 126} 60z" fill="#ffe08a"/><rect x="${122 + i * 126}" y="46" width="68" height="14" fill="var(--steel)" stroke="var(--draw)" stroke-width="2"/><text class="mid dv" x="${156 + i * 126}" y="252" text-anchor="middle"></text></g>`).join('')}<path data-part="bus" d="M60 26H560" stroke="var(--blue)" stroke-width="4" stroke-dasharray="9 6"/></g>
    <g class="v-st"><path data-part="road" d="M20 232H620" stroke="var(--draw)" stroke-width="12"/><g class="poles" data-part="pole"></g></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('النظام', [['emg', 'الطوارئ'], ['dali', 'التعتيم الذكي'], ['st', 'الشارع']], s.m, v => { s.m = v; }), cp = choice('كهرباء المبنى', [['1', 'موجودة'], ['0', 'انقطعت']], s.p, v => { s.p = v; off = 0; go('emg'); }), cd = slider('ضوء النهار من النافذة', '%', 0, 100, 5, s.day, v => { s.day = +v; go('dali'); }), cs = slider('المسافة بين الأعمدة', 'm', 20, 60, 5, s.sp, v => { s.sp = +v; go('st'); });
  return {
    el, controls: [cm, cp, cd, cs],
    set(o) { Object.assign(s, o); off = 0; cm.set(s.m); cp.set(s.p); cd.set(s.day); cs.set(s.sp); },
    frame(dt) {
      t += dt; let bad = false; for (const k of ['emg', 'dali', 'st']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'emg') {
        const on = s.p === '1'; off = on ? 0 : off + dt; const e = on ? 0 : Math.min(1, off / 1.2); $('.room', el).style.fill = on ? 'color-mix(in srgb,#ffe08a 35%,var(--sheet))' : '#141b29'; el.querySelectorAll('.ml').forEach(n => { n.style.fill = on ? '#ffd24a' : '#4a5260'; }); el.querySelectorAll('.ec').forEach(n => { n.style.opacity = e * 0.45; }); el.querySelectorAll('.eb').forEach(n => { n.style.fill = e ? '#ffd24a' : '#35c46a'; });
        text(el, { '.m1': on ? 'البطاريات تشحن بهدوء' : 'أضاءت وحدها من بطاريتها', '.m2': on ? 'النقطة الخضراء: الشحن سليم' : 'المطلوب عادة 1 lux على الأقل في وسط طريق الخروج', '.m3': on ? 'لوحة الخروج مضاءة دائمًا' : 'نصف الضوء خلال 5 s، وكله خلال 60 s' });
      } else if (s.m === 'dali') {
        let sum = 0; F.forEach(i => { const day = s.day / 100 * [1, 0.6, 0.3, 0.12][i], v = Math.max(10, Math.round((1 - day) * 100)); sum += v; const n = el.querySelectorAll('.dc')[i]; n.style.opacity = v / 100 * 0.75; el.querySelectorAll('.dv')[i].textContent = v + '%'; }); $('.wn', el).style.fill = `color-mix(in srgb,#8fd0ff ${s.day}%,#1a2436)`;
        text(el, { '.m1': `الاستهلاك ${Math.round(sum / 4)}% من الكامل`, '.m2': 'القريب من النافذة يعتم أكثر، وضوء المكتب ثابت', '.m3': 'لكل كشاف عنوان على سلكي تحكم، حتى 64 عنوانًا' });
      } else {
        const px = s.sp * 7, n = []; for (let x = 60; x < 620; x += px) n.push(x); const h = n.map(x => `<path d="M${x - 9} 74L${x - 120} 228H${x + 120}L${x + 9} 74z" fill="#ffe08a" opacity=".45"/><path d="M${x} 230V74" stroke="var(--draw)" stroke-width="6"/><rect x="${x - 18}" y="64" width="36" height="12" fill="var(--steel)" stroke="var(--draw)" stroke-width="2"/>`).join(''); const g = $('.poles', el); if (g.dataset.n !== String(s.sp)) { g.innerHTML = h; g.dataset.n = s.sp; } bad = s.sp > 35;
        text(el, { '.m1': bad ? 'بقع مظلمة بين الأعمدة' : 'الضوء متصل على الطريق', '.m2': bad ? 'العين لا ترى المشاة بين بقعتين مضيئتين' : 'الانتظام أهم من شدة الضوء تحت العمود', '.m3': 'رسم مبسط: المسافة الحقيقية تحسب من ارتفاع العمود والعدسة' });
      }
      $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
