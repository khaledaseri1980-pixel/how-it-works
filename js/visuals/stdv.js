// المعايير: رمز الحماية IP برقميه، ثم رحلة المعيار من الخبراء إلى المنتج.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const SOLID = [[0, 'لا حماية من الأجسام'], [1, 'يمنع ظهر اليد وكرة 50 mm'], [2, 'يمنع الإصبع'], [3, 'يمنع أداة بسماكة 2.5 mm'], [4, 'يمنع سلكًا بسماكة 1 mm'], [5, 'يدخل غبار قليل لا يضر'], [6, 'لا يدخله الغبار']];
const WATER = { 0: 'لا حماية من الماء', 1: 'قطرات تسقط عموديًا', 3: 'رذاذ مائل كالمطر', 4: 'رش من كل الجهات', 5: 'تيار ماء من خرطوم', 7: 'غمر مؤقت حتى متر', 8: 'غمر مستمر بشروط الصانع' };
const R = [0, 34, 17, 7, 4, 2.6, 2.6];
const ROAD = [['خبراء', 'يكتب خبراء من بلدان كثيرة نصًا يتفقون عليه'], ['معيار', 'يصدر برقم وسنة، مثل IEC 60529'], ['لائحة', 'تتبناه الدولة في لوائحها فيصير ملزمًا'], ['مختبر', 'يفحص المنتج عليه بشروط مكتوبة'], ['علامة', 'يوضع الرمز على المنتج فتقرؤه أنت']];

export default function () {
  const s = { m: 'ip', a: '4', b: '4', k: '1' }; let t = 0;
  const el = board('رمز الحماية IP ورحلة المعيار', `
    <g class="v-ip"><g data-part="box"><rect x="250" y="70" width="140" height="130" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="6"/><rect class="in" x="278" y="98" width="84" height="74" rx="6" stroke="var(--draw)" stroke-width="3"/><path d="M322 108L308 138H320L314 162L334 130H322L328 108z" fill="#ffd24a"/><path class="gap" d="M250 118V152" stroke="var(--sheet)" stroke-width="9"/></g>
    <g data-part="solid"><circle class="so" cy="135" fill="#c98a4a" stroke="var(--draw)" stroke-width="2"/><g class="du"></g></g><g data-part="water" class="wa"></g>
    <text class="big ip" x="320" y="42" text-anchor="middle" direction="ltr"></text></g>
    <g class="v-road" data-part="road">${ROAD.map((r, i) => `<g class="st"><circle cx="${570 - i * 125}" cy="130" r="40" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${570 - i * 125}" y="137" text-anchor="middle">${r[0]}</text>${i < 4 ? `<path d="M${526 - i * 125} 130H${492 - i * 125}M${500 - i * 125} 122L${491 - i * 125} 130L${500 - i * 125} 138" stroke="var(--draw)" stroke-width="4" fill="none"/>` : ''}</g>`).join('')}</g>
    <text class="big m1" x="320" y="310" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['ip', 'رمز IP'], ['road', 'رحلة المعيار']], s.m, v => { s.m = v; }), ca = choice('الرقم الأول: الأجسام', SOLID.map(x => [String(x[0]), String(x[0])]), s.a, v => { s.a = v; go('ip'); }), cb = choice('الرقم الثاني: الماء', Object.keys(WATER).map(x => [x, x]), s.b, v => { s.b = v; go('ip'); }), ck = choice('المحطة', ROAD.map((r, i) => [String(i + 1), r[0]]), s.k, v => { s.k = v; go('road'); });
  return {
    el, controls: [cm, ca, cb, ck],
    set(o) { Object.assign(s, o); cm.set(s.m); ca.set(s.a); cb.set(s.b); ck.set(s.k); },
    frame(dt) {
      t += dt; for (const k of ['ip', 'road']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'ip') {
        const a = +s.a, b = +s.b, q = (t * 0.45) % 1, stop = a ? 238 - R[a] : 300, x = Math.min(stop, 60 + q * 320), c = $('.so', el); c.setAttribute('cx', x); c.setAttribute('r', a ? R[a] : 30); c.style.display = a < 5 ? '' : 'none';
        $('.gap', el).style.strokeWidth = a < 5 ? 9 : 0; $('.in', el).style.fill = b === 0 ? 'color-mix(in srgb,#4a90e2 45%,var(--sheet))' : 'var(--sheet)';
        $('.du', el).innerHTML = a > 4 ? [...Array(12)].map((_, i) => { const p = (t * 0.3 + i / 12) % 1; return `<circle cx="${Math.min(a === 5 && i === 3 ? 290 : 240, 60 + p * 260)}" cy="${90 + (i * 37) % 96}" r="3" fill="#b08a56"/>`; }).join('') : '';
        const n = b >= 7 ? 0 : b === 0 ? 5 : b === 1 ? 6 : 14, dx = b === 1 || b === 0 ? 0 : b === 3 ? -60 : b === 4 ? -130 : -200;
        $('.wa', el).innerHTML = b >= 7 ? `<rect x="180" y="${b === 8 ? 50 : 62}" width="280" height="176" fill="#4a90e2" opacity=".32"/>` : [...Array(n)].map((_, i) => { const p = (t * (b === 5 ? 1.7 : 0.9) + i / n) % 1, hx = b === 5 ? 395 : 262 + (i * 29) % 118, hy = b === 5 ? 135 + (i % 5 - 2) * 9 : 66, sx = hx - dx, sy = b === 5 ? 135 : 4; return `<circle cx="${sx + (hx - sx) * p}" cy="${sy + (hy - sy) * p}" r="4" fill="#4a90e2"/>`; }).join('');
        text(el, { '.ip': 'IP' + a + b, '.m1': a >= 5 && b >= 5 ? 'يصلح في الخارج' : b >= 4 ? 'يصلح قرب رش الماء' : b === 0 ? 'لمكان جاف داخل البيت' : 'لمكان محمي', '.m2': `الأول ${a}: ${SOLID[a][1]}`, '.m3': `الثاني ${b}: ${WATER[b]}` });
      } else {
        const k = +s.k - 1; el.querySelectorAll('.st circle').forEach((n, i) => { n.style.fill = i === k ? '#ffd24a' : i < k ? 'color-mix(in srgb,#35c46a 35%,var(--sheet))' : 'var(--sheet)'; }); el.querySelectorAll('.st text').forEach((n, i) => { n.style.fill = i === k ? '#0b1524' : ''; });
        text(el, { '.m1': ROAD[k][0], '.m2': ROAD[k][1], '.m3': k === 2 ? 'قبل هذه المحطة يكون اتباعه اختياريًا' : 'المعيار حد أدنى متفق عليه، لا أفضل ما يمكن' });
      }
    },
  };
}
