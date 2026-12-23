// شحن الجسم بالمشي على السجاد: الهواء الجاف يبقي الشحنة والرطب يسربها. القيم تقريبية من جداول ESD Association.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const MAX = { dry: 20000, mid: 7000, wet: 1500 }, CAP = 100e-12;
export default function () {
  const s = { air: 'dry', walk: true, touch: false };
  let t = 0, v = 0, spark = 0, last = 0;
  const el = board('شخص يمشي على سجادة فيشحن جسمه ثم يلمس مقبض باب', `
    <g data-part="carpet"><rect x="20" y="318" width="420" height="22" fill="#b0563c" stroke="var(--draw)"/><path d="M20 340v8M50 340v8M80 340v8M110 340v8M140 340v8M170 340v8M200 340v8M230 340v8M260 340v8M290 340v8M320 340v8M350 340v8M380 340v8M410 340v8M440 340v8" stroke="#b0563c" stroke-width="3"/></g>
    <g class="man" data-part="body"><circle cx="0" cy="-186" r="26" fill="#c98f68" stroke="var(--draw)"/><path d="M-26 -154H26L20 -72H-20z" fill="light-dark(#3b6fd0,#4a7fd0)" stroke="var(--draw)"/><path class="lg" stroke="var(--draw)" stroke-width="15"/><path class="hand" stroke="#c98f68" stroke-width="12"/></g>
    <g data-part="charge" class="ch"></g>
    <g data-part="handle"><rect x="520" y="70" width="96" height="270" fill="#a87546" stroke="var(--draw)" stroke-width="3"/><path d="M536 206H500" stroke="var(--steel)" stroke-width="14"/><circle class="steel" cx="540" cy="206" r="12"/></g>
    <g data-part="spark"><path class="sp" d="M470 192L480 206L474 206L492 216" stroke="#ffd23a" stroke-width="6"/><circle class="sg" cx="482" cy="205" r="26" fill="#ffd23a"/></g>
    <g data-part="meter"><rect class="lcd" x="20" y="24" width="170" height="54" rx="6"/><text class="vv" x="105" y="60" text-anchor="middle" style="fill:#10233f;font-weight:700"></text><text class="sm" x="204" y="48">جهد الجسم</text><text class="sm ej" x="204" y="74"></text></g>
    <text class="mid st" x="20" y="386"></text><text class="mid s2" x="20" y="418"></text>`);
  const ca = choice('الهواء', [['dry', 'جاف'], ['mid', 'معتدل'], ['wet', 'رطب']], s.air, x => { s.air = x; }), cw = choice('الحركة', [[true, 'يمشي'], [false, 'واقف']], s.walk, x => { s.walk = x === 'true'; if (s.walk) { s.touch = false; ct.set(false); } }), ct = choice('المقبض', [[false, 'بعيد'], [true, 'المسه']], s.touch, x => { s.touch = x === 'true'; if (s.touch) { s.walk = false; cw.set(false); } });
  return {
    el, controls: [ca, cw, ct],
    set(o) { Object.assign(s, o); if (o.v0 != null) v = o.v0; ca.set(s.air); cw.set(s.walk); ct.set(s.touch); },
    frame(dt) {
      t += dt; const M = MAX[s.air]; if (s.touch && v > 50) { last = v; spark = 1; v = 0; }
      if (s.walk) v += (M - v) * Math.min(1, dt * 0.5); else v *= Math.exp(-dt * (s.air === 'wet' ? 0.6 : s.air === 'mid' ? 0.1 : 0.02));
      spark = Math.max(0, spark - dt * 1.4); const x = s.touch ? 400 : s.walk ? 200 + 120 * Math.sin(t * 0.7) : 200, g = s.walk ? Math.sin(t * 6) * 20 : 8;
      put(el, '.man', { transform: `translate(${x.toFixed(1)} 316)` }); put(el, '.lg', { d: `M-8 -72L${-g} -8M8 -72L${g} -8` }); put(el, '.hand', { d: s.touch ? 'M20 -140L70 -112' : 'M20 -140L34 -92' });
      const n = Math.round(Math.min(1, v / 20000) * 14); $('.ch', el).innerHTML = Array.from({ length: n }, (_, k) => `<text x="${(x - 34 + k % 2 * 68).toFixed(0)}" y="${130 + (k >> 1) * 24}" text-anchor="middle" style="fill:var(--blue);font-weight:700">−</text>`).join('');
      $('.sp', el).style.opacity = spark; $('.sg', el).style.opacity = spark * 0.5;
      text(el, { '.vv': `${Math.round(v / 50) * 50} V`, '.ej': `الطاقة: ${(CAP * v * v / 2 * 1000).toFixed(1)} mJ`, '.st': spark > 0 || s.touch && last ? `شرارة من ${(last / 1000).toFixed(1)} kV خلال أقل من ميكروثانية` : v > 3000 ? 'لو لمست معدنًا الآن لأحسست بالوخزة' : v > 100 ? 'لا تحس به، لكنه قد يتلف قطعة إلكترونية' : 'لا شحنة تُذكر', '.s2': s.air === 'wet' ? 'الرطوبة تسرب الشحنة قبل أن تتجمع' : '' });
    },
  };
}
