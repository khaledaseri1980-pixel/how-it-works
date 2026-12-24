// الكهرباء الساكنة في المصنع: دهان يلتف، ومدخنة تنظف دخانها، وطابعة ليزر.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'paint', c: '1', v: 50, k: 4 }; let t = 0;
  const dots = (n, c, r = 5) => [...Array(n)].map(() => `<circle r="${r}" fill="${c}"/>`).join('');
  const el = board('غبار يطيع الأمر', `
    <g class="v-paint"><g data-part="gun"><path d="M30 112H120L142 122V142H84L74 204H42L52 142H30Z" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><path d="M142 132H158" stroke="#ffb020" stroke-width="5"/></g><g data-part="work"><circle class="wk" cx="460" cy="132" r="52" fill="var(--steel)" stroke="var(--draw)" stroke-width="5"/><circle class="co" cx="460" cy="132" r="57" fill="none" stroke="#e03a2f" stroke-width="9"/><path d="M460 184V232M434 232H486M444 241H476M454 250H466" stroke="var(--draw)" stroke-width="5"/></g><g class="pp">${dots(36, '#e03a2f')}</g></g>
    <g class="v-esp"><path d="M150 40H490V220H150Z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><g data-part="plate"><path d="M150 44H490M150 216H490" stroke="#2f7fe0" stroke-width="12"/></g><path data-part="wire" d="M170 130H470" stroke="var(--or)" stroke-width="5"/><g class="gl">${[210, 270, 330, 390, 450].map(x => `<circle cx="${x}" cy="130" r="13" fill="#b98cff" opacity=".45"/>`).join('')}</g><g class="ep">${dots(44, '#7a5c3e', 4.5)}</g></g>
    <g class="v-las"><g data-part="drum"><circle cx="300" cy="126" r="72" fill="#49b9a0" stroke="var(--draw)" stroke-width="5"/><g class="dc">${[...Array(16)].map((_, i) => `<text text-anchor="middle" x="${300 + 58 * Math.cos(i * 0.3927 - 1.57)}" y="${133 + 58 * Math.sin(i * 0.3927 - 1.57)}" style="fill:#fff;font-size:22px;font-weight:800">−</text>`).join('')}</g></g><path class="ls" d="M480 40L364 96" stroke="#ff2a2a" stroke-width="5"/><g data-part="toner"><rect x="440" y="106" width="110" height="60" rx="8" fill="#39424f" stroke="var(--draw)" stroke-width="4"/><text x="495" y="143" text-anchor="middle" style="fill:#fff;font-size:20px;font-weight:800">حبر</text><path class="tn" d="M372 126A72 72 0 0 1 322 195" fill="none" stroke="#0e0e12" stroke-width="11" stroke-dasharray="7 9"/></g><rect data-part="paper" x="80" y="200" width="480" height="13" fill="#fff" stroke="var(--draw)" stroke-width="3"/><path class="prn" d="M100 206H290" stroke="#0e0e12" stroke-width="5" stroke-dasharray="7 9"/><g data-part="fuser" class="fu"><circle cx="130" cy="180" r="20" fill="#ff7a3a" stroke="var(--draw)" stroke-width="4"/><circle cx="130" cy="232" r="20" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/></g></g>
    <text class="big m1" x="320" y="310" text-anchor="middle"></text><text class="mid m2" x="320" y="350" text-anchor="middle"></text><text class="mid m3" x="320" y="386" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['paint', 'دهان يلتف'], ['esp', 'تنظيف الدخان'], ['las', 'طابعة ليزر']], s.m, v => { s.m = v; }), cc = choice('شحن الدهان', [['1', 'مشحون'], ['0', 'عادي']], s.c, v => { s.c = v; go('paint'); }), cv = slider('جهد المرسب', 'kV', 0, 60, 5, s.v, v => { s.v = +v; go('esp'); }), ck = slider('خطوة الطباعة', '', 1, 5, 1, s.k, v => { s.k = +v; go('las'); });
  return {
    el, controls: [cm, cc, cv, ck],
    set(o) { Object.assign(s, o); cm.set(s.m); cc.set(s.c); cv.set(s.v); ck.set(s.k); },
    frame(dt) {
      t += dt; for (const k of ['paint', 'esp', 'las']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none';
      if (s.m === 'paint') {
        const on = s.c === '1'; $('.co', el).style.strokeDasharray = on ? '' : '150 400'; $('.co', el).setAttribute('transform', 'rotate(155 460 132)');
        el.querySelectorAll('.pp circle').forEach((n, i) => { const q = (t * 0.45 + i / 36) % 1, z = ((i * 13) % 36) / 17.5 - 1; let x, y; if (on) { const g = z * 2.9, ex = 460 - 56 * Math.cos(g), ey = 132 - 56 * Math.sin(g), mx = 300, my = 132 - z * 130, u = 1 - q; x = u * u * 160 + 2 * u * q * mx + q * q * ex; y = u * u * 132 + 2 * u * q * my + q * q * ey; if (Math.abs(g) > 1.6) { const ov = 132 - Math.sign(z) * 78; y += (ov - y) * Math.sin(q * Math.PI) * 0.8; } } else { x = 160 + q * 440; y = 132 + z * 100 * q; if (Math.abs(y - 132) < 50 && x > 402) x = 402; } n.setAttribute('cx', x); n.setAttribute('cy', y); });
        text(el, { '.m1': on ? 'الرذاذ يلتف حول القطعة ويغطي ظهرها' : 'كثير منه يطير هدرًا، والظهر بلا دهان', '.m2': on ? 'القطرات متشابهة الشحنة فتتباعد، والقطعة المؤرضة تجذبها' : 'القطرات تمشي مستقيمة كرصاص صغير', '.m3': 'لذلك لا بد من تأريض القطعة جيدًا' });
      } else if (s.m === 'esp') {
        const e = s.v < 20 ? s.v / 200 : Math.min(0.99, 1 - Math.exp(-(s.v - 14) / 9)); el.querySelectorAll('.ep circle').forEach((n, i) => { const q = (t * 0.16 + i / 44) % 1, x = 20 + q * 600, y0 = 72 + (i * 53) % 116, hit = ((i * 29) % 44) / 44 < e, d = y0 < 130 ? 54 : 206, k = Math.max(0, Math.min(1, (x - 190) / 180)); n.setAttribute('cx', hit ? Math.min(x, 380 + (i % 11) * 8) : x); n.setAttribute('cy', hit ? y0 + (d - y0) * k * k : y0); n.style.opacity = hit && x > 560 ? 0 : 1; }); $('.gl', el).style.opacity = s.v < 20 ? 0 : 0.4 + 0.4 * Math.random();
        text(el, { '.m1': `يلتقط ${Math.round(e * 100)}% من الغبار`, '.m2': s.v < 20 ? 'الجهد لا يكفي ليشحن الهواء حول السلك' : 'السلك يشحن الغبار، واللوحان يجذبانه', '.m3': 'ثم تطرق الألواح فيسقط الغبار في صندوق. أرقام توضيحية' });
      } else {
        const k = s.k; $('.ls', el).style.opacity = k === 2 ? 1 : 0; $('.tn', el).style.opacity = k >= 3 ? 1 : 0; $('.prn', el).style.opacity = k >= 4 ? 1 : 0; $('.fu', el).style.opacity = k === 5 ? 1 : 0.25; el.querySelectorAll('.dc text').forEach((n, i) => { n.style.opacity = k >= 2 && i >= 4 && i <= 7 && i % 2 ? 0 : 1; });
        text(el, { '.m1': ['شحن الأسطوانة كلها بالسالب', 'الليزر يمحو الشحنة حيث الحروف', 'الحبر الجاف يلتصق بمكان الحروف', 'الورقة المشحونة تسحب الحبر', 'حرارة تذيب الحبر فيثبت'][k - 1], '.m2': 'الصورة ترسم بالشحنات أولًا، ثم يكشفها الحبر', '.m3': 'لهذا تخرج الورقة دافئة' });
      }
    },
  };
}
