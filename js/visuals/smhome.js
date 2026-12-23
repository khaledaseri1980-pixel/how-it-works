// البيت الذكي: القواعد، والشبكة المتعاونة، والعمل دون إنترنت.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'rule', h: 21, w: '1', x: '0', n: '1' }; let t = 0;
  const N = [[80, 140], [210, 70], [220, 210], [350, 140], [480, 70], [560, 200]], E = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 5], [2, 5]];
  const bx = (k, x, a) => `<g data-part="${k}"><rect class="k-${k}" x="${x}" y="90" width="150" height="100" rx="12" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${x + 75}" y="146" text-anchor="middle">${a}</text></g>`;
  const el = board('كيف يقرر البيت الذكي', `
    <g class="v-rule">${bx('sensor', 20, 'حساس حركة')}${bx('hub', 245, 'المركز')}${bx('act', 470, 'المصباح')}<path d="M170 140H245M395 140H470" stroke="var(--draw)" stroke-width="4"/><circle class="msg" r="9" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"/><text class="mid hr" x="320" y="60" text-anchor="middle"></text></g>
    <g class="v-mesh"><g class="ln" data-part="mesh">${E.map(([a, b]) => `<path d="M${N[a]}L${N[b]}" stroke="var(--steel)" stroke-width="4"/>`).join('')}</g>${N.map((p, i) => `<g ${i === 0 ? 'data-part="hub"' : i === 5 ? 'data-part="act"' : ''}><circle class="nd" cx="${p[0]}" cy="${p[1]}" r="24" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${p[0]}" y="${p[1] + 46}" text-anchor="middle">${['المركز', 'مقبس', 'مقبس', 'مصباح', 'حساس', 'قفل'][i]}</text></g>`).join('')}<circle class="mm" r="10" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"/></g>
    <g class="v-net"><g data-part="cloud"><path class="cl" d="M270 80Q250 40 300 40Q320 10 360 34Q410 24 400 62Q420 90 380 90H290Q268 92 270 80z" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="336" y="72" text-anchor="middle">سحابة</text></g><path class="up" d="M320 96V160" stroke="var(--draw)" stroke-width="5"/><path class="xx" d="M304 112L336 144M336 112L304 144" stroke="#e03a2f" stroke-width="8"/><g data-part="hub"><rect x="255" y="164" width="130" height="66" rx="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="320" y="204" text-anchor="middle">البيت</text></g><g class="l1"><circle cx="130" cy="196" r="32" stroke="var(--draw)" stroke-width="4"/><path d="M162 196H255" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="130" y="256" text-anchor="middle">مصباح بمركز محلي</text></g><g class="l2"><circle cx="510" cy="196" r="32" stroke="var(--draw)" stroke-width="4"/><path d="M478 196H385" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="510" y="256" text-anchor="middle">مصباح يعتمد السحابة</text></g></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['rule', 'قاعدة'], ['mesh', 'شبكة متعاونة'], ['net', 'بلا إنترنت']], s.m, v => { s.m = v; }), ch = slider('الساعة', '', 0, 23, 1, s.h, v => { s.h = +v; go('rule'); }), cw = choice('حركة في الممر', [['1', 'نعم'], ['0', 'لا']], s.w, v => { s.w = v; go('rule'); }), cx = choice('المصباح الأوسط', [['0', 'يعمل'], ['1', 'تعطل']], s.x, v => { s.x = v; go('mesh'); }), cn = choice('الإنترنت', [['1', 'متصل'], ['0', 'مقطوع']], s.n, v => { s.n = v; go('net'); });
  return {
    el, controls: [cm, ch, cw, cx, cn],
    set(o) { Object.assign(s, o); cm.set(s.m); ch.set(s.h); cw.set(s.w); cx.set(s.x); cn.set(s.n); },
    frame(dt) {
      t += dt; for (const k of ['rule', 'mesh', 'net']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; const F = (q, c) => { const n = $(q, el), x = n.nextElementSibling; n.style.fill = c; if (x && x.tagName === 'text') x.style.fill = c[0] === '#' ? '#0e1a2e' : ''; };
      if (s.m === 'rule') {
        const w = s.w === '1', n = s.h >= 18 || s.h < 6, q = (t * 0.45) % 1; F('.k-sensor', w ? '#8fe0ae' : 'var(--sheet)'); F('.k-hub', 'var(--sheet)'); F('.k-act', w && n ? '#ffd24a' : 'var(--sheet)'); const g = $('.msg', el), v = w && (q < 0.4 || (n && q > 0.6)); g.style.display = v ? '' : 'none'; g.setAttribute('cx', q < 0.4 ? 170 + q / 0.4 * 75 : 395 + (q - 0.6) / 0.4 * 75); g.setAttribute('cy', 140);
        text(el, { '.hr': `الساعة \u2066${s.h}:00\u2069`, '.m1': w && n ? 'يضيء المصباح' : 'لا يحدث شيء', '.m2': 'القاعدة: إن وجدت حركة وكان الوقت ليلًا فأضئ', '.m3': !w ? 'لا حركة' : n ? 'تحقق الشرطان' : 'توجد حركة، لكن الوقت نهار' });
      } else if (s.m === 'mesh') {
        const b = s.x === '1', R = b ? [0, 2, 5] : [0, 1, 3, 5], q = (t * 0.35) % 1 * (R.length - 1), i = Math.floor(q), k = q - i, a = N[R[i]], c = N[R[Math.min(i + 1, R.length - 1)]]; $('.mm', el).setAttribute('cx', a[0] + (c[0] - a[0]) * k); $('.mm', el).setAttribute('cy', a[1] + (c[1] - a[1]) * k); el.querySelectorAll('.nd').forEach((n, j) => { n.style.fill = b && j === 3 ? '#3a414b' : R.includes(j) ? '#8fe0ae' : 'var(--sheet)'; }); el.querySelectorAll('.ln path').forEach((n, j) => { const [u, v] = E[j], on = R.some((r, z) => z && ((R[z - 1] === u && r === v) || (R[z - 1] === v && r === u))); n.style.stroke = on ? 'var(--or)' : 'var(--steel)'; n.style.opacity = b && (u === 3 || v === 3) ? 0.2 : 1; });
        text(el, { '.m1': b ? 'وجدت الرسالة طريقًا آخر' : 'الرسالة تقفز من جهاز إلى جهاز', '.m2': 'كل جهاز موصول بالكهرباء يعيد إرسال رسائل غيره', '.m3': 'أجهزة البطارية لا تعيد الإرسال لتوفر طاقتها' });
      } else {
        const n = s.n === '1', on = Math.sin(t * 1.6) > -0.3; F('.cl', n ? '#cfe6ff' : '#9aa5b3'); $('.up', el).style.opacity = n ? 1 : 0.25; $('.xx', el).style.display = n ? 'none' : ''; F('.l1 circle', on ? '#ffd24a' : 'var(--sheet)'); F('.l2 circle', n && on ? '#ffd24a' : '#3a414b');
        text(el, { '.m1': n ? 'الاثنان يطيعان' : 'الأيمن صار مصباحًا عاديًا', '.m2': 'المحلي يقرر داخل البيت، والآخر يسأل خادمًا بعيدًا', '.m3': 'اسأل قبل الشراء: هل يعمل دون إنترنت؟' });
      }
    },
  };
}
