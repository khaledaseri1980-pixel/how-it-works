// تحليل الشبكات: من أين تمشي القدرة؟ وماذا لو سقط خط؟ وحد الاستقرار.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'flow', l: 100, b: 40, o: '0', p: 50 }; let t = 0, d = 30, sl = 0;
  const bus = (x, y, k, a, c) => `<g data-part="${k}"><rect x="${x - 58}" y="${y - 24}" width="116" height="48" rx="8" fill="${c}" stroke="var(--draw)" stroke-width="4"/><text x="${x}" y="${y + 7}" text-anchor="middle" style="fill:#0e1a2e;font-size:18px;font-weight:800">${a}</text></g>`;
  const L = { ac: [120, 54, 320, 226, 176, 158], bc: [520, 54, 320, 226, 464, 158], ab: [178, 54, 462, 54, 320, 38] };
  const el = board('الكهرباء لا تسأل من أين تمشي', `
    <g class="v-flow"><g data-part="lines">${Object.entries(L).map(([k, [a, b, c, e, x, y]]) => `<path class="l-${k}" d="M${a} ${b}L${c} ${e}" stroke-width="8"/><g class="d-${k}">${[0, 1, 2, 3].map(() => '<circle r="6" fill="#1f5fd0" stroke="#fff" stroke-width="2"/>').join('')}</g><text class="big t-${k}" x="${x}" y="${y}" text-anchor="middle"></text>`).join('')}</g>${bus(120, 54, 'slack', 'محطة أ', '#ffd24a')}${bus(520, 54, 'pv', 'محطة ب', '#ffd24a')}${bus(320, 226, 'pq', 'المدينة', '#9cc9ff')}<text class="mid gna" x="120" y="102" text-anchor="middle"></text><text class="mid gnb" x="520" y="102" text-anchor="middle"></text><text class="mid vc" x="440" y="232" text-anchor="middle"></text></g>
    <g class="v-ang" data-part="ang"><circle cx="220" cy="134" r="96" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><path class="a1" d="M220 134V52" stroke="#2f7fe0" stroke-width="10" stroke-linecap="round"/><path class="a2" d="M220 134V52" stroke="#e03a2f" stroke-width="10" stroke-linecap="round"/><path class="sp" fill="none" stroke="#ffb020" stroke-width="5"/><circle cx="220" cy="134" r="10" fill="var(--draw)"/><path d="M370 226H620M370 226V50" stroke="var(--draw)" stroke-width="4"/><path d="${[...Array(26)].map((_, i) => `${i ? 'L' : 'M'}${370 + i * 9.6} ${(226 - 150 * Math.sin(i / 25 * Math.PI)).toFixed(1)}`).join('')}" fill="none" stroke="var(--blue)" stroke-width="5"/><path class="pl" stroke="#e03a2f" stroke-width="3" stroke-dasharray="8 6"/><circle class="op" r="10" fill="#e03a2f" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="495" y="250" text-anchor="middle">الزاوية</text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['flow', 'سريان القدرة'], ['ang', 'حد الاستقرار']], s.m, v => { s.m = v; }), cl = slider('حمل المدينة', 'MW', 20, 180, 10, s.l, v => { s.l = +v; go('flow'); }), cb = slider('توليد المحطة ب', 'MW', 0, 180, 10, s.b, v => { s.b = +v; go('flow'); }), co = choice('خط أ - المدينة', [['0', 'يعمل'], ['1', 'مفصول']], s.o, v => { s.o = v; go('flow'); }), cp = slider('القدرة المنقولة', '%', 0, 110, 5, s.p, v => { s.p = +v; if (v <= 95) sl = 0; go('ang'); });
  return {
    el, controls: [cm, cl, cb, co, cp],
    set(o) { Object.assign(s, o); sl = 0; cm.set(s.m); cl.set(s.l); cb.set(s.b); co.set(s.o); cp.set(s.p); },
    frame(dt) {
      t += dt; for (const k of ['flow', 'ang']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; $('.m1', el).style.fill = '';
      if (s.m === 'flow') {
        const A = s.l - s.b, out = s.o === '1', f = out ? { ac: 0, bc: s.l, ab: A } : { ac: (2 * A + s.b) / 3, bc: (2 * s.b + A) / 3, ab: (A - s.b) / 3 }, V = 100 - s.l * (out ? 0.09 : 0.035); let bad = '';
        for (const [k, [a, b, c, e]] of Object.entries(L)) { const q = Math.abs(f[k]), dead = k === 'ac' && out, n = $('.l-' + k, el); n.style.stroke = dead ? 'var(--steel)' : q > 100 ? '#e03a2f' : q > 80 ? '#ffb020' : '#35c46a'; n.style.strokeDasharray = dead ? '10 14' : ''; if (q > 100) bad = 1; $('.t-' + k, el).textContent = dead ? '✕' : Math.round(q); el.querySelectorAll(`.d-${k} circle`).forEach((o, i) => { let p = (t * q * 0.004 + i / 4) % 1; if (f[k] < 0) p = 1 - p; o.setAttribute('cx', a + (c - a) * p); o.setAttribute('cy', b + (e - b) * p); o.style.opacity = q < 1 ? 0 : 1; }); }
        const low = V < 95; if (bad || low) $('.m1', el).style.fill = 'var(--bad)'; text(el, { '.gna': `${A} MW`, '.gnb': `${s.b} MW`, '.vc': `${V.toFixed(1)}%`, '.m1': bad ? 'خط فوق طاقته (100)' : low ? 'جهد المدينة منخفض' : A < 0 ? 'المحطة أ تستقبل بدل أن ترسل' : 'كل شيء ضمن الحدود', '.m2': 'المحطة أ تسد الفرق دائمًا: نسميها عقدة الموازنة', '.m3': 'القدرة تتوزع على كل الطرق، وأكثرها في الأقصر. نموذج مبسط' });
      } else {
        const lost = s.p > 100; if (!lost) d += (Math.asin(s.p / 100) * 57.3 - d) * (1 - Math.exp(-dt * 3)) + 0.3 * Math.sin(t * 6); else { d = Math.min(d, 9999) + dt * 160; } const g = t * 60, r = v => `rotate(${v % 360} 220 134)`; $('.a2', el).setAttribute('transform', r(g)); $('.a1', el).setAttribute('transform', r(g - d)); const P = v => { const q = (v - 90) * Math.PI / 180; return [220 + 66 * Math.cos(q), 134 + 66 * Math.sin(q)]; }, [x1, y1] = P(g), [x2, y2] = P(g - d); $('.sp', el).setAttribute('d', `M${x1} ${y1}L${x2} ${y2}`); $('.sp', el).style.opacity = lost ? 0 : 1; const D = lost ? d % 180 : Math.max(0, d); $('.op', el).setAttribute('cx', 370 + D / 180 * 240); $('.op', el).setAttribute('cy', 226 - 150 * Math.sin(D * Math.PI / 180)); $('.pl', el).setAttribute('d', `M370 ${226 - 1.5 * s.p}H620`); if (lost) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.m1': lost ? 'انقطع النابض: خرج المولد عن الخطوة' : `المولد يسبق الشبكة ${Math.round(Math.max(0, d))}°`, '.m2': 'كأن بين المولد والشبكة نابضًا: زد القدرة فيتمدد', '.m3': 'أقصاه عند 90°، ولذلك يشغل بعيدًا عنها' });
      }
    },
  };
}
