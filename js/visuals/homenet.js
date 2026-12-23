// شبكة البيت: من الشارع إلى الموجّه إلى المبدّل، وكاميرات تأخذ بياناتها وكهرباءها من كابل واحد.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const E = { ok: ['كل شيء يعمل', 'الصورة تصل إلى المسجل ثم إلى هاتفك'], net: ['انقطع الإنترنت', 'التسجيل مستمر، والمشاهدة من خارج البيت توقفت'], pw: ['انقطعت الكهرباء', 'UPS صغير يبقي الشبكة والكاميرات تعمل'], long: ['كابل أطول من 100 متر', 'الكاميرا البعيدة تنقطع أو لا تعمل'] };
const P = [['w0', 'M96 96H176', 'net'], ['w1', 'M256 96H336'], ['w2', 'M416 96H462V68H500'], ['w3', 'M416 96H462V170H500'], ['w4', 'M376 130V250'], ['w5', 'M216 130V190']];
export default function () {
  const s = { m: 'ok' }; let t = 0;
  const cam = (x, y, c) => `<g class="${c}"><rect x="${x}" y="${y}" width="62" height="32" rx="9" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><circle cx="${x + 48}" cy="${y + 16}" r="9" fill="var(--draw)"/><circle class="rec" cx="${x + 14}" cy="${y + 16}" r="5"/></g>`;
  const el = board('شبكة بيت فيها موجّه ومبدّل وكاميرات ومسجل', `
    ${P.map(([c, d]) => `<path class="wire" d="${d}"/><path class="wire dotflow ${c}" d="${d}"/>`).join('')}
    <g data-part="isp"><circle cx="62" cy="96" r="34" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><path d="M28 96H96M62 62V130M62 62q-26 34 0 68M62 62q26 34 0 68" stroke="var(--draw)" stroke-width="2.5"/><text class="mid" x="62" y="158" text-anchor="middle">الإنترنت</text></g>
    <g data-part="router"><rect x="176" y="70" width="80" height="60" rx="8" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/><path d="M192 70V40M240 70V40" stroke="var(--draw)" stroke-width="5"/><path class="wf" stroke="var(--or)" stroke-width="4" d="M204 52a14 14 0 0 1 24 0M196 42a24 24 0 0 1 40 0"/><text class="mid" x="286" y="152" text-anchor="middle">الموجّه</text></g>
    <g data-part="switch"><rect x="336" y="70" width="80" height="60" rx="8" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/>${[0, 1, 2, 3].map(i => `<rect x="${344 + i * 17}" y="92" width="13" height="14" fill="var(--draw)"/>`).join('')}<text class="mid" x="376" y="58" text-anchor="middle">مبدّل PoE</text></g>
    <g data-part="cams">${cam(500, 52, 'k1')}${cam(500, 154, 'k2')}<text class="mid" x="531" y="116" text-anchor="middle">كاميرا الباب</text><text class="mid" x="531" y="218" text-anchor="middle">كاميرا الحوش</text></g>
    <g data-part="nvr"><rect x="326" y="250" width="100" height="46" rx="6" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><circle class="hd" cx="350" cy="273" r="13" fill="none" stroke="var(--or)" stroke-width="4" stroke-dasharray="20 8"/><text class="mid" x="376" y="322" text-anchor="middle">المسجل NVR</text></g>
    <g data-part="phone"><rect x="190" y="190" width="52" height="88" rx="9" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><rect class="sc" x="197" y="202" width="38" height="60" rx="3"/><text class="mid" x="216" y="308" text-anchor="middle">هاتفك</text></g>
    <g data-part="ups"><rect x="470" y="250" width="124" height="46" rx="6" stroke="var(--draw)" stroke-width="3" class="ub"/><path d="M526 256l-10 18h12l-8 16" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="560" y="280" text-anchor="middle">UPS</text></g>
    <text class="big m1" x="320" y="374" text-anchor="middle"></text><text class="mid m2" x="320" y="412" text-anchor="middle"></text>`);
  const cm = choice('ماذا يحدث؟', [['ok', 'لا شيء'], ['net', 'انقطع الإنترنت'], ['pw', 'انقطعت الكهرباء'], ['long', 'كابل طويل جدًا']], s.m, v => { s.m = v; });
  return {
    el, controls: [cm],
    set(o) { Object.assign(s, o); cm.set(s.m); },
    frame(dt) {
      t += dt; el.style.setProperty('--pc', (t * 40 % 20).toFixed(1)); const bl = t % 1 < 0.5, bad = s.m === 'long' && t % 2.2 < 1.5;
      $('.w0', el).style.opacity = s.m === 'net' ? 0 : 1; $('.w3', el).style.opacity = bad ? 0 : 1;
      $('.k1 .rec', el).style.fill = bl ? 'var(--bad)' : 'transparent'; $('.k2 .rec', el).style.fill = bl && !bad ? 'var(--bad)' : 'transparent'; $('.k2', el).style.opacity = bad ? 0.35 : 1;
      $('.sc', el).style.fill = s.m === 'net' ? 'var(--steel)' : 'var(--ok,#1f9d61)'; $('.ub', el).style.fill = s.m === 'pw' ? 'var(--or)' : 'var(--sheet)'; put(el, '.hd', { 'stroke-dashoffset': (-t * 30 % 28).toFixed(1) });
      text(el, { '.m1': E[s.m][0], '.m2': E[s.m][1] });
    },
  };
}
