// كهرباء السيارة: البطارية تبدأ المحرك، ثم الدينمو يغذي كل شيء ويشحنها. الفولتميتر يحكي أين العطل.
import { $, choice } from '../ui.js';
import { board, lamp, put, text } from './kit.js';

const V = { good: { off: 12.6, crank: 10.6, run: 14.2, dead: 12.2 }, weak: { off: 11.9, crank: 8.4, run: 13.9, dead: 11.6 } };
export default function () {
  const s = { m: 'off', b: 'good' }; let t = 0, v = 12.6, a = 0;
  const el = board('بطارية وسلف ودينمو ومصباح وفولتميتر في سيارة', `
    <g data-part="wires"><path class="wire" d="M108 232V70H560V100M300 70V136M430 70V136"/><path class="wire dotflow f1" d="M108 232V70H300V136"/><path class="wire dotflow f2" d="M430 136V70H108V232"/><path class="wire dotflow f3" d="M430 70H560V100"/><path class="wire" d="M176 232V340H560V160M300 262V340M430 262V340"/></g>
    <g data-part="battery"><rect x="70" y="232" width="142" height="86" rx="6" fill="var(--blue)" stroke="var(--draw)" stroke-width="4"/><rect x="96" y="220" width="24" height="14" fill="#d9362b" stroke="var(--draw)" stroke-width="2"/><rect x="164" y="220" width="24" height="14" fill="#20262f"/><text class="mid" x="141" y="282" text-anchor="middle" style="fill:#fff">12 V</text></g>
    <g data-part="starter"><rect x="250" y="136" width="100" height="126" rx="12" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><g class="r1"><circle r="30" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path d="M-26 0H26M0 -26V26" stroke="var(--draw)" stroke-width="5"/></g><text class="mid" x="300" y="160" text-anchor="middle">السلف</text></g>
    <g data-part="alternator"><rect x="380" y="136" width="100" height="126" rx="12" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><g class="r2"><circle r="30" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/><path d="M-20 -20L20 20M20 -20L-20 20" stroke="var(--draw)" stroke-width="5"/></g><text class="mid" x="430" y="160" text-anchor="middle">الدينمو</text></g>
    <g data-part="lamp">${lamp(560, 130, 'l1', 26)}<text class="mid" x="518" y="194" text-anchor="middle">المصابيح</text></g>
    <g data-part="meter"><rect class="lcd" x="30" y="100" width="150" height="62" rx="6"/><text class="vv big" x="105" y="142" text-anchor="middle" style="fill:#10233f"></text></g>
    <text class="big m1" x="330" y="384" text-anchor="middle"></text><text class="mid m2" x="330" y="420" text-anchor="middle"></text>`);
  const cm = choice('السيارة', [['off', 'مطفأة'], ['crank', 'لحظة التشغيل'], ['run', 'تعمل'], ['dead', 'تعمل والدينمو تالف']], s.m, x => { s.m = x; }), cb = choice('البطارية', [['good', 'سليمة'], ['weak', 'ضعيفة']], s.b, x => { s.b = x; });
  return {
    el, controls: [cm, cb],
    set(o) { Object.assign(s, o); cm.set(s.m); cb.set(s.b); },
    frame(dt) {
      t += dt; v += (V[s.b][s.m] - v) * Math.min(1, dt * 6); const w = s.b === 'weak', c = s.m === 'crank', r = s.m === 'run', e = r || s.m === 'dead';
      a = (a + dt * (c ? (w ? 70 : 420) : 0)) % 360; put(el, '.r1', { transform: `translate(300 199) rotate(${a.toFixed(0)})` }); put(el, '.r2', { transform: `translate(430 199) rotate(${(e ? t * 600 % 360 : 0).toFixed(0)})` });
      el.style.setProperty('--pc', (-t * 40 % 20).toFixed(1)); $('.f1', el).style.opacity = c ? 1 : 0; $('.f2', el).style.opacity = r ? 1 : 0; $('.f3', el).style.opacity = 1;
      $('.l1 .glow', el).style.opacity = Math.max(0.12, Math.min(1, (v - 7) / 6.5));
      text(el, { '.vv': v.toFixed(1) + ' V', '.m1': c ? (w ? 'دوران بطيء أو طقطقة' : 'السلف يدير المحرك') : r ? 'الدينمو يغذي ويشحن' : s.m === 'dead' ? 'البطارية وحدها تفرغ' : w ? 'البطارية ناقصة الشحن' : 'البطارية مشحونة', '.m2': c ? (w ? 'هبط تحت 9.6: بطارية ضعيفة أو وصلة متأكسدة' : 'هبوط مؤقت، وهو طبيعي فوق 9.6') : r ? 'نحو 13.5 إلى 14.7 والمحرك يعمل' : s.m === 'dead' ? 'أقل من 13 والمحرك يعمل: افحص الدينمو وسيره' : 'سليمة: نحو 12.6 بعد راحة' });
    },
  };
}
