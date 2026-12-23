// مقطع في لوحة: الكاوي يسخن الطرف والدائرة، والقصدير يذوب فوق حرارة انصهاره.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const MELT = { pb: 185, sac: 219 };
export default function () {
  const s = { T: 350, sec: 2, al: 'pb', side: 'both' };
  let t = 0;
  const el = board('مقطع في لوحة إلكترونية ونقطة لحام ومقياس حرارة', `
    <g data-part="board"><path d="M40 210H284V256H40zM316 210H560V256H316z" fill="#1f6b4a"/></g>
    <g data-part="pad"><path d="M220 198H288V256H310V198H380V210H312V268H286V210H220z" fill="var(--copper)"/></g>
    <g data-part="pin"><rect x="292" y="112" width="16" height="230" fill="var(--steel)" stroke="var(--draw)" stroke-width="1.5"/><rect x="240" y="300" width="120" height="44" rx="6" fill="#d8b888" stroke="var(--draw)" stroke-width="2"/></g>
    <g data-part="joint"><path class="jt" stroke="var(--draw)" stroke-width="2"/></g>
    <g data-part="iron" class="irn"><path d="M322 190L352 150L372 164L340 196z" fill="#c47a3a"/><path d="M352 150L420 70L452 96L372 164z" fill="var(--steel)" stroke="var(--draw)" stroke-width="2"/><path d="M420 70L470 14H520L452 96z" fill="var(--or)"/></g>
    <g data-part="wire"><path class="sw" stroke="#c9ced6" stroke-width="9" stroke-linecap="round" d="M80 70Q190 100 274 182"/><g class="fm" fill="var(--soft)">${[0, 1, 2].map(k => `<circle class="u${k}" r="${8 + k * 3}"/>`).join('')}</g></g>
    <g data-part="meter"><rect class="lcd" x="500" y="136" width="116" height="42" rx="5"/><text class="tt" x="558" y="164" text-anchor="middle" style="fill:#10233f;font-weight:700"></text></g>
    <text class="big r1" x="320" y="386" text-anchor="middle"></text><text class="mid r2" x="320" y="420" text-anchor="middle"></text>`);
  const ca = choice('القصدير', [['pb', 'برصاص 60/40'], ['sac', 'بلا رصاص']], s.al, v => { s.al = v; t = 0; }), ct = slider({ label: 'حرارة الكاوي', min: 200, max: 450, step: 10, value: s.T, format: v => v + ' °C' }, v => { s.T = v; t = 0; }), cs = slider({ label: 'مدة اللمس', min: 1, max: 10, step: 1, value: s.sec, format: v => v + ' s' }, v => { s.sec = v; t = 0; }), cd = choice('ماذا تسخن؟', [['both', 'الطرف والدائرة'], ['pin', 'الطرف وحده']], s.side, v => { s.side = v; t = 0; });
  return {
    el, controls: [ca, ct, cs, cd],
    set(o) { Object.assign(s, o); t = 0; ca.set(s.al); ct.set(s.T); cs.set(s.sec); cd.set(s.side); },
    frame(dt) {
      t += dt; if (t > s.sec + 4) t = 0; const on = t < s.sec, h = x => 25 + (s.T - 25) * (1 - Math.exp(-x / 0.8)) * 0.86, peak = h(s.sec), T = on ? h(t) : 25 + (peak - 25) * Math.exp(-(t - s.sec) / 1.6), m = MELT[s.al], ok = peak > m + 25, burn = s.T > 400 && s.sec > 4 || s.sec > 7, one = s.side === 'pin', q = Math.min(1, Math.max(0, on ? (h(t) - m) / 60 : peak > m ? 1 : 0)), hot = T > m;
      $('.irn', el).style.transform = on ? '' : 'translate(60px,-60px)'; $('.irn', el).style.opacity = on ? 1 : 0.35; $('.sw', el).style.transform = on ? '' : 'translate(-40px,-24px)';
      const w = one ? 14 : ok ? 62 : 34, H0 = ok ? 62 : 40; put(el, '.jt', { d: q < 0.05 ? '' : ok && !one ? `M${300 - w * q} 198Q${292 - 6 * q} 190 292 ${198 - H0 * q}H308Q${308 + 6 * q} 190 ${300 + w * q} 198z` : `M${300 - w * q} 196A${w * q} ${H0 * q * 0.8} 0 1 1 ${300 + w * q} 196z`, fill: burn && !on ? '#6b5a50' : ok ? (hot ? '#f4f7fb' : '#c3ccd8') : '#9aa0a8' });
      $('.fm', el).style.opacity = on && T > 150 ? 0.4 : 0; for (let k = 0; k < 3; k++) { const v = (t * 0.7 + k / 3) % 1; put(el, '.u' + k, { cx: 262 + Math.sin(v * 6 + k) * 12, cy: 170 - v * 120 }); }
      text(el, { '.tt': `${Math.round(T)} °C`, '.r1': one ? 'لم يلتصق بالدائرة' : burn ? 'محترق: قد تنفصل الدائرة' : ok ? 'لحام سليم' : 'لحام بارد', '.r2': one ? 'سخّن الطرف والنحاس معًا' : burn ? 'حرارة أو مدة زائدة' : ok ? 'لامع ومقعر كبركان صغير' : `لم تتجاوز النقطة حرارة الانصهار (${m} °C) بما يكفي` });
    },
  };
}
