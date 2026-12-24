// الوصلات: مقاومة صغيرة جدًا، لكن حرارتها تتبع مربع التيار.
import { $, choice } from '../ui.js';
import { board, flow, text } from './kit.js';

const J = { a: ['وصلة برافعة', 0.001, 'النابض يضغط على النحاس دائمًا.'], b: ['سلكان مبرومان بشريط', 0.02, 'لا شيء يضغط. الشريط يجف ويرتخي.'], c: ['برغي مرتخٍ', 0.155, 'تلامس ضيق وأكسدة، والقاطع لا يشعر.'] };
export default function () {
  const s = { j: 'a', i: '15' }; let t = 0, h = 0;
  const el = board('حرارة الوصلة تتبع مربع التيار', `<g data-part="wire"><path d="M600 130H372M268 130H40" stroke="#2f7de0" stroke-width="30"/><path d="M390 130H250" stroke="#c8773a" stroke-width="16"/><path class="dotflow" d="M600 130H40"/></g>
    <circle class="ht" cx="320" cy="130" r="92" fill="#ff5a1f"/>
    <g class="ja" data-part="lever"><rect x="262" y="88" width="116" height="84" rx="12" fill="#dfe6ee" fill-opacity=".85" stroke="var(--draw)" stroke-width="4"/><path d="M276 88l34-22h22l-14 22zM330 88l34-22h22l-14 22z" fill="#f57c14" stroke="var(--draw)" stroke-width="3"/><path d="M290 130H350" stroke="#c8773a" stroke-width="16"/></g>
    <g class="jb" data-part="twist"><path d="M262 130q14-26 28 0t28 0 28 0 28 0" fill="none" stroke="#c8773a" stroke-width="13"/><path d="M284 104h74v52h-74z" fill="#23272e" fill-opacity=".75"/></g>
    <g class="jc" data-part="screw"><rect x="278" y="100" width="84" height="66" rx="6" fill="#c9a64a" stroke="var(--draw)" stroke-width="4"/><path d="M302 60h36v18h-36zM313 78h14v26h-14z" fill="#8d949c" stroke="var(--draw)" stroke-width="3"/></g>
    <text class="mid nm" x="320" y="34" text-anchor="middle"></text>
    <g data-part="heat"><rect x="100" y="246" width="440" height="26" rx="13" fill="var(--grid)"/><rect class="bb" x="100" y="246" height="26" rx="13" fill="#f57c14"/></g>
    <text class="big m1" x="320" y="322" text-anchor="middle"></text><text class="mid m2" x="320" y="364" text-anchor="middle"></text><text class="mid m3" x="320" y="402" text-anchor="middle"></text>`);
  const cj = choice('الوصلة', [['a', 'رافعة'], ['b', 'برم وشريط'], ['c', 'برغي مرتخٍ']], s.j, v => { s.j = v; }), ci = choice('التيار', [['2', '2A'], ['8', '8A'], ['15', '15A']], s.i, v => { s.i = v; });
  return {
    el, controls: [cj, ci], set(o) { Object.assign(s, o); s.i = String(s.i); cj.set(s.j); ci.set(s.i); },
    frame(dt) {
      t += dt; const [n, r, why] = J[s.j], p = s.i * s.i * r; h += (p - h) * Math.min(1, dt * 3 || 1); flow(el, t * 12 * Math.sqrt(s.i));
      for (const k of 'abc') $('.j' + k, el).style.display = k === s.j ? '' : 'none';
      $('.ht', el).style.opacity = Math.min(0.85, h / 30); $('.bb', el).setAttribute('width', (440 * Math.min(1, h / 35)).toFixed(1));
      text(el, { '.nm': n, '.m1': `حرارة الوصلة ${p < 1 ? p.toFixed(2) : p.toFixed(p < 10 ? 1 : 0)} W`, '.m2': p > 10 ? 'تكفي لحرق العزل، والقاطع لا يفصل' : p > 1 ? 'دافئة، وستزيد مع السنين' : 'لا تُحس باليد', '.m3': why });
    },
  };
}
