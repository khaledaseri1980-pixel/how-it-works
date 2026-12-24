// الطباخ الحثي يسخن القدر نفسه، والميكروويف يسخن ماء الطعام.
import { $, choice } from '../ui.js';
import { board, text, TAU } from './kit.js';

const M = { fe: ['القدر نفسه يسخن', 'تيارات تدور في قاع القدر فيسخن'], al: ['لا يسخن', 'المغناطيس لا يلصق به، فيطفئ الطباخ نفسه'], shut: ['الماء في الطعام يسخن', 'الموجة ترتد عن المعدن ويمتصها الطعام'], open: ['توقف فورًا', 'مفتاحان على الأقل عند الباب يقطعان التوليد'] };
export default function () {
  const s = { m: 'fe' }; let t = 0;
  const el = board('طريقتان للطبخ بلا نار', `<g class="hob"><g data-part="pan"><path class="pn" d="M210 90H430V204q0 14-14 14H224q-14 0-14-14z" fill="#b9c2cc" stroke="var(--draw)" stroke-width="4"/><path class="hot" d="M214 200H426v6q0 10-10 10H224q-10 0-10-10z" fill="#ff5a1f"/><path d="M430 118h64" stroke="var(--draw)" stroke-width="10" stroke-linecap="round"/><path class="ed" d="M250 194q70-24 140 0-70 24-140 0z" fill="none" stroke="#ffd24a" stroke-width="4" stroke-dasharray="14 10"/></g>
    <g data-part="glass"><rect x="110" y="222" width="420" height="12" rx="3" fill="#23272e"/></g>
    <g class="fld" fill="none" stroke="#2f7de0" stroke-width="4">${[0, 1, 2].map(i => `<path class="f${i}" d="M${300 - i * 34} 262V${206 - i * 4}Q320 ${170 - i * 14} ${340 + i * 34} ${206 - i * 4}V262"/>`).join('')}</g>
    <g data-part="coil">${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${218 + i * 24 + (i > 2 ? 84 : 0)}" cy="266" r="11" fill="#c8773a" stroke="var(--draw)" stroke-width="3"/>`).join('')}</g></g>
    <g class="mw"><rect x="110" y="56" width="420" height="230" rx="14" fill="#dfe6ee" stroke="var(--draw)" stroke-width="4"/><rect x="230" y="80" width="280" height="182" rx="6" fill="#0e1a2e"/>
    <g data-part="mag"><rect x="128" y="96" width="78" height="70" rx="8" fill="#c0392b" stroke="var(--draw)" stroke-width="3"/><path d="M206 130h30" stroke="var(--draw)" stroke-width="12"/></g>
    <path class="wv" fill="none" stroke="#ffd24a" stroke-width="4"/><g data-part="food"><path d="M320 238h110l-14 18h-82z" fill="#fff"/><ellipse class="fd" cx="375" cy="230" rx="44" ry="20" fill="#d99a4a"/></g>
    <g data-part="door"><path class="dr" d="M230 80H510V262H230z" fill="#9fb4cc" fill-opacity=".18" stroke="#8fd0ff" stroke-width="5"/><path class="dop" d="M510 80L596 112V292L510 262z" fill="#9fb4cc" fill-opacity=".5" stroke="var(--draw)" stroke-width="4"/></g></g>
    <text class="big m1" x="320" y="342" text-anchor="middle"></text><text class="mid m2" x="320" y="386" text-anchor="middle"></text>`);
  const c = choice('جرّب', [['fe', 'حثي وقدر حديد'], ['al', 'حثي وقدر ألمنيوم'], ['shut', 'ميكروويف مغلق'], ['open', 'فتحت بابه']], s.m, v => { s.m = v; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const hob = s.m === 'fe' || s.m === 'al', on = s.m === 'fe' || s.m === 'shut', q = (sel, v) => { $(sel, el).style.display = v ? '' : 'none'; };
      q('.hob', hob); q('.mw', !hob); q('.ed', on); q('.fld', on); q('.hot', on); q('.wv', on); q('.dr', on); q('.dop', !on);
      $('.pn', el).style.fill = s.m === 'al' ? '#e6ebf0' : '#8d949c'; $('.ed', el).setAttribute('stroke-dashoffset', (-t * 60).toFixed(1)); $('.hot', el).style.opacity = 0.65 + 0.3 * Math.sin(t * 5);
      for (let i = 0; i < 3; i++) $('.f' + i, el).style.opacity = (0.55 + 0.45 * Math.sin(t * 9 - i)).toFixed(2);
      $('.wv', el).setAttribute('d', Array.from({ length: 61 }, (_, i) => `${i ? 'L' : 'M'}${240 + i * 4.3} ${(150 + 34 * Math.sin(i / 60 * TAU * 2.2) * Math.cos(t * 7)).toFixed(1)}`).join(''));
      $('.fd', el).style.fill = on ? '#e8743a' : '#d99a4a'; text(el, { '.m1': M[s.m][0], '.m2': M[s.m][1] });
    },
  };
}
