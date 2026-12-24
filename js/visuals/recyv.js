// رحلة بطارية الليثيوم بعد عمرها: أربع محطات، أو سلة مهملات وحريق.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const S = [['جمع آمن', 'غطِّ القطبين بشريط وسلّمها لنقطة جمع'], ['تفريغ وفك', 'تفرغ من الشحنة حتى لا تشتعل عند الفك'], ['تقطيع وفرز', 'تنفصل الرقائق والبلاستيك، ويبقى مسحوق أسود'], ['استخلاص المعادن', 'حمض يذيب المسحوق ثم تنفصل المعادن واحدًا واحدًا']], X = [548, 396, 244, 92];
export default function () {
  const s = { k: '0' }; let t = 0;
  const cell = '<rect x="-20" y="-36" width="40" height="72" rx="7" fill="#2f9b57" stroke="var(--draw)" stroke-width="4"/><path d="M-8-46h16v10h-16z" fill="#8d949c" stroke="var(--draw)" stroke-width="3"/>';
  const el = board('البطارية المستهلكة: كنز أو حريق', `<g class="ok"><path d="M30 236H610" stroke="var(--steel)" stroke-width="14" stroke-linecap="round"/>
    <g data-part="collect" transform="translate(${X[0]} 180)"><path d="M-52-40H52L42 46H-42z" fill="#2fa3e0" fill-opacity=".35" stroke="var(--draw)" stroke-width="4"/><g transform="scale(.8)">${cell}<path d="M-14-50h28v12h-28z" fill="#f57c14"/></g></g>
    <g data-part="drain" transform="translate(${X[1]} 180)">${cell}<rect class="ch" x="-14" width="28" fill="#ffd24a"/><path d="M20 0h26v30" fill="none" stroke="var(--draw)" stroke-width="4"/></g>
    <g data-part="shred" transform="translate(${X[2]} 180)"><path d="M-48-52H48L24-6H-24z" fill="#8d949c" stroke="var(--draw)" stroke-width="4"/><g class="gr"><circle cx="0" cy="6" r="17" fill="#c9a64a" stroke="var(--draw)" stroke-width="4" stroke-dasharray="7 5"/></g><path d="M-38 48q38-40 76 0z" fill="#23272e"/></g>
    <g data-part="metal" transform="translate(${X[3]} 180)">${[['Ni', -30, 24, '#9fd3a8'], ['Co', 30, 24, '#8fb4f0'], ['Li', 0, -26, '#f3e3a0']].map(([a, x, y, c]) => `<rect x="${x - 27}" y="${y - 21}" width="54" height="44" rx="5" fill="${c}" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${x}" y="${y + 9}" text-anchor="middle" style="fill:#0e1a2e">${a}</text>`).join('')}</g>
    ${X.map((x, i) => `<circle class="n${i}" cx="${x}" cy="236" r="15" stroke="var(--draw)" stroke-width="3"/>`).join('')}<path class="ar" d="M0 82l-16 -24h32z" fill="#f57c14"/></g>
    <g class="no" data-part="bin"><path d="M210 96H430L404 262H236z" fill="#8d949c" stroke="var(--draw)" stroke-width="5"/><path d="M192 78H448v20H192z" fill="#5b6673" stroke="var(--draw)" stroke-width="4"/><g transform="translate(320 176) rotate(24)">${cell}</g><path class="fr" d="M320 10q56 54 34 98-14 30-40 26-46-4-38-52 6-22 18-34 0 22 14 24 14-18 12-62z" fill="#ff5a1f"/></g>
    <text class="big m1" x="320" y="322" text-anchor="middle"></text><text class="mid m2" x="320" y="370" text-anchor="middle"></text>`);
  const c = choice('المحطة', [['0', 'جمع'], ['1', 'تفريغ'], ['2', 'تقطيع'], ['3', 'معادن'], ['x', 'رميتها في السلة']], s.k, v => { s.k = v; t = 0; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); s.k = String(s.k); c.set(s.k); t = 0; },
    frame(dt) {
      t += dt; const x = s.k === 'x', k = x ? 0 : +s.k; $('.ok', el).style.display = x ? 'none' : ''; $('.no', el).style.display = x ? '' : 'none';
      const q = k === 1 ? Math.max(0, 1 - t / 3) : k < 1 ? 1 : 0; $('.ch', el).setAttribute('y', (30 - 60 * q).toFixed(1)); $('.ch', el).setAttribute('height', (60 * q).toFixed(1)); $('.gr', el).setAttribute('transform', `rotate(${k === 2 ? (t * 160) % 360 : 0} 0 6)`);
      X.forEach((_, i) => { $('.n' + i, el).style.fill = i <= k ? '#f57c14' : 'var(--grid)'; }); $('.ar', el).setAttribute('transform', `translate(${X[k]} ${(6 + 5 * Math.sin(t * 4)).toFixed(1)})`); $('.fr', el).style.opacity = (0.75 + 0.25 * Math.sin(t * 13)).toFixed(2);
      text(el, x ? { '.m1': 'حريق في شاحنة النفايات', '.m2': 'الضغط يثقب الخلية فتشتعل وحدها' } : { '.m1': S[k][0], '.m2': S[k][1] });
    },
  };
}
