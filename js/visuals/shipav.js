// الطائرة والسفينة: شبكة مغلقة تحمل محطتها معها.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'air', a: 'ok', f: '400', b: 'sea' }; let t = 0;
  const line = (c, d) => `<path class="wire" fill="none" d="${d}"/><g class="on-coil ${c}"><path class="wire dotflow ci" fill="none" d="${d}"/></g>`;
  const bx = (p, c, x, y, w, n) => `<g data-part="${p}"><rect class="${c}" x="${x}" y="${y}" width="${w}" height="46" rx="9" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="${x + w / 2}" y="${y + 30}" text-anchor="middle">${n}</text></g>`;
  const el = board('شبكة الطائرة وشبكة السفينة', `
    <g class="v-air"><path d="M40 134Q90 92 200 92H520L590 40H620L600 134Q600 170 540 176H200Q80 176 40 134z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/>${line('w1', 'M160 222V196H330V160')}${line('w2', 'M480 222V196H330V160')}${line('w3', 'M330 196V160')}${bx('gen', 'g1', 100, 222, 120, 'مولد 1')}${bx('gen', 'g2', 420, 222, 120, 'مولد 2')}${bx('rat', 'rt', 262, 222, 116, 'مروحة')}${bx('bus', 'bs', 230, 114, 200, 'ملاحة وتحكم')}</g>
    <g class="v-freq" data-part="freq">${[['60 Hz', 170, 1], ['400 Hz', 450, 0.42]].map(([n, x, k]) => `<g><rect x="${x - 85 * k}" y="${140 - 80 * k}" width="${170 * k}" height="${160 * k}" fill="none" stroke="var(--steel)" stroke-width="${36 * k}"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${x - 108 * k} ${140 + (i - 2.5) * 16 * k}H${x - 62 * k}M${x + 62 * k} ${140 + (i - 2.5) * 16 * k}H${x + 108 * k}" stroke="#c98a4a" stroke-width="${9 * k}"/>`).join('')}<text class="mid" x="${x}" y="264" text-anchor="middle" direction="ltr">${n}</text></g>`).join('')}</g>
    <g class="v-ship"><path d="M250 160H610L566 236H292z" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/><path d="M500 160V92H570V160M400 160V120H500" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><path class="sea" fill="#4a90e2" opacity=".5"/><g data-part="diesel"><rect class="ds" x="470" y="176" width="74" height="40" rx="6" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="507" y="203" text-anchor="middle">ديزل</text></g><g data-part="prop"><rect x="306" y="180" width="60" height="34" rx="6" fill="var(--blue)" stroke="var(--draw)" stroke-width="3"/><path d="M306 197H270" stroke="var(--draw)" stroke-width="6"/><path class="pr" d="M270 176V218" stroke="#c98a4a" stroke-width="9"/></g>${line('w4', 'M470 197H366')}<g data-part="shore" class="sh"><rect x="20" y="130" width="120" height="120" fill="#b9bfc6" stroke="var(--draw)" stroke-width="4"/><path d="M96 138L78 168H92L86 194L108 158H94z" fill="#ffd24a"/>${line('w5', 'M140 150Q200 190 250 172L470 188')}</g></g>
    <text class="big m1" x="320" y="314" text-anchor="middle"></text><text class="mid m2" x="320" y="354" text-anchor="middle"></text><text class="mid m3" x="320" y="390" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['air', 'الطائرة'], ['freq', 'لماذا 400 Hz'], ['ship', 'السفينة']], s.m, v => { s.m = v; }), ca = choice('مولدات الطائرة', [['ok', 'سليمة'], ['one', 'تعطل واحد'], ['two', 'تعطل الاثنان']], s.a, v => { s.a = v; go('air'); }), cb = choice('السفينة', [['sea', 'في البحر'], ['port', 'على الرصيف']], s.b, v => { s.b = v; go('ship'); });
  const show = (q, v) => { $(q, el).style.display = v ? '' : 'none'; };
  return {
    el, controls: [cm, ca, cb],
    set(o) { Object.assign(s, o); cm.set(s.m); ca.set(s.a); cb.set(s.b); },
    frame(dt) {
      t += dt; for (const k of ['air', 'freq', 'ship']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'air') {
        const a = s.a !== 'two', b = s.a === 'ok', r = s.a === 'two'; show('.w1', a); show('.w2', b); show('.w3', r); $('.g1', el).style.fill = a ? '#8fe0b0' : '#ff8f84'; $('.g2', el).style.fill = b ? '#8fe0b0' : '#ff8f84'; $('.rt', el).style.fill = r ? '#ffd24a' : 'var(--sheet)'; $('.bs', el).style.fill = '#8fe0b0'; el.querySelectorAll('.v-air .mid').forEach(n => { n.style.fill = n.parentNode.dataset.part === 'rat' && !r ? '' : '#0b1524'; });
        text(el, { '.m1': r ? 'نزلت مروحة يديرها الهواء' : b ? 'كل محرك يدير مولدًا' : 'مولد واحد يحمل المهم', '.m2': r ? 'تغذي أجهزة الطيران الأساسية حتى الهبوط' : b ? 'الشائع 115 V بتردد 400 Hz، و28 V مستمرًا' : 'تفصل المطابخ والشاشات أولًا', '.m3': 'ومعها بطاريات ومولد مساعد في الذيل' });
      } else if (s.m === 'freq') text(el, { '.m1': 'التردد الأعلى يصغر المحول', '.m2': 'كل دورة أقصر فتحمل القلب مغناطيسية أقل', '.m3': 'رسم توضيحي للحجم. الوزن في الجو وقود' });
      else {
        const p = s.b === 'port'; show('.sh', p); show('.w4', !p); $('.ds', el).style.fill = p ? 'var(--sheet)' : '#ffb020'; $('.pr', el).setAttribute('transform', p ? '' : `translate(0 ${197 - 197 * Math.cos(t * 14)}) scale(1 ${Math.cos(t * 14).toFixed(3)})`); let d = 'M0 270V226'; for (let x = 0; x <= 640; x += 20) d += `L${x} ${226 + Math.sin(x / 40 + t * 2) * 4}`; $('.sea', el).setAttribute('d', d + 'V270z');
        text(el, { '.m1': p ? 'كابل من الميناء والمحركات مطفأة' : 'الديزل يولد، والكهرباء تدير المروحة', '.m2': p ? 'لا دخان ولا ضجيج بجانب المدينة' : 'هذا دفع كهربائي، وليست كل السفن كذلك', '.m3': p ? 'يطابق الجهد والتردد وترتيب الأطوار قبل الوصل' : 'شبكة كثير من السفن بلا تأريض للمتعادل' });
      }
    },
  };
}
