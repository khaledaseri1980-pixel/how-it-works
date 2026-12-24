// كهرباء البحر وباطن الأرض: بئر حارة، ومد وجزر، وعوامة موج.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'geo', d: 2, h: 1.5 }; let t = 0, a = 0;
  const fan = (x, y, r, k) => `<g data-part="${k}"><circle cx="${x}" cy="${y}" r="${r}" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><g class="fn" data-c="${x} ${y}">${[0, 60, 120].map(q => `<path d="M${x} ${y - r + 6}V${y + r - 6}" stroke="#ffb020" stroke-width="7" transform="rotate(${q} ${x} ${y})"/>`).join('')}</g></g>`;
  const el = board('طاقة لا تغيب مع الغروب', `
    <g class="v-geo"><rect x="0" y="118" width="640" height="142" fill="#a07a4c"/><rect data-part="hot" x="0" y="206" width="640" height="54" fill="#e0532f"/><path data-part="wells" class="wl" stroke="#5cb8ff" stroke-width="14" fill="none"/><path class="wh" stroke="#ff6a4a" stroke-width="14" fill="none"/><g class="bb">${[...Array(6)].map(() => '<circle r="5" fill="#fff"/>').join('')}</g><path d="M480 118V76H400" fill="none" stroke="#ff6a4a" stroke-width="10"/>${fan(360, 76, 36, 'turb')}<path d="M324 76H160V118" fill="none" stroke="#5cb8ff" stroke-width="10"/><g data-part="gen"><rect x="230" y="20" width="60" height="38" rx="6" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><path d="M290 40L334 58" stroke="var(--draw)" stroke-width="5"/></g></g>
    <g class="v-tide"><rect class="sea" x="0" width="300" fill="#5cb8ff"/><rect class="bay" x="340" width="300" fill="#5cb8ff"/><rect data-part="dam" x="296" y="40" width="48" height="210" fill="#aab2bd" stroke="var(--draw)" stroke-width="4"/>${fan(320, 210, 24, 'turb')}<path d="M0 250H640V262H0Z" fill="#a07a4c"/><text class="mid" x="120" y="34" text-anchor="middle">البحر</text><text class="mid" x="520" y="34" text-anchor="middle">الخليج</text></g>
    <g class="v-wav"><path class="wv" fill="#5cb8ff"/><g data-part="buoy" class="by"><path d="M-46 0H46L34 30H-34Z" fill="#e03a2f" stroke="var(--draw)" stroke-width="4"/><path d="M0 0V-36" stroke="var(--draw)" stroke-width="6"/><circle cy="-40" r="8" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"/></g><path class="ch" stroke="var(--draw)" stroke-width="5"/><g data-part="pto"><rect x="290" y="214" width="60" height="42" rx="5" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/></g><rect class="pwr" x="520" width="40" fill="#35c46a"/><rect x="520" y="40" width="40" height="110" fill="none" stroke="var(--draw)" stroke-width="4"/></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['geo', 'حرارة الأرض'], ['tide', 'المد والجزر'], ['wav', 'الموج']], s.m, v => { s.m = v; }), cd = slider('عمق البئر', 'km', 0.5, 4, 0.5, s.d, v => { s.d = +v; go('geo'); }), ch = slider('ارتفاع الموج', 'm', 0, 4, 0.5, s.h, v => { s.h = +v; go('wav'); });
  return {
    el, controls: [cm, cd, ch],
    set(o) { Object.assign(s, o); cm.set(s.m); cd.set(s.d); ch.set(s.h); },
    frame(dt) {
      t += dt; for (const k of ['geo', 'tide', 'wav']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; let w = 0;
      if (s.m === 'geo') {
        const T = 25 + s.d * 60, y = 128 + s.d * 28; w = T >= 100 ? (T - 80) / 40 : 0; $('.wl', el).setAttribute('d', `M160 118V${y}H320`); $('.wh', el).setAttribute('d', `M320 ${y}H480V118`); $('.wh', el).style.stroke = T < 100 ? '#e8a060' : '#ff5a3a'; el.querySelectorAll('.bb circle').forEach((c, i) => { const L1 = y - 118, L = 320 + 2 * L1, q = ((t * (0.05 + w * 0.06) + i / 6) % 1) * L; c.setAttribute('cx', q < L1 ? 160 : q < L1 + 320 ? 160 + q - L1 : 480); c.setAttribute('cy', q < L1 ? 118 + q : q < L1 + 320 ? y : y - (q - L1 - 320)); });
        text(el, { '.m1': T < 100 ? `${T}°: لا يكفي، لكنه يدفئ البيوت` : `ماء حرارته ${T}° يدير توربينًا`, '.m2': 'ينزل الماء باردًا ويصعد ساخنًا، ثم يعاد', '.m3': 'هنا نحو 60° لكل كيلومتر: منطقة حارة. والعادي نصفها' });
      } else if (s.m === 'tide') {
        const c = t * 0.35, A = 110 + 42 * Math.sin(c), b = 110 + 42 * Math.sin(c - 0.9), d = A - b; w = d / 9; $('.sea', el).setAttribute('y', 250 - A); $('.sea', el).setAttribute('height', A); $('.bay', el).setAttribute('y', 250 - b); $('.bay', el).setAttribute('height', b);
        text(el, { '.m1': Math.abs(d) < 8 ? 'تساوى الماءان: توقف قصير' : d > 0 ? 'المد يدخل ويدير التوربين' : 'الجزر يخرج ويديره عكسًا', '.m2': 'القمر يرفع البحر وينزله مرتين في اليوم تقريبًا', '.m3': 'موعده معروف قبل سنين، بعكس الريح والشمس' });
      } else {
        const H = s.h * 9, Y = x => 120 + H * Math.sin(x * 0.02 - t * 1.7); let d = 'M0 260'; for (let x = 0; x <= 640; x += 10) d += `L${x} ${Y(x).toFixed(1)}`; $('.wv', el).setAttribute('d', d + 'L640 260Z'); const y = Y(320); $('.by', el).setAttribute('transform', `translate(320 ${y - 14})`); $('.ch', el).setAttribute('d', `M320 ${y + 16}V214`); const p = Math.min(1, (s.h / 4) ** 2) * 108; $('.pwr', el).setAttribute('height', p); $('.pwr', el).setAttribute('y', 149 - p);
        text(el, { '.m1': s.h ? `موج ${s.h} متر: قدرة ${s.h >= 3 ? 'كبيرة' : s.h >= 1.5 ? 'متوسطة' : 'قليلة'}` : 'بحر ساكن: لا كهرباء', '.m2': 'ضعف الارتفاع يعطي أربعة أضعاف القدرة', '.m3': 'لكن عاصفة واحدة قد تحطم الجهاز، وهذه مشكلته' });
      }
      a += dt * w * 200; el.querySelectorAll('.fn').forEach(n => n.setAttribute('transform', `rotate(${a % 360} ${n.dataset.c})`));
    },
  };
}
