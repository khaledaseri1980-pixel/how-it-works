// الليزر والليف: ضوء بلون واحد واتجاه واحد، يرتد داخل زجاج أرفع من عود ويصل إلى مدينة أخرى.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { led: ['LED: الضوء ينتشر في كل جهة', 'كل فوتون يخرج وحده وفي وقته'], laser: ['ليزر: شعاع واحد متراص', 'فوتون يستدعي نسخة منه بين مرآتين'], fiber: ['داخل الليف: ارتداد كامل', 'يبقى نصف الضوء بعد نحو 15 كيلومترًا'], bend: ['ثنية حادة: يتسرب الضوء', 'الزاوية لم تعد تكفي للارتداد'], dirt: ['غبار على الطرف: ضعفت الإشارة', 'قلب الليف أدق من ذرة الغبار'] };
export default function () {
  const s = { m: 'fiber' }; let t = 0;
  const zig = Array.from({ length: 13 }, (_, i) => `${i ? 'L' : 'M'}${500 - i * 32} ${i % 2 ? 128 : 172}`).join('');
  const el = board('الليزر والليف الضوئي', `<g class="s1"><g data-part="chip"><rect x="440" y="96" width="140" height="108" rx="10" fill="#b8c0c8" stroke="var(--draw)" stroke-width="5"/><rect class="cav" x="452" y="128" width="116" height="44" fill="#ff5a4a" fill-opacity=".45"/><g class="ph">${Array.from({ length: 9 }, () => '<circle r="6" fill="#ff3b30" stroke="#fff" stroke-width="2"/>').join('')}</g></g><g data-part="mirror" class="mi"><path d="M568 122v56" stroke="var(--draw)" stroke-width="9"/><path d="M452 122v56" stroke="var(--draw)" stroke-width="4"/></g>
    <g class="ry">${Array.from({ length: 9 }, () => '<path stroke="#ff3b30" stroke-width="4" stroke-dasharray="10 9"/>').join('')}</g><path d="M60 40V264" stroke="var(--draw)" stroke-width="8"/><ellipse class="sp" cx="62" cy="150" rx="7" fill="#ff3b30"/></g>
    <g class="s2"><g data-part="clad"><rect x="96" y="92" width="420" height="116" fill="#8fc7f5" fill-opacity=".45" stroke="var(--draw)" stroke-width="4"/></g><g data-part="core"><rect x="96" y="122" width="420" height="56" fill="#dff3ff" stroke="#2f7de0" stroke-width="3"/></g><path class="zz" d="${zig}" fill="none" stroke="#ff3b30" stroke-width="5" stroke-dasharray="16 10"/><path class="dust" d="M506 126l14 6 8 14-6 18-14 10-6-20z" fill="#5a4d42"/></g>
    <g class="s3"><path d="M600 80H260Q130 80 130 150V270" fill="none" stroke="var(--draw)" stroke-width="54"/><path d="M600 80H260Q130 80 130 150V270" fill="none" stroke="#8fc7f5" stroke-width="46"/><path class="bz" d="M600 80H260Q130 80 130 150V270" fill="none" stroke="#ff3b30" stroke-width="7" stroke-dasharray="16 10"/><g class="lk">${[[178, 66, 130, 22], [150, 88, 78, 58], [128, 118, 60, 104]].map(q => `<path d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}" stroke="#ff3b30" stroke-width="5" stroke-dasharray="7 7"/>`).join('')}</g></g>
    <g data-part="meter"><rect x="250" y="218" width="140" height="52" rx="8" fill="#dfeee0" stroke="var(--draw)" stroke-width="4"/><text class="big rd" x="320" y="253" text-anchor="middle" style="fill:#0e1a2e"></text></g>
    <text class="big m1" x="320" y="330" text-anchor="middle"></text><text class="mid m2" x="320" y="380" text-anchor="middle"></text>`);
  const c = choice('المشهد', [['led', 'LED'], ['laser', 'ليزر'], ['fiber', 'ليف سليم'], ['bend', 'ثنية'], ['dirt', 'غبار']], s.m, v => { s.m = v; }), Y = [...el.querySelectorAll('.ry path')], P = [...el.querySelectorAll('.ph circle')];
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const g = s.m === 'led' || s.m === 'laser' ? 1 : s.m === 'bend' ? 3 : 2, L = s.m === 'laser', d = (-t * 60).toFixed(1); for (const i of [1, 2, 3]) $('.s' + i, el).style.display = i === g ? '' : 'none';
      Y.forEach((p, i) => { const e = L ? 142 + i * 2 : -30 + i * 45; p.setAttribute('d', `M438 ${L ? 142 + i * 2 : 150}L66 ${e}`); p.style.opacity = L || (e > 40 && e < 264) ? 1 : 0; p.style.strokeDashoffset = L ? d : (-t * 60 + i * 7).toFixed(1); }); $('.mi', el).style.opacity = L ? 1 : 0.15; $('.sp', el).setAttribute('ry', L ? 12 : 104); $('.sp', el).style.opacity = L ? 1 : 0.35;
      P.forEach((p, i) => { const u = (t * 0.7 + (L ? (i % 3) / 3 : i * 0.37)) % 1, x = L ? 460 + 100 * Math.abs(1 - 2 * u) : 510 + Math.cos(i * 0.7) * 52 * u, y = L ? 138 + Math.floor(i / 3) * 12 : 150 + Math.sin(i * 0.7) * 44 * u; p.setAttribute('cx', x.toFixed(1)); p.setAttribute('cy', y.toFixed(1)); });
      const dirt = s.m === 'dirt'; $('.zz', el).style.strokeDashoffset = d; $('.zz', el).style.opacity = dirt ? 0.25 : 1; $('.dust', el).style.opacity = dirt ? 1 : 0; $('.bz', el).style.strokeDashoffset = d; $('.lk', el).style.opacity = (0.6 + 0.4 * Math.sin(t * 6)).toFixed(2);
      text(el, { '.rd': { led: '—', laser: '5 mW', fiber: '−3 dB', bend: '−9 dB', dirt: '−12 dB' }[s.m], '.m1': M[s.m][0], '.m2': M[s.m][1] });
    },
  };
}
