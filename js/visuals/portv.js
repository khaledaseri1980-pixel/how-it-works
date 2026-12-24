// كهرباء الموانئ: رافعة تعيد الكهرباء حين تنزل، وسفينة تطفئ محركاتها وتأخذ من الرصيف.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'crane', w: 40, d: 'up', p: '1', v: '11' }; let t = 0, y = 180;
  const el = board('الميناء: رافعات وسفن على كابل واحد', `
    <g class="v-crane"><path d="M0 226H400V260H0Z" fill="#8b93a0"/><path d="M400 236H640V260H400Z" fill="#5cb8ff"/><path d="M430 236L450 200H640V250H440Z" fill="#39424f"/><g data-part="crane"><path d="M130 226V40M260 226V40M130 120H260M90 44H600M195 10L90 44M195 10L560 44M195 10V44" fill="none" stroke="#e8862e" stroke-width="8"/></g><rect data-part="drive" x="150" y="52" width="90" height="44" rx="6" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><path class="rp" stroke="var(--draw)" stroke-width="4"/><rect data-part="box" class="bx" x="465" width="90" height="42" rx="4" fill="#2f7fe0" stroke="var(--draw)" stroke-width="4"/><g data-part="reel"><circle cx="60" cy="200" r="24" fill="none" stroke="#e03a2f" stroke-width="10"/><path d="M60 226V248H0" fill="none" stroke="#e03a2f" stroke-width="6"/></g><path class="ei" d="M20 160H132" stroke-width="9"/><path class="eh" d="M0 0L-18 -12V12Z"/></g>
    <g class="v-ship"><path d="M0 200H230V260H0Z" fill="#8b93a0"/><path d="M230 216H640V260H230Z" fill="#5cb8ff"/><path d="M260 150H620L590 236H290Z" fill="#39424f" stroke="var(--draw)" stroke-width="4"/><path d="M480 150V84H590V150Z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/>${[...Array(6)].map((_, i) => `<rect x="${280 + (i % 3) * 62}" y="${122 - (i > 2 ? 28 : 0)}" width="58" height="26" fill="${['#e03a2f', '#35a45a', '#ffb020'][i % 3]}" stroke="var(--draw)" stroke-width="2"/>`).join('')}<rect x="540" y="50" width="26" height="36" fill="#e03a2f" stroke="var(--draw)" stroke-width="3"/><g class="sm">${[0, 1, 2].map(() => '<circle fill="#8b93a0"/>').join('')}</g><g data-part="shore"><rect x="30" y="110" width="120" height="90" rx="8" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><text x="90" y="162" text-anchor="middle" style="fill:#0e1a2e;font-size:20px;font-weight:800">6.6 kV</text></g><path data-part="plug" class="pc" d="M150 170C210 230 250 210 300 176" fill="none" stroke="#e03a2f" stroke-width="9"/><g class="wd">${[0, 1, 2, 3].map(i => `<rect x="${492 + i * 24}" y="104" width="14" height="14" fill="#ffd24a"/>`).join('')}</g></g>
    <g class="v-volt" data-part="volt"><rect x="30" y="90" width="110" height="100" rx="8" fill="#ffd24a" stroke="var(--draw)" stroke-width="4"/><path class="cb" d="M140 140H500"/><rect x="500" y="80" width="110" height="120" rx="8" fill="#e8862e" stroke="var(--draw)" stroke-width="4"/><text x="555" y="148" text-anchor="middle" style="fill:#0e1a2e;font-size:20px;font-weight:800">رافعة</text><text class="big ia" x="320" y="90" text-anchor="middle"></text><text class="big vd" x="320" y="204" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['crane', 'رافعة الرصيف'], ['ship', 'كهرباء السفينة'], ['volt', 'لماذا 11 كيلو؟']], s.m, v => { s.m = v; }), cw = slider('وزن الحاوية', 't', 0, 65, 5, s.w, v => { s.w = +v; go('crane'); }), cd = choice('الحركة', [['up', 'رفع'], ['down', 'إنزال']], s.d, v => { s.d = v; go('crane'); }), cp = choice('كابل الرصيف', [['1', 'موصول'], ['0', 'مفصول']], s.p, v => { s.p = v; go('ship'); }), cv = choice('جهد التغذية', [['0.4', '400 V'], ['11', '11 kV']], s.v, v => { s.v = v; go('volt'); });
  return {
    el, controls: [cm, cw, cd, cp, cv],
    set(o) { Object.assign(s, o); cm.set(s.m); cw.set(s.w); cd.set(s.d); cp.set(s.p); cv.set(s.v); },
    frame(dt) {
      t += dt; for (const k of ['crane', 'ship', 'volt']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; $('.m1', el).style.fill = '';
      if (s.m === 'crane') {
        const u = s.d === 'up', M = s.w + 12, P = M * 9.81 * 1.5, E = u ? P / 0.85 : -P * 0.8; y += (u ? -1 : 1) * dt * 34; if (y < 70) y = 180; if (y > 180) y = 70; $('.bx', el).setAttribute('y', y); $('.rp', el).setAttribute('d', `M480 44V${y}M540 44V${y}`); $('.ei', el).style.stroke = $('.eh', el).style.fill = u ? '#e03a2f' : '#35c46a'; const p = (t * 0.8) % 1; $('.eh', el).setAttribute('transform', u ? `translate(${30 + p * 100} 160)` : `translate(${120 - p * 100} 160) rotate(180)`);
        text(el, { '.m1': u ? `تسحب ${Math.round(E)} kW` : `تعيد ${Math.round(-E)} kW إلى الشبكة`, '.m2': u ? 'المحرك يرفع الحاوية وحمالتها معًا' : 'الحاوية هي التي تدير المحرك، فصار مولدًا', '.m3': 'بسرعة 1.5 متر في الثانية وكفاءات تقريبية' });
      } else if (s.m === 'ship') {
        const p = s.p === '1'; $('.pc', el).style.opacity = p ? 1 : 0.12; el.querySelectorAll('.sm circle').forEach((n, i) => { const q = (t * 0.35 + i / 3) % 1; n.setAttribute('cx', 553 + q * 40); n.setAttribute('cy', 46 - q * 40); n.setAttribute('r', 7 + q * 13); n.style.opacity = p ? 0 : 0.8 - q * 0.8; }); if (!p) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.m1': p ? 'السفينة تطفئ مولداتها وتبقى مضيئة' : 'مولدات الديزل تعمل طوال الرسو', '.m2': 'تبريد ومضخات وإضاءة: قد تبلغ عدة ميغاواط', '.m3': 'التوصيل بخطوات: تأريض، ثم تزامن، ثم نقل الحمل' });
      } else {
        const h = s.v === '11', I = 1400 / (1.732 * +s.v), n = $('.cb', el); n.style.stroke = h ? '#35c46a' : '#e03a2f'; n.style.strokeWidth = h ? 8 : 40; if (!h) $('.m1', el).style.fill = 'var(--bad)';
        text(el, { '.ia': `${Math.round(I)} A`, '.vd': h ? 'كابل واحد يلتف على بكرة' : 'حزمة كابلات ثقيلة', '.m1': `رافعة 1400 kVA عند ${h ? '11 kV' : '400 V'}`, '.m2': 'الجهد الأعلى 27 مرة يعني تيارًا أقل 27 مرة', '.m3': 'لذلك المحول محمول على الرافعة نفسها' });
      }
    },
  };
}
