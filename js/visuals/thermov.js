// كهرباء من الحرارة والضغط: سيبك، وبلتييه، والكهروإجهادية.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k))})`;
export default function () {
  const s = { m: 'see', d: 120, i: 3, f: 50 }; let t = 0;
  const leg = (x, c, a) => `<rect x="${x}" y="92" width="84" height="92" fill="${c}" stroke="var(--draw)" stroke-width="4"/><text x="${x + 42}" y="176" text-anchor="middle" style="fill:#0e1a2e;font-size:22px;font-weight:800">${a}</text>`;
  const el = board('الحرارة والضغط يصنعان كهرباء', `
    <g class="v-tc"><rect data-part="hot" class="ht" x="150" y="50" width="340" height="38" rx="5" stroke="var(--draw)" stroke-width="4"/><g data-part="legs">${leg(180, '#ffc27a', 'n')}${leg(376, '#9cc9ff', 'p')}</g><g data-part="cold"><rect class="c1" x="150" y="188" width="140" height="34" rx="5" stroke="var(--draw)" stroke-width="4"/><rect class="c2" x="350" y="188" width="140" height="34" rx="5" stroke="var(--draw)" stroke-width="4"/></g><g class="car">${[...Array(10)].map((_, i) => `<circle r="7" fill="${i < 5 ? '#2f7fe0' : '#e03a2f'}" stroke="#fff" stroke-width="2"/>`).join('')}</g><path d="M220 222V252H298M342 252H420V222" fill="none" stroke="var(--draw)" stroke-width="4"/><g class="lp"><circle cx="320" cy="252" r="19" stroke="var(--draw)" stroke-width="4"/></g><g class="bt"><path d="M310 238V266M330 244V260" stroke="var(--draw)" stroke-width="6"/><path d="M298 252H310M330 252H342" stroke="var(--draw)" stroke-width="4"/></g><text class="mid" x="70" y="76" text-anchor="middle">الوجه الأول</text><text class="mid" x="70" y="212" text-anchor="middle">الوجه الثاني</text></g>
    <g class="v-pz"><g class="sq"><rect data-part="crys" x="230" width="180" fill="#bfe4ff" stroke="var(--draw)" stroke-width="4"/><g class="dp">${[...Array(4)].map((_, i) => `<text class="u" x="${258 + i * 42}" text-anchor="middle" style="fill:#c0271b;font-size:26px;font-weight:800">+</text><text class="l" x="${258 + i * 42}" text-anchor="middle" style="fill:#1b55b8;font-size:26px;font-weight:800">−</text>`).join('')}</g><path class="ar" d="M320 10V52M304 38L320 56L336 38" fill="none" stroke="var(--or)" stroke-width="8"/></g><rect x="200" y="226" width="240" height="22" rx="4" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><g data-part="gap"><path d="M410 120H520V104M410 200H520V146" fill="none" stroke="var(--draw)" stroke-width="4"/><path class="zp" d="M520 106L510 118L530 126L520 144" fill="none" stroke="#ffb020" stroke-width="6"/></g></g>
    <text class="big m1" x="320" y="312" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['see', 'حرارة إلى كهرباء'], ['pel', 'كهرباء إلى برودة'], ['pz', 'ضغط إلى كهرباء']], s.m, v => { s.m = v; }), cd = slider('فرق الحرارة', '°C', 0, 250, 10, s.d, v => { s.d = +v; go('see'); }), ci = slider('تيار المبرد', 'A', 0, 6, 0.5, s.i, v => { s.i = +v; go('pel'); }), cf = slider('قوة الضغطة', '%', 0, 100, 5, s.f, v => { s.f = +v; go('pz'); });
  return {
    el, controls: [cm, cd, ci, cf],
    set(o) { Object.assign(s, o); cm.set(s.m); cd.set(s.d); ci.set(s.i); cf.set(s.f); },
    frame(dt) {
      t += dt; const pz = s.m === 'pz', see = s.m === 'see'; $('.v-tc', el).style.display = pz ? 'none' : ''; $('.v-pz', el).style.display = pz ? '' : 'none';
      if (!pz) {
        const k = see ? s.d / 250 : s.i / 6, gr = [170, 178, 188], hot = mix(gr, [224, 58, 47], k), cold = mix(gr, [92, 184, 255], see ? 0.5 : Math.min(1, k * 1.2)); $('.ht', el).style.fill = see ? hot : cold; for (const q of ['.c1', '.c2']) $(q, el).style.fill = see ? cold : hot;
        el.querySelectorAll('.car circle').forEach((n, i) => { const e = i < 5, q = (t * (0.1 + k * 0.7) + (i % 5) / 5) % 1; n.setAttribute('cx', (e ? 222 : 418) + ((i * 29) % 44 - 22)); n.setAttribute('cy', 98 + q * 56); n.style.opacity = k ? 1 : 0.4; }); $('.lp', el).style.display = see ? '' : 'none'; $('.bt', el).style.display = see ? 'none' : ''; const V = 127 * 0.0004 * s.d; $('.lp circle', el).style.fill = `rgba(255,210,74,${Math.min(1, V / 9)})`;
        text(el, see ? { '.m1': s.d ? `${V.toFixed(1)} V من لوح فيه 127 زوجًا` : 'لا فرق في الحرارة، فلا جهد', '.m2': 'حاملات الشحنة تهرب من الساخن إلى البارد', '.m3': 'الفرق هو المهم، لا الحرارة وحدها. رقم تقريبي بلا حمل' } : { '.m1': !s.i ? 'لا تيار، فلا فرق' : s.i > 4.5 ? 'تيار زائد: حرارة السلك تأكل البرودة' : 'وجه يبرد ووجه يسخن', '.m2': 'التيار يحمل الحرارة من وجه إلى آخر', '.m3': 'بلا غاز ولا صوت، لكنه يستهلك أكثر من الثلاجة' });
      } else {
        const pr = Math.max(0, Math.sin(t * 2.4)) * s.f / 100, h = 112 - pr * 26, y = 226 - h; const c = $('[data-part=crys]', el); c.setAttribute('y', y); c.setAttribute('height', h); el.querySelectorAll('.u').forEach(n => { n.setAttribute('y', y + 26); n.style.opacity = 0.1 + pr; }); el.querySelectorAll('.l').forEach(n => { n.setAttribute('y', 218); n.style.opacity = 0.1 + pr; }); $('.ar', el).setAttribute('transform', `translate(0 ${pr * 26 + 48})`); $('.zp', el).style.opacity = pr > 0.45 ? 1 : 0;
        text(el, { '.m1': s.f >= 50 ? 'ضغطة سريعة تكفي لشرارة' : s.f ? 'جهد لا يكفي للقفز في الهواء' : 'لا ضغط، فلا جهد', '.m2': 'ضغط البلورة يزيح شحناتها، فيظهر الموجب في جهة', '.m3': 'والعكس صحيح: جهد متناوب يجعلها تهتز وتصدر صوتًا' });
      }
    },
  };
}
