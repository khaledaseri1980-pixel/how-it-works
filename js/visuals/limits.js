// أربعة مفاتيح بفكرة واحدة: شيء يدفع، ونابض يقاوم، وتماس ينقلب. الدافع آلة أو ماء أو ضغط أو يد.
import { $, choice, slider } from '../ui.js';
import { board, flow, lamp, put, text } from './kit.js';

const M = {
  limit: ['نهاية الشوط', 'موضع الآلة', '%', 70, 66, 'الآلة'], float: ['العوامة', 'مستوى الماء', '%', 75, 45, 'الماء'],
  press: ['الضغط', 'الضغط', '%', 80, 50, 'الهواء أو الماء'], estop: ['الطوارئ', 'ضغطة اليد', '%', 60, -1, 'اليد'],
};
export default function () {
  const s = { m: 'limit', x: 30 }; let on = false, t = 0, X = 30;
  const el = board('مفتاح يدفعه جسم أو ماء أو ضغط أو يد، فينقلب تماساه', `
    <g data-part="push"><g class="g-limit"><path d="M20 130H330" stroke="var(--steel)" stroke-width="7"/><g class="mv"><path d="M-70 70H30L50 126H-70z" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/><path d="M18 134H52V148L42 160H18z" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="-14" y="106" text-anchor="middle" style="fill:#10233f">الآلة</text></g></g>
      <g class="g-float"><path d="M40 60V290H290V60" stroke="var(--draw)" stroke-width="4"/><rect class="wt" x="42" width="246" fill="var(--blue)" opacity=".45"/></g>
      <g class="g-press"><rect x="60" y="230" width="210" height="60" rx="6" fill="var(--blue)" opacity=".4"/><path d="M60 290H270M130 290V330M200 290V330" stroke="var(--draw)" stroke-width="4"/><g class="ps" fill="var(--blue)"></g></g>
      <g class="g-estop"><path class="hand" d="M120 0h90q14 0 14 14v18h-118v-18q0 -14 14 -14z" fill="#e2ab84" stroke="var(--draw)" stroke-width="3"/></g></g>
    <g data-part="act"><g class="a-limit"><g class="arm"><path d="M0 0V-74" stroke="var(--draw)" stroke-width="10"/><circle cy="-80" r="13" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/></g></g>
      <g class="a-float"><path d="M165 60V170" stroke="var(--draw)" stroke-width="4"/><g class="flt"><rect x="0" y="-22" width="92" height="44" rx="22" fill="var(--or)" stroke="var(--draw)" stroke-width="3"/><circle class="bl" cy="0" r="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="2"/></g></g>
      <g class="a-press"><path class="dia" stroke="var(--draw)" stroke-width="8"/><path class="rod" stroke="var(--draw)" stroke-width="7"/></g>
      <g class="a-estop"><g class="mush"><path d="M80 34Q84 -14 165 -14T250 34z" fill="#d9362b" stroke="var(--draw)" stroke-width="3"/><rect x="146" y="34" width="38" height="90" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/></g><rect x="70" y="210" width="190" height="90" rx="6" fill="#f0c000" stroke="var(--draw)" stroke-width="3"/><path class="lk" d="M126 200l18 12M204 200l-18 12" stroke="var(--draw)" stroke-width="7"/></g></g>
    <g data-part="spring"><path class="spr" stroke="var(--or)" stroke-width="5"/><text class="spt" x="0" y="0">نابض</text></g>
    <g data-part="nc"><path class="wire" d="M390 110H430M490 110H556V128"/><path class="cnc" stroke-width="7"/><circle class="term" cx="430" cy="110" r="6"/><circle class="term" cx="490" cy="110" r="6"/><text class="mid" x="460" y="150" text-anchor="middle">NC</text></g>
    <g data-part="no"><path class="wire" d="M390 260H430M490 260H556V278"/><path class="cno" stroke-width="7"/><circle class="term" cx="430" cy="260" r="6"/><circle class="term" cx="490" cy="260" r="6"/><text class="mid" x="460" y="300" text-anchor="middle">NO</text></g>
    <path class="wire" d="M390 110V260"/><g data-part="load">${lamp(556, 150, 'l1', 20)}<text x="556" y="204" text-anchor="middle">المحرك</text>${lamp(556, 300, 'l2', 20)}<text x="556" y="354" text-anchor="middle">بيان</text></g>
    <text class="big m1" x="470" y="396" text-anchor="middle"></text><text class="mid m2" x="180" y="396" text-anchor="middle"></text>`);
  const sd = slider({ label: 'مقدار الدفع', min: 0, max: 100, step: 1, value: s.x, format: v => `${v} %` }, v => { s.x = +v; }), cm = choice('المفتاح', Object.entries(M).map(([k, v]) => [k, v[0]]), s.m, v => { s.m = v; on = false; reset.hidden = v !== 'estop'; });
  const reset = choice('الزر', [['', 'حر'], ['r', 'لفّه لتحريره']], '', v => { if (v === 'r') { s.x = 0; on = false; sd.set(0); setTimeout(() => reset.set(''), 400); } }); reset.hidden = true;
  const spring = (x, y, h) => `M${x} ${y}` + [1, 2, 3, 4, 5, 6, 7].map(k => `L${x + (k % 2 ? 12 : -12)} ${(y + h * k / 8).toFixed(1)}`).join('') + `L${x} ${y + h}`;
  return {
    el, controls: [cm, sd, reset],
    set(o) { Object.assign(s, o); on = false; cm.set(s.m); sd.set(s.x); reset.hidden = s.m !== 'estop'; X = s.x; },
    frame(dt) {
      t += dt; X += (s.x - X) * Math.min(1, dt * 8); const m = M[s.m], q = X / 100;
      if (X >= m[3]) on = true; else if (X < m[4]) on = false;
      for (const k in M) { $('.g-' + k, el).style.display = $('.a-' + k, el).style.display = k === s.m ? '' : 'none'; }
      let sp = [0, 0, 0];
      if (s.m === 'limit') { put(el, '.mv', { transform: `translate(${100 + q * 140} 0)` }); const tip = 152 + q * 140, a = Math.asin(Math.max(0, tip - 233) / 80) * 57.3; put(el, '.arm', { transform: `translate(246 236) rotate(${a.toFixed(1)})` }); sp = [246, 250, 50 - a * 0.4]; }
      if (s.m === 'float') { const y = 284 - q * 200; put(el, '.wt', { y, height: 288 - y }); const a = Math.max(-62, Math.min(46, (X - 50) * 1.7)); put(el, '.flt', { transform: `translate(165 172) rotate(${(-a).toFixed(1)})` }); put(el, '.bl', { cx: a > 8 ? 22 : a < -8 ? 70 : 46 - a * 3 }); }
      if (s.m === 'press') { put(el, '.dia', { d: `M62 226Q165 ${226 - q * 80} 268 226` }); const top = 222 - q * 40; put(el, '.rod', { d: `M165 ${top}V${120 - q * 26}M135 ${120 - q * 26}H195` }); sp = [165, 40, 80 - q * 26]; $('.ps', el).innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${80 + (i * 37 + t * 20 * (1 + q * 4) ) % 180}" cy="${248 + (i * 17) % 34}" r="${3 + q * 4}"/>`).join(''); }
      if (s.m === 'estop') { const d = on ? 34 : Math.min(30, q * 44); put(el, '.mush', { transform: `translate(0 ${92 + d})` }); put(el, '.hand', { transform: `translate(0 ${on && s.x < 30 ? 4 : 18 + d + (s.x < 3 ? -20 : 0)})` }); $('.lk', el).style.stroke = on ? 'var(--bad)' : 'var(--draw)'; sp = [165, 218, 60 - d * 0.4]; }
      put(el, '.spr', { d: sp[2] ? spring(...sp) : 'M0 0' }); put(el, '.spt', { x: sp[0] + 20, y: sp[1] + 30 }); $('.spt', el).style.opacity = sp[2] ? 1 : 0;
      put(el, '.cnc', { d: on ? 'M430 110L484 78' : 'M430 110H490' }); put(el, '.cno', { d: on ? 'M430 260H490' : 'M430 260L484 228' });
      $('.cnc', el).style.stroke = on ? 'var(--draw)' : 'var(--or)'; $('.cno', el).style.stroke = on ? 'var(--or)' : 'var(--draw)';
      $('.l1 .glow', el).style.opacity = on ? 0 : 0.9; $('.l2 .glow', el).style.opacity = on ? 0.9 : 0; flow(el, t * 40, true);
      text(el, { '.m1': on ? 'انقلب: وقف المحرك' : 'المحرك يعمل', '.m2': s.m === 'estop' && on ? 'مقفول حتى تلفّه' : `الدافع: ${m[5]}` });
    },
  };
}
