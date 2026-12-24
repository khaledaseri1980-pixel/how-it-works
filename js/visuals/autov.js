// المحول الذاتي: ملف واحد له فرع. جزء من القدرة يمر مباشرة، والقلب يحمل الباقي فقط.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { a: [132, 110], b: [220, 132], c: [132, 13.8] };
export default function () {
  const s = { m: 'a' }; let t = 0, y = 80;
  const coil = Array.from({ length: 11 }, (_, i) => `M320 ${52 + i * 18}q34 0 34 9t-34 9`).join('');
  const el = board('محول ذاتي بملف واحد', `<rect x="280" y="40" width="26" height="222" rx="4" fill="#8d949c" stroke="var(--draw)" stroke-width="4"/>
    <g data-part="ser"><path class="cs" d="${coil}" fill="none" stroke="#e4572e" stroke-width="8"/></g><g data-part="com"><path class="cc" d="${coil}" fill="none" stroke="#2f7de0" stroke-width="8"/></g><clipPath id="autoT"><rect class="kt" x="300" y="40" width="70"/></clipPath><clipPath id="autoB"><rect class="kb" x="300" width="70"/></clipPath>
    <path d="M320 52V44H600M320 250V258H40M320 258H600" fill="none" stroke="var(--draw)" stroke-width="5"/><path class="i1" d="M600 44H320" fill="none" stroke="#f57c14" stroke-width="6" stroke-dasharray="4 15" stroke-linecap="round"/>
    <g class="tap" data-part="tap"><path d="M320 0H250M250 0H60" stroke="var(--draw)" stroke-width="5"/><path class="i2" d="M320 0H60" stroke="#f57c14" stroke-width="6" stroke-dasharray="4 11" stroke-linecap="round"/><circle cx="320" r="8" fill="#f3c14b" stroke="var(--draw)" stroke-width="3"/></g>
    <g class="ld"><rect x="44" width="34" rx="5" fill="#dfe6ee" stroke="var(--draw)" stroke-width="4"/></g><path class="brk" d="M322 238l22 22m0-22l-22 22" stroke="#d9483b" stroke-width="7"/>
    <text class="big v1" x="500" y="158" text-anchor="middle"></text><text class="big v2" x="162" y="218" text-anchor="middle"></text>
    <g data-part="share"><rect x="60" y="284" width="520" height="24" rx="12" fill="#2f9b57"/><rect class="sh" y="284" height="24" rx="12" fill="#e4572e"/></g>
    <text class="big m1" x="320" y="348" text-anchor="middle"></text><text class="mid m2" x="320" y="390" text-anchor="middle"></text>`);
  $('.cs', el).setAttribute('clip-path', 'url(#autoT)'); $('.cc', el).setAttribute('clip-path', 'url(#autoB)');
  const c = choice('المحول', [['a', '132 ← 110'], ['b', '220 ← 132'], ['c', '132 ← 13.8'], ['x', 'انقطع الملف']], s.m, v => { s.m = v; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const x = s.m === 'x', [a, b] = M[x ? 'c' : s.m], q = 1 - b / a, Y = 52 + 198 * q; y += (Y - y) * Math.min(1, dt * 5);
      $('.kt', el).setAttribute('height', (y - 40).toFixed(1)); $('.kb', el).setAttribute('y', y.toFixed(1)); $('.kb', el).setAttribute('height', (262 - y).toFixed(1)); $('.tap', el).setAttribute('transform', `translate(0 ${y.toFixed(1)})`);
      const r = $('.ld rect', el); r.setAttribute('y', Math.min(y, 232).toFixed(1)); r.setAttribute('height', Math.max(20, 258 - y).toFixed(1)); r.style.fill = x ? '#ff5a1f' : ''; $('.v2', el).setAttribute('y', (y - 16).toFixed(1));
      $('.i1', el).style.strokeDashoffset = (-t * 40).toFixed(1); $('.i2', el).style.strokeDashoffset = (-t * 40 * Math.min(3, a / b)).toFixed(1); $('.brk', el).style.opacity = x ? 1 : 0; $('.sh', el).setAttribute('x', (580 - 520 * q).toFixed(1)); $('.sh', el).setAttribute('width', (520 * q).toFixed(1));
      text(el, { '.v1': `${a} kV`, '.v2': x ? '132 kV!' : `${b} kV`, '.m1': x ? 'الجهد العالي وصل إلى المخرج' : `يمر من القلب ${Math.round(q * 100)}% فقط`, '.m2': x ? 'لا عزل بين الجهتين، فالحماية تفصل فورًا' : q < 0.3 ? 'الجهدان متقاربان: محول صغير لقدرة كبيرة' : q < 0.6 ? 'الأحمر من القلب، والأخضر يمر في السلك' : 'الجهدان بعيدان: ضاعت الفائدة تقريبًا' });
    },
  };
}
