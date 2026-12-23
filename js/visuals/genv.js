// ثلاث محطات بلا وقود محترق: ريح وماء ونواة. كلها تدير مولدًا، وتختلف في ما يدير العمود.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

export default function () {
  const s = { m: 'wind', x: 50 }; let t = 0, a = 0, w = 0;
  const bl = [0, 120, 240].map(r => `<path transform="rotate(${r})" d="M-5 0Q-11 -46 0 -112Q9 -46 5 0z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/>`).join('');
  const el = board('محطة رياح أو ماء أو نووية', `
    <g class="v-wind" data-part="wind"><path class="wd" stroke="var(--blue)" stroke-width="3" stroke-dasharray="26 34"/><path d="M203 142L196 284H224L217 142z" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><g class="rot">${bl}</g><circle cx="210" cy="140" r="12" fill="var(--draw)"/></g>
    <g class="v-hydro" data-part="hydro"><path class="lake" fill="var(--blue)" opacity=".5"/><path d="M150 40H184L226 284H150z" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><path d="M150 206H262" stroke="var(--draw)" stroke-width="30"/><path d="M150 206H262" stroke="var(--sheet)" stroke-width="22"/><path class="fl1" d="M140 206H290" stroke="var(--blue)" stroke-width="12" stroke-dasharray="12 10"/><g class="tr"><circle r="36" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/>${[0, 60, 120].map(r => `<path transform="rotate(${r})" d="M-32 0H32" stroke="var(--draw)" stroke-width="7"/>`).join('')}</g><path d="M296 260H386" stroke="var(--blue)" stroke-width="20" opacity=".5"/></g>
    <g class="v-nuc" data-part="nuc"><path d="M30 284V110Q30 40 110 40T190 110V284z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect x="56" y="150" width="66" height="112" rx="12" fill="color-mix(in srgb,var(--blue) 30%,var(--sheet))" stroke="var(--draw)" stroke-width="3"/><g class="fuel">${[68, 84, 100].map(x => `<rect x="${x}" y="190" width="9" height="62"/>`).join('')}</g><g class="rods">${[78, 94].map(x => `<rect x="${x}" y="0" width="5" height="70" fill="var(--draw)"/>`).join('')}</g><path class="l1" d="M122 176H164V246H122" stroke="var(--bad)" stroke-width="7" stroke-dasharray="12 8"/><rect x="152" y="160" width="26" height="100" rx="8" fill="none" stroke="var(--draw)" stroke-width="3"/><path class="l2" d="M178 172H262" stroke="var(--soft)" stroke-width="7" stroke-dasharray="12 8"/><path class="l3" d="M290 220V262H178" stroke="var(--blue)" stroke-width="7" stroke-dasharray="12 8"/><path d="M262 150L322 126V218L262 194z" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><g class="tb" stroke="var(--draw)" stroke-width="3"></g></g>
    <g data-part="gen"><path class="shaft" d="M322 172H396" stroke="var(--draw)" stroke-width="9"/><circle cx="436" cy="172" r="42" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><text class="big" x="436" y="182" text-anchor="middle">G</text><path class="wire" d="M478 172H540"/><path class="wire dotflow pw" d="M478 172H540"/></g>
    <g data-part="home"><path d="M540 190V150L580 118L620 150V190z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect class="win" x="568" y="150" width="24" height="24"/></g>
    <path d="M20 286H620" stroke="var(--draw)" stroke-width="4"/>
    <text class="big m1" x="320" y="330" text-anchor="middle"></text><text class="mid m2" x="320" y="366" text-anchor="middle"></text><text class="mid m3" x="320" y="402" text-anchor="middle"></text>`);
  const cm = choice('المحطة', [['wind', 'رياح'], ['hydro', 'سد'], ['nuc', 'نووية']], s.m, v => { s.m = v; w = 0; }), cx = slider('القوة', '%', 0, 100, 5, s.x, v => { s.x = +v; });
  return {
    el, controls: [cm, cx],
    set(o) { Object.assign(s, o); cm.set(s.m); cx.set(s.x); },
    frame(dt) {
      t += dt; const k = s.x / 100, m = s.m; let P, a1, a2;
      if (m === 'wind') { const v = k * 28; P = v < 3 || v > 25 ? 0 : Math.min(3, 0.5 * 1.225 * Math.PI * 45 * 45 * 0.4 * v ** 3 / 1e6); a1 = `سرعة الريح ${v.toFixed(0)} م/ث`; a2 = v < 3 ? 'ريح ضعيفة: لا تدور' : v > 25 ? 'عاصفة: تتوقف لتحمي نفسها' : P >= 3 ? 'بلغت حدها، فتميل الشفرات' : 'ضعف السرعة يعطي ثمانية أضعاف'; put(el, '.wd', { d: 'M20 60H620M20 96H620M20 236H620', 'stroke-dashoffset': (-t * v * 14 % 60).toFixed(1) }); }
      else if (m === 'hydro') { const Q = k * 100; P = 1000 * 9.81 * Q * 80 * 0.9 / 1e6; a1 = `الماء ${Q.toFixed(0)} م³/ث من ارتفاع 80 مترًا`; a2 = k ? 'افتح البوابة أكثر تأخذ أكثر، خلال دقائق' : 'البوابة مغلقة، والماء طاقة مخزونة'; put(el, '.lake', { d: 'M20 64H154V284H20z' }); put(el, '.fl1', { 'stroke-dashoffset': (-t * Q * 1.6 % 22).toFixed(1) }); }
      else { P = k * 1000; a1 = `قضبان التحكم خارجة ${s.x}%`; a2 = k ? 'حرارة ← بخار ← توربين ← مولد' : 'القضبان داخلة: توقف الانشطار'; put(el, '.rods', { transform: `translate(0 ${(184 - k * 62).toFixed(1)})` }); for (const [c, d] of [['.l1', 0], ['.l2', 0], ['.l3', 0]]) put(el, c, { 'stroke-dashoffset': (-t * k * 60 % 20).toFixed(1) }); el.querySelectorAll('.fuel rect').forEach(r => { r.style.fill = `color-mix(in srgb,var(--or) ${(k * 100).toFixed(0)}%,var(--steel))`; }); }
      const f = m === 'wind' ? P / 3 : m === 'hydro' ? k : k; w += (f - w) * Math.min(1, dt * 1.5); a += dt * w * 260;
      for (const q of ['wind', 'hydro', 'nuc']) $('.v-' + q, el).style.display = q === m ? '' : 'none';
      put(el, '.rot', { transform: `translate(210 140) rotate(${a % 360})` }); put(el, '.tr', { transform: `translate(296 206) rotate(${a % 360})` }); put(el, '.shaft', { d: m === 'hydro' ? 'M332 206L398 188' : m === 'wind' ? 'M222 140L396 164' : 'M322 172H396', 'stroke-dasharray': m === 'wind' ? '10 8' : 'none' });
      $('.tb', el).innerHTML = [0, 1, 2, 3].map(i => { const x = 268 + ((i * 14 + a / 6) % 54), h = 20 + (x - 262) * 0.35; return `<path d="M${x.toFixed(1)} ${172 - h}V${172 + h}"/>`; }).join('');
      el.style.setProperty('--pc', (-t * 60 * w % 20).toFixed(1)); $('.pw', el).style.opacity = P > 0 ? 1 : 0; put(el, '.win', { fill: `color-mix(in srgb,#ffc53d ${(Math.min(1, w * 1.6) * 100).toFixed(0)}%,var(--steel))` });
      text(el, { '.m1': `${P < 10 ? P.toFixed(2) : P.toFixed(0)} MW`, '.m2': a1, '.m3': a2 });
    },
  };
}
