// المستمر: دائرة بطارية ولمبة وتحتها خط الجهد الثابت. المتردد: موصل تهتز فيه الإلكترونات وتحته الموجة، والزمن مبطّأ 100 مرة.
import { $, $$, choice, fmt, make, slider } from '../ui.js';
import { TAU, ar, curve, put, sin, text } from './kit.js';

const G = { x: 70, y: 300, w: 520, h: 90 }, WIN = 0.06, SLOW = 100, VM = 340, BASE = 392;
// مسار الإلكترونات في المستمر: من السالب أسفل البطارية، عبر اللمبة، إلى الموجب أعلاها
const along = d => d < 420 ? [110 + d, 172] : d < 530 ? [530, 592 - d] : [1060 - d, 62];

export default function () {
  const s = { mode: 'dc', v: 24, f: 60 };
  let t = 0, run = 0;
  const dots = Array.from({ length: 30 }, (_, i) => ({ x: (i * 97) % 520, y: 62 + (i * 37) % 76 }));
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="حركة الإلكترونات في التيار المستمر والمتردد، وتحتها منحنى الجهد مع الزمن">
    <g class="acg"><g data-part="conductor"><rect class="metal" x="60" y="42" width="520" height="116" rx="20"/><rect class="heat" x="60" y="42" width="520" height="116" rx="20"/></g>
    <g data-part="electrons" class="el">${dots.map(() => '<circle r="6"/>').join('')}</g>
    <g data-part="source"><circle cx="60" cy="100" r="22" class="a"/><circle cx="580" cy="100" r="22" class="b"/><text class="onnavy s1" x="60" y="107" text-anchor="middle"></text><text class="onnavy s2" x="580" y="107" text-anchor="middle"></text></g></g>
    <g class="dcg"><g data-part="conductor"><path d="M110 86V62H530V172H110V148" fill="none" stroke="#c98a4b" stroke-width="18" stroke-linejoin="round"/></g>
    <g data-part="electrons" class="el2">${Array.from({ length: 19 }, () => '<circle r="6" fill="#6db3ff" stroke="#0b1424"/>').join('')}</g>
    <g data-part="source"><rect x="99" y="75" width="22" height="12" rx="2" class="or"/><rect x="82" y="84" width="56" height="66" rx="7" class="nv"/><rect x="82" y="84" width="56" height="26" rx="7" class="or"/><text class="onnavy" x="110" y="104" text-anchor="middle">+</text><text class="onnavy" x="110" y="142" text-anchor="middle">−</text></g>
    <circle class="glow" cx="530" cy="117" r="48" fill="#ffc93c"/><circle cx="530" cy="117" r="29" fill="#5b6472" stroke="var(--draw)" stroke-width="2.500"/><circle class="bulb" cx="530" cy="117" r="28" fill="#ffe28a"/><path d="M512 129l9-22 9 18 9-18 9 22" fill="none" stroke="#7a4b00" stroke-width="3"/>
    <path d="M200 28H440M426 19l15 9-15 9" fill="none" stroke="var(--or)" stroke-width="4"/><path d="M200 208H440M426 199l15 9-15 9" fill="none" stroke="#6db3ff" stroke-width="4"/>
    <text class="dcl" x="315" y="102" text-anchor="middle">التيار: يخرج من الموجب</text><text class="dcl" x="315" y="150" text-anchor="middle">الإلكترونات: تخرج من السالب</text></g>
    <g data-part="wave" class="graph"><path class="ax"/><path class="crv"/><circle class="pt" r="7"/><text x="${G.x - 10}" y="${G.y - G.h - 4}" text-anchor="end" class="yv">V</text><text class="dcl flat" x="330" text-anchor="middle">خط مستقيم: الجهد لا يتغير</text><text class="dcl tm" x="590" y="424" text-anchor="end">الزمن</text></g>
    <g data-part="peak"><path class="gl pk"/><text class="sm pkt" x="590" text-anchor="end"></text></g>
    <g data-part="rms"><path class="rm" stroke="var(--blue)" stroke-width="2.500" stroke-dasharray="10 7"/><text class="sm rmt" x="${G.x + 8}"></text></g>
    <g data-part="wave"><text class="sm per" x="590" y="430" text-anchor="end"></text></g></svg>`);
  const sv = slider({ label: 'الجهد (الفعّال للمتردد)', min: 12, max: 240, step: 1, value: s.v, unit: 'V' }, v => { s.v = v; });
  const sf = slider({ label: 'التردد', min: 10, max: 120, step: 5, value: s.f, unit: 'Hz' }, v => { s.f = v; });
  const cm = choice('نوع التيار', [['dc', 'مستمر DC'], ['ac', 'متردد AC']], s.mode, v => { s.mode = v; s.v = v === 'ac' ? 230 : 24; sv.set(s.v); });
  const es = $$('.el circle', el), e2 = $$('.el2 circle', el), show = (q, on) => { $(q, el).style.display = on ? '' : 'none'; };
  return {
    el, controls: [cm, sv, sf],
    set(o) { Object.assign(s, o); cm.set(s.mode); sv.set(s.v); sf.set(s.f); },
    frame(dt) {
      t += dt / SLOW;
      const ac = s.mode === 'ac', pk = ac ? s.v * Math.SQRT2 : s.v, w = TAU * s.f, v = ac ? pk * sin(w * t) : pk;
      // في المستمر يتغير مقياس الرسم مع الجهد حتى يبقى الخط واضحًا عند 12 فولت
      const y0 = ac ? G.y : BASE, h = ac ? G.h / VM : 110 / [30, 60, 120, 240].find(x => s.v <= x);
      if (ac) {
        dots.forEach((d, k) => {
          const x = 60 + (d.x + 24 * s.v / 230 * (60 / s.f) * Math.cos(w * t) + 520) % 520;
          es[k].setAttribute('cx', Math.max(68, Math.min(572, x)).toFixed(1)); es[k].setAttribute('cy', d.y);
        });
        const pos = v >= 0; $('.a', el).setAttribute('class', 'a ' + (pos ? 'or' : 'nv')); $('.b', el).setAttribute('class', 'b ' + (pos ? 'nv' : 'or'));
        text(el, { '.s1': pos ? '+' : '−', '.s2': pos ? '−' : '+' });
      } else {
        run = (run + dt * (20 + s.v * 0.5)) % 50;
        e2.forEach((c, k) => { const [x, y] = along(run + k * 50); c.setAttribute('cx', x.toFixed(1)); c.setAttribute('cy', y.toFixed(1)); });
      }
      const sig = `${s.mode}${s.v}|${s.f}`;
      if (el.sig !== sig) {
        el.sig = sig;
        for (const q of ['.acg', '.pk', '.rm']) show(q, ac);
        for (const q of ['.dcg', '.tm', '.flat']) show(q, !ac);
        sf.style.display = ac ? '' : 'none';
        put(el, '.ax', { d: ac ? `M${G.x} ${G.y - G.h - 14}V${G.y + G.h + 14}M${G.x} ${G.y}H${G.x + G.w + 8}` : `M${G.x} 252V${BASE}H${G.x + G.w + 8}` });
        put(el, '.yv', { y: ac ? G.y - G.h - 4 : 268 });
        put(el, '.crv', { d: ac ? curve(G.x, G.y, G.w, G.h, u => pk * sin(w * u * WIN) / VM, 200) : `M${G.x} ${y0 - pk * h}H${G.x + G.w}` });
        const yp = y0 - pk * h, yr = y0 - s.v * h;
        put(el, '.pk', { d: `M${G.x} ${yp}H${G.x + G.w}` }); put(el, '.pkt', { y: yp - 8 }).textContent = ac ? `Vm = ${Math.round(pk)} V` : '';
        put(el, '.rm', { d: `M${G.x} ${yr}H${G.x + G.w}` }); put(el, '.rmt', { y: ac ? G.y + G.h + 6 : yr - 12 }).textContent = ac ? `Vrms = ${s.v} V` : `V = ${s.v} V`;
        put(el, '.flat', { y: yr + 32 });
        $('.glow', el).style.opacity = Math.min(0.7, 0.1 + s.v / 300); $('.bulb', el).style.opacity = Math.min(1, 0.3 + s.v / 130);
        $('.per', el).textContent = ac ? ar(`الدورة ${fmt(1 / s.f, 's')}، الزمن مبطّأ 100 مرة`) : '';
      }
      put(el, '.pt', { cx: G.x + (t % WIN) / WIN * G.w, cy: y0 - (ac ? pk * sin(w * (t % WIN)) : pk) * h });
      $('.heat', el).style.opacity = (s.v / 240) ** 2 * 0.35;
    },
  };
}
