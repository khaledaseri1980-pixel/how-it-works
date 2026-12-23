// سيران متتابعان: السفلي يبدأ أولًا، وحساس ضوئي يعدّ الصناديق، وحبل طوارئ يوقف الاثنين.
import { $, choice, make, slider } from '../ui.js';
import { put, text } from './kit.js';

export default function () {
  const s = { cmd: 'run', v: 0.4, jam: false };
  let b = [], c = 0, v1 = 0, v2 = 0, ph1 = 0, ph2 = 0, tm = 0, gap = 9, blk = 0, trip = false, was = false;
  const belt = (x, y, w, k, n) => `<g data-part="${k}"><rect class="gap" x="${x}" y="${y}" width="${w}" height="44" rx="22"/><path class="bl ${k}" fill="none" stroke="var(--draw)" stroke-width="7" stroke-dasharray="14 6" d="M${x + 22} ${y}H${x + w - 22}A22 22 0 0 1 ${x + w - 22} ${y + 44}H${x + 22}A22 22 0 0 1 ${x + 22} ${y}"/><circle class="steel" cx="${x + 22}" cy="${y + 22}" r="13"/><circle class="steel" cx="${x + w - 22}" cy="${y + 22}" r="13"/><text class="onn" x="${x + w / 2}" y="${y + 29}" text-anchor="middle">${n}</text></g>`;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="سيران ناقلان بحساس وعدّاد وحبل طوارئ">
    <g data-part="estop"><path stroke="var(--p0)" stroke-width="4" d="M20 40H620"/><rect x="300" y="26" width="40" height="28" rx="5" fill="var(--or)"/><text class="sm" x="352" y="30">حبل الطوارئ</text></g>
    <g data-part="boxes"><g class="bx"></g></g>${belt(20, 150, 300, 'feed', 'M1')}${belt(310, 250, 310, 'main', 'M2')}
    <g data-part="sensor"><rect class="steel" x="520" y="172" width="22" height="34"/><path class="bm" stroke="var(--p0)" stroke-width="3" d="M531 206V250"/><text class="sm" x="531" y="162" text-anchor="middle">B1</text></g>
    <g data-part="counter"><rect class="lcd" x="450" y="326" width="170" height="56" rx="5"/><text class="ct" x="535" y="362" text-anchor="middle" style="fill:#10233f;font-size:24px;font-weight:600"></text></g>
    <text class="big st" x="20" y="348"></text><text class="mid s1" x="20" y="386"></text><text class="mid s2" x="20" y="418"></text></svg>`);
  const cc = choice('الأمر', [['run', 'تشغيل'], ['stop', 'إيقاف'], ['es', 'سحب حبل الطوارئ']], s.cmd, x => { s.cmd = x; });
  const sv = slider({ label: 'السرعة', min: 0.1, max: 1, step: 0.1, value: s.v, format: x => (+x).toFixed(1) + ' m/s' }, x => { s.v = x; });
  const cj = choice('صندوق عالق عند B1', [[false, 'لا'], [true, 'نعم']], s.jam, x => { s.jam = x === 'true'; });
  return {
    el, controls: [cc, sv, cj],
    set(o) { const { clear, ...r } = o; Object.assign(s, r); if (clear) { b = []; c = 0; v1 = v2 = tm = 0; gap = 9; } blk = 0; trip = false; cc.set(s.cmd); sv.set(s.v); cj.set(s.jam); },
    frame(dt) {
      if (!s.jam) { trip = false; }
      const run = s.cmd === 'run' && !trip, k = 200;          // بكسل لكل متر
      tm = run ? tm + dt : 0; const t2 = run ? s.v : 0, t1 = run && tm > 1.5 ? s.v : 0;
      if (s.cmd === 'es') v1 = v2 = 0; const ac = dt * 0.8; v2 += Math.max(-ac, Math.min(ac, t2 - v2)); v1 += Math.max(-ac, Math.min(ac, t1 - v1));
      ph1 += v1 * k * dt; ph2 += v2 * k * dt; gap += v1 * dt; if (gap > 0.55 && v1 > 0) { gap = 0; b.push({ x: 30, y: 116 }); }
      b.sort((p, q) => q.x - p.x);
      b.forEach((o, i) => {
        const on1 = o.x < 306, nx = o.x + (on1 ? v1 : v2) * k * dt; let lim = i ? b[i - 1].x - 40 : 1e9; if (s.jam && o.x <= 514) lim = Math.min(lim, 514);
        o.x = Math.max(o.x, Math.min(nx, lim)); const ty = o.x < 306 ? 116 : 216; if (o.y < ty) o.y = Math.min(ty, o.y + 260 * dt);
      });
      const cut = b.some(o => o.x < 531 && o.x + 34 > 531); if (cut && !was) c++; was = cut; blk = cut && run ? blk + dt : 0; if (blk > 3 / Math.max(0.3, s.v / 0.4)) trip = true;
      b = b.filter(o => o.x < 640);
      $('.bx', el).innerHTML = b.map(o => `<path fill="var(--copper)" stroke="var(--draw)" stroke-width="2" d="M${o.x.toFixed(1)} ${o.y.toFixed(1)}h34v34h-34z"/>`).join('');
      $('.bl.feed', el).style.strokeDashoffset = -ph1 % 20; $('.bl.main', el).style.strokeDashoffset = -ph2 % 20; put(el, '.bm', { stroke: cut ? 'var(--or)' : 'var(--p0)', d: cut ? 'M531 206V216' : 'M531 206V250' });
      text(el, { '.ct': String(c), '.st': trip ? 'انحشار: توقف تلقائي' : s.cmd === 'es' ? 'إيقاف طارئ' : s.cmd === 'stop' ? 'متوقف' : v1 ? 'يعمل' : 'M2 أولًا…', '.s1': `M1: ${v1.toFixed(1)} m/s`, '.s2': `M2: ${v2.toFixed(1)} m/s` });
    },
  };
}
