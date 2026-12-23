// تيار مستمر ومتردد في موصل واحد. القيمة الفعّالة: مستمر يعطي الحرارة نفسها. الزمن مبطّأ 100 مرة.
import { $, $$, choice, fmt, make, slider } from '../ui.js';
import { TAU, ar, curve, put, sin, text } from './kit.js';

const G = { x: 70, y: 300, w: 520, h: 90 }, WIN = 0.06, SLOW = 100, VM = 340;

export default function () {
  const s = { mode: 'ac', v: 230, f: 60 };
  let t = 0;
  const dots = Array.from({ length: 30 }, (_, i) => ({ x: (i * 97) % 520, y: 62 + (i * 37) % 76 }));
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="موصل تتحرك فيه الإلكترونات وتحته منحنى الجهد مع الزمن">
    <g data-part="conductor"><rect class="metal" x="60" y="42" width="520" height="116" rx="20"/><rect class="heat" x="60" y="42" width="520" height="116" rx="20"/></g>
    <g data-part="electrons" class="el">${dots.map(() => '<circle r="6"/>').join('')}</g>
    <g data-part="source"><circle cx="60" cy="100" r="22" class="a"/><circle cx="580" cy="100" r="22" class="b"/><text class="onnavy s1" x="60" y="107" text-anchor="middle"></text><text class="onnavy s2" x="580" y="107" text-anchor="middle"></text></g>
    <g data-part="wave" class="graph"><path class="ax" d="M${G.x} ${G.y - G.h - 14}V${G.y + G.h + 14}M${G.x} ${G.y}H${G.x + G.w + 8}"/><path class="crv"/><circle class="pt" r="7"/><text x="${G.x - 10}" y="${G.y - G.h - 4}" text-anchor="end">V</text></g>
    <g data-part="peak"><path class="gl pk"/><text class="sm pkt" x="590" text-anchor="end"></text></g>
    <g data-part="rms"><path class="rm" stroke="var(--blue)" stroke-width="2.500" stroke-dasharray="10 7"/><text class="sm rmt" x="${G.x + 8}"></text></g>
    <g data-part="wave"><text class="sm per" x="590" y="430" text-anchor="end"></text></g></svg>`);
  const cm = choice('نوع التيار', [['ac', 'متردد AC'], ['dc', 'مستمر DC']], s.mode, v => { s.mode = v; });
  const sv = slider({ label: 'الجهد (الفعّال للمتردد)', min: 12, max: 240, step: 1, value: s.v, unit: 'V' }, v => { s.v = v; });
  const sf = slider({ label: 'التردد', min: 10, max: 120, step: 5, value: s.f, unit: 'Hz' }, v => { s.f = v; });
  const es = $$('.el circle', el);
  return {
    el, controls: [cm, sv, sf],
    set(o) { Object.assign(s, o); cm.set(s.mode); sv.set(s.v); sf.set(s.f); },
    frame(dt) {
      t += dt / SLOW;
      const ac = s.mode === 'ac', pk = ac ? s.v * Math.SQRT2 : s.v, w = TAU * s.f, v = ac ? pk * sin(w * t) : pk, h = G.h / VM;
      // إزاحة الإلكترونات في المتردد حول موضعها، وفي المستمر انجراف دائم
      dots.forEach((d, k) => {
        if (!ac) d.x = (d.x - dt * s.v * 0.35 + 520) % 520;
        const x = 60 + (d.x + (ac ? 24 * s.v / 230 * (60 / s.f) * Math.cos(w * t) : 0) + 520) % 520;
        es[k].setAttribute('cx', Math.max(68, Math.min(572, x)).toFixed(1)); es[k].setAttribute('cy', d.y);
      });
      const pos = v >= 0; $('.a', el).setAttribute('class', 'a ' + (pos ? 'or' : 'nv')); $('.b', el).setAttribute('class', 'b ' + (pos ? 'nv' : 'or'));
      text(el, { '.s1': pos ? '+' : '−', '.s2': pos ? '−' : '+' });
      const sig = `${s.mode}${s.v}|${s.f}`;
      if (el.sig !== sig) {
        el.sig = sig;
        put(el, '.crv', { d: curve(G.x, G.y, G.w, G.h, u => (ac ? pk * sin(w * u * WIN) : pk) / VM, 200) });
        const yp = G.y - pk * h, yr = G.y - s.v * h; $('.pk', el).style.display = ac ? '' : 'none';
        put(el, '.pk', { d: `M${G.x} ${yp}H${G.x + G.w}` }); put(el, '.pkt', { y: yp - 8 }).textContent = ac ? `Vm = ${Math.round(pk)} V` : '';
        put(el, '.rm', { d: `M${G.x} ${yr}H${G.x + G.w}` }); put(el, '.rmt', { y: G.y + G.h + 6 }).textContent = ac ? `Vrms = ${s.v} V` : `V = ${s.v} V`;
        $('.per', el).textContent = ar(ac ? `الدورة ${fmt(1 / s.f, 's')}، الزمن مبطّأ 100 مرة` : 'لا تردد، القيمة ثابتة');
      }
      put(el, '.pt', { cx: G.x + (t % WIN) / WIN * G.w, cy: G.y - (ac ? pk * sin(w * (t % WIN)) : pk) * h });
      $('.heat', el).style.opacity = (s.v / 240) ** 2 * 0.35;
    },
  };
}
