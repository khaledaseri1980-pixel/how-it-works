// الكيمياء الكهربائية: الصدأ وحماية الأنابيب، وتحليل الماء، وخلية الوقود.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'rust', z: '0', i: 5 }; let t = 0, rust = 0, zn = 1;
  const bub = (c, x) => `<g class="${c}">${[...Array(12)].map((_, i) => `<circle cx="${x + (i * 17) % 44 - 22}" r="${4 + i % 3}" fill="#fff" stroke="#5cb8ff" stroke-width="2"/>`).join('')}</g>`;
  const el = board('كهرباء من الكيمياء، وكيمياء من الكهرباء', `
    <g class="v-rust"><rect x="20" y="70" width="600" height="186" rx="8" fill="#a98458" opacity=".45"/><path d="M20 70H620" stroke="#5d8f3c" stroke-width="8"/><g data-part="pipe"><rect x="60" y="130" width="340" height="62" rx="10" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/>${[...Array(11)].map((_, i) => `<circle class="rs" cx="${82 + i * 30}" cy="${146 + (i * 23) % 34}" r="${10 + (i * 5) % 9}" fill="#b5491c"/>`).join('')}</g><g class="zg"><g data-part="wire"><path d="M400 150H470V100H510V126" fill="none" stroke="var(--or)" stroke-width="5"/><g class="es">${[0, 1, 2, 3].map(() => '<circle r="7" fill="#ffd24a" stroke="var(--draw)" stroke-width="2"/>').join('')}</g></g><rect data-part="zinc" class="zb" x="480" y="126" rx="6" fill="#9fb4c8" stroke="var(--draw)" stroke-width="4"/></g></g>
    <g class="v-water"><path d="M170 50V240H470V50" fill="#8fd0ff" fill-opacity=".35" stroke="var(--draw)" stroke-width="5"/><g data-part="anode"><rect x="226" y="40" width="16" height="170" fill="#e03a2f"/><text class="mid" x="110" y="120" text-anchor="middle">O₂</text></g><g data-part="cath"><rect x="398" y="40" width="16" height="170" fill="#2f7fe0"/><text class="mid" x="530" y="120" text-anchor="middle">H₂</text></g><path d="M234 40V22H296M406 40V22H344M296 8V36M344 14V30" stroke="var(--draw)" stroke-width="4" fill="none"/>${bub('bo', 234)}${bub('bh', 406)}</g>
    <g class="v-fuel"><g data-part="cell"><rect x="210" y="70" width="70" height="160" fill="#5cb8ff" opacity=".5" stroke="var(--draw)" stroke-width="4"/><rect x="280" y="70" width="80" height="160" fill="#ffd9a0" stroke="var(--draw)" stroke-width="4"/><rect x="360" y="70" width="70" height="160" fill="#ff9a8c" opacity=".6" stroke="var(--draw)" stroke-width="4"/></g><g data-part="lamp"><path d="M245 70V24H300M340 24H395V70" fill="none" stroke="var(--draw)" stroke-width="4"/><circle cx="320" cy="24" r="19" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/></g><text class="mid" x="110" y="156" text-anchor="middle">هيدروجين ←</text><text class="mid" x="530" y="116" text-anchor="middle">→ هواء</text><text class="mid" x="530" y="216" text-anchor="middle">ماء وحرارة</text><g class="ep">${[0, 1, 2, 3].map(() => '<circle r="7" fill="#ffd24a" stroke="var(--draw)" stroke-width="2"/>').join('')}</g><g class="pr">${[0, 1, 2, 3].map(i => `<g><circle r="10" cy="${100 + i * 34}" fill="#e03a2f"/><text y="${106 + i * 34}" text-anchor="middle" fill="#fff" style="font-size:17px;font-weight:800">+</text></g>`).join('')}</g></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['rust', 'الصدأ'], ['water', 'تحليل الماء'], ['fuel', 'خلية وقود']], s.m, v => { s.m = v; }), cz = choice('الأنبوب', [['0', 'وحده'], ['1', 'مع قطعة زنك']], s.z, v => { s.z = v; rust = 0; zn = 1; go('rust'); }), ci = slider('تيار التحليل', 'A', 0, 20, 1, s.i, v => { s.i = +v; go('water'); });
  const walk = (P, q) => { let L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), d = q * L.reduce((a, b) => a + b, 0); for (let i = 0; i < L.length; i++) { if (d <= L[i]) { const k = d / L[i]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } d -= L[i]; } return P[P.length - 1]; };
  return {
    el, controls: [cm, cz, ci],
    set(o) { Object.assign(s, o); rust = 0; zn = 1; cm.set(s.m); cz.set(s.z); ci.set(s.i); },
    frame(dt) {
      t += dt; for (const k of ['rust', 'water', 'fuel']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'rust') {
        const z = s.z === '1'; if (z) zn = Math.max(0.35, zn - dt * 0.05); else rust = Math.min(1, rust + dt * 0.2); $('.zg', el).style.display = z ? '' : 'none'; el.querySelectorAll('.rs').forEach((n, i) => { n.style.opacity = Math.max(0, Math.min(0.9, rust * 2.2 - i % 5 * 0.25)); }); const w = 60 * zn, h = 90 * zn; $('.zb', el).setAttribute('x', 510 - w / 2); $('.zb', el).setAttribute('width', w); $('.zb', el).setAttribute('height', h);
        el.querySelectorAll('.es circle').forEach((n, i) => { const p = walk([[510, 126], [510, 100], [470, 100], [470, 150], [400, 150]], (t * 0.3 + i / 4) % 1); n.setAttribute('cx', p[0]); n.setAttribute('cy', p[1]); });
        text(el, { '.m1': z ? 'الزنك يتآكل بدل الحديد' : 'الحديد يفقد إلكتروناته ويصدأ', '.m2': z ? 'يعطيه إلكتروناته عبر السلك فيبقى سليمًا' : 'ماء وأكسجين وأملاح في التربة: بطارية بلا بطارية', '.m3': z ? 'تبدل القطعة كل عدة سنوات' : 'سنوات في الواقع، وثوانٍ هنا' });
      } else if (s.m === 'water') {
        for (const [c, n0] of [['bo', 6], ['bh', 12]]) el.querySelectorAll(`.${c} circle`).forEach((n, i) => { const q = (t * (0.12 + s.i * 0.02) + i * 0.37) % 1; n.setAttribute('cy', 205 - q * 150); n.style.opacity = i < n0 * s.i / 20 ? 1 - q * 0.5 : 0; });
        const h = 0.418 * s.i; text(el, { '.m1': s.i ? `${h.toFixed(1)} لتر هيدروجين في الساعة` : 'لا تيار، فلا غاز', '.m2': 'حجم الهيدروجين ضعف الأكسجين، كما في H₂O', '.m3': 'خلية واحدة، والغاز عند حرارة الصفر وضغط الجو' });
      } else {
        el.querySelectorAll('.ep circle').forEach((n, i) => { const p = walk([[245, 90], [245, 24], [395, 24], [395, 90]], (t * 0.3 + i / 4) % 1); n.setAttribute('cx', p[0]); n.setAttribute('cy', p[1]); }); el.querySelectorAll('.pr>g').forEach((g, i) => { g.setAttribute('transform', `translate(${255 + ((t * 0.3 + i * 0.27) % 1) * 130} 0)`); });
        text(el, { '.m1': 'هيدروجين وهواء، والناتج كهرباء وماء', '.m2': 'الغشاء يمرر الموجب، فيدور الإلكترون في السلك', '.m3': 'كبطارية لا تفرغ ما دام الوقود يصل' });
      }
    },
  };
}
