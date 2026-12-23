// محولات القدرة بالتقطيع: خافض ورافع، ثم ذراع نصف قنطرة وزمن ميت.
import { $, choice, slider } from '../ui.js';
import { board, flow, put, text } from './kit.js';

export default function () {
  const s = { m: 'buck', d: 50, k: 2 }; let t = 0;
  const sq = (x, y, w, h, f) => { let d = '', p = null; for (let i = 0; i <= 200; i++) { const q = f(i / 200) ? 1 : 0, X = x + i / 200 * w; if (p !== null && q !== p) d += `L${X} ${y - p * h}`; d += `${d ? 'L' : 'M'}${X} ${y - q * h}`; p = q; } return d; };
  const el = board('محول تيار مستمر بالتقطيع وذراع نصف قنطرة', `
    <g class="v-dc"><g data-part="src"><path d="M50 70V104M34 104H66M42 118H58M50 118V200" stroke="var(--draw)" stroke-width="5"/><text class="mid vi" x="74" y="116"></text></g><path class="wire b1"/><g class="a1"><path class="wire dotflow ci"/></g><path class="wire b2"/><g class="a2"><path class="wire dotflow ci"/></g><path class="wire b3"/><g class="a3"><path class="wire dotflow ci"/></g><path class="wire" d="M50 200H590"/><g data-part="sw" class="swg"><path class="sk" stroke="var(--or)" stroke-width="7"/></g><g data-part="dio"><path class="dd" fill="var(--draw)" stroke="var(--draw)" stroke-width="4"/></g><g data-part="ind"><path class="ll" stroke="var(--blue)" stroke-width="6" fill="none"/></g><g data-part="cap"><path d="M470 70V122M448 122H492M448 136H492M470 136V200" stroke="var(--draw)" stroke-width="5"/></g><g data-part="out"><path d="M470 70H560V100M560 170V200" stroke="var(--draw)" stroke-width="5"/><rect x="544" y="100" width="32" height="70" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><text class="mid vo" x="586" y="60" text-anchor="end"></text></g><path class="pw" stroke="var(--or)" stroke-width="4"/></g>
    <g class="v-leg"><path d="M60 30H250M60 230H250M150 30V54M150 206V230M150 104V156M150 130H250" stroke="var(--draw)" stroke-width="5"/><g data-part="hi"><rect class="q1" x="126" y="54" width="48" height="50" rx="6" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="112" y="86" text-anchor="end">Q1</text></g><g data-part="lo"><rect class="q2" x="126" y="156" width="48" height="50" rx="6" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="112" y="188" text-anchor="end">Q2</text></g><path class="sh" stroke="var(--bad)" stroke-width="12" opacity="0" d="M150 34V226"/><g data-part="dead"><path class="g1" stroke="var(--or)" stroke-width="5"/><path class="g2" stroke="var(--blue)" stroke-width="5"/><path class="cur" stroke="var(--draw)" stroke-width="2" stroke-dasharray="5 5"/><text class="mid" x="300" y="62">Q1</text><text class="mid" x="300" y="152">Q2</text></g></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { if (m) { s.m = m; cm.set(m); } };
  const cm = choice('الدائرة', [['buck', 'خافض'], ['boost', 'رافع'], ['leg', 'نصف قنطرة']], s.m, v => { s.m = v; }), cd = slider('زمن الوصل من الدورة', '%', 10, 90, 5, s.d, v => { s.d = +v; go(s.m === 'leg' && 'buck'); }), ck = choice('الزمن الميت', [[0, 'لا يوجد'], [2, 'موجود']], s.k, v => { s.k = +v; go('leg'); });
  return {
    el, controls: [cm, cd, ck],
    set(o) { Object.assign(s, o); cm.set(s.m); cd.set(s.d); ck.set(s.k); },
    frame(dt) {
      t += dt; const w = (n, o) => { put(el, '.b' + n, o); put(el, `.a${n} path`, o); }, leg = s.m === 'leg', D = s.d / 100, c = t * 0.45 % 1; let bad = false; $('.v-dc', el).style.display = leg ? 'none' : ''; $('.v-leg', el).style.display = leg ? '' : 'none';
      if (!leg) {
        const bk = s.m === 'buck', on = c < D, coil = x => `M${x} 70q14 -34 28 0q14 -34 28 0q14 -34 28 0`; put(el, '.ll', { d: coil(bk ? 330 : 130) });
        put(el, '.sk', { d: bk ? `M150 70L${on ? '220 70' : '212 40'}` : `M270 100L${on ? '270 170' : '300 164'}` }); put(el, '.dd', { d: bk ? 'M260 150L240 150L250 128z M238 128H262 M250 70V128M250 150V200' : 'M350 56L350 84L374 70z M374 56V84' });
        w(1, { d: bk ? 'M50 70H150M220 70H330' : 'M50 70H130M214 70H350' }); w(2, { d: bk ? 'M414 70H470' : 'M270 70V100M270 170V200' }); w(3, { d: bk ? 'M250 200V150' : 'M374 70H470' });
        flow($('.a1', el), t * 60, bk ? on : true); flow($('.a2', el), t * 60, bk ? true : on); flow($('.a3', el), t * 60, !on); put(el, '.pw', { d: sq(180, 262, 280, 30, x => (x * 4 + c) % 1 < D) });
        const vi = 24, vo = bk ? vi * D : vi / (1 - D); text(el, { '.vi': `${vi} V`, '.vo': `${vo.toFixed(vo < 100 ? 1 : 0)} V`, '.m1': `${vi} V صار ${vo.toFixed(1)} V`, '.m2': on ? 'المفتاح موصول: الملف يشحن' : 'المفتاح مفصول: الملف يدفع ما خزنه', '.m3': bk ? 'الخرج = الدخل × نسبة الوصل' : 'الخرج = الدخل ÷ (1 − نسبة الوصل)' });
      } else {
        const g = s.k * 0.035, a = c > g && c < 0.5 - (s.k ? 0 : -0.03), b = c > 0.5 + g || (!s.k && c < 0.03); bad = a && b || (!s.k && (c < 0.03 || c > 0.5 && c < 0.53)); $('.q1', el).style.fill = a || bad ? 'var(--or)' : 'var(--sheet)'; $('.q2', el).style.fill = b || bad ? 'var(--blue)' : 'var(--sheet)'; put(el, '.sh', { opacity: bad ? 0.75 : 0 });
        put(el, '.g1', { d: sq(340, 90, 260, 54, x => { x = x * 2 % 1; return x > g && x < 0.5 + (s.k ? 0 : 0.03); }) }); put(el, '.g2', { d: sq(340, 180, 260, 54, x => { x = x * 2 % 1; return x > 0.5 + g || (!s.k && x < 0.03); }) }); put(el, '.cur', { d: `M${340 + c * 130} 24V200` });
        const no = !s.k; $('.m1', el).style.fill = no ? 'var(--bad)' : ''; text(el, { '.m1': no ? 'يوصلان معًا لحظة: قصر يحرقهما' : 'واحد فقط يوصل، وبينهما سكون', '.m2': no ? 'أحدهما لم يفصل بعد حين وصل الآخر' : 'الزمن الميت ينتظر حتى يفصل الأول تمامًا', '.m3': 'هذه الذراع أساس مغيّر السرعة والعاكس والشاحن' });
      }
      if (!leg) $('.m1', el).style.fill = '';
    },
  };
}
