// كابلات الاتصال: زوج مجدول ومحوري وليف ضوئي أمام ضجيج ومسافة وانحناء.
import { $, choice, slider } from '../ui.js';
import { board, curve, put, sin, text, TAU } from './kit.js';

export default function () {
  const s = { m: 'utp', n: '1', km: 10, b: 'ok' }; let t = 0;
  const el = board('ثلاثة كابلات اتصال وما يفسد الإشارة فيها', `
    <g class="v-cu"><g data-part="noise"><path class="nz" stroke="var(--bad)" stroke-width="3" fill="none"/></g><g data-part="pair"><path class="p1" stroke="var(--or)" stroke-width="7" fill="none"/><path class="p2" stroke="var(--blue)" stroke-width="7" fill="none"/></g><g data-part="coax"><path d="M40 104H380M40 156H380" stroke="var(--steel)" stroke-width="12" stroke-dasharray="14 5"/><path d="M40 130H400" stroke="#c98a4b" stroke-width="10"/></g></g>
    <g class="v-fo"><g data-part="fiber"><path class="cl" stroke="color-mix(in srgb,var(--blue) 30%,var(--sheet))" stroke-width="64" fill="none"/><path class="ck" stroke="var(--sheet)" stroke-width="34" fill="none"/></g><path data-part="light" class="ry" stroke="var(--bad)" stroke-width="4" fill="none"/><path class="lk" stroke="var(--bad)" stroke-width="4" fill="none"/></g>
    <g data-part="rx"><rect x="430" y="60" width="180" height="130" rx="12" fill="var(--screen,#10243d)" stroke="var(--draw)" stroke-width="4"/><path class="rxw" stroke="#6fe3a8" stroke-width="4" fill="none"/></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الكابل', [['flat', 'سلكان متوازيان'], ['utp', 'زوج مجدول'], ['coax', 'محوري'], ['fo', 'ليف ضوئي']], s.m, v => { s.m = v; }), cn = choice('محرك قريب', [['0', 'متوقف'], ['1', 'يعمل']], s.n, v => { s.n = v; }), ck = slider('طول الليف', 'km', 1, 120, 1, s.km, v => { s.km = +v; go('fo'); }), cb = choice('الليف', [['ok', 'ممدود'], ['bend', 'منثنٍ بشدة']], s.b, v => { s.b = v; go('fo'); });
  return {
    el, controls: [cm, cn, ck, cb],
    set(o) { Object.assign(s, o); cm.set(s.m); cn.set(s.n); ck.set(s.km); cb.set(s.b); },
    frame(dt) {
      t += dt; const fo = s.m === 'fo', N = s.n === '1'; let bad = false, noise = 0, amp = 1; $('.v-cu', el).style.display = fo ? 'none' : ''; $('.v-fo', el).style.display = fo ? '' : 'none';
      if (!fo) {
        const tw = s.m === 'utp', cx = s.m === 'coax'; $('[data-part=pair]', el).style.display = cx ? 'none' : ''; $('[data-part=coax]', el).style.display = cx ? '' : 'none'; noise = N ? { flat: 0.55, utp: 0.06, coax: 0.04 }[s.m] : 0; bad = noise > 0.3;
        const w = f => curve(40, 130, 370, 20, f, 80); put(el, '.p1', { d: tw ? w(x => sin(x * TAU * 5)) : 'M40 116H410' }); put(el, '.p2', { d: tw ? w(x => -sin(x * TAU * 5)) : 'M40 144H410' }); put(el, '.nz', { d: N ? curve(60, 52, 320, 18, x => sin(x * 40 + t * 20) * sin(x * Math.PI), 80) : 'M0 0' });
        text(el, { '.m1': bad ? 'الضجيج أفسد الإشارة' : N ? 'الضجيج موجود والإشارة نظيفة' : 'لا ضجيج الآن', '.m2': { flat: 'السلك الأقرب إلى المحرك يلتقط أكثر من أخيه', utp: 'يتبادل السلكان الموضع، فيلتقطان القدر نفسه ويُطرح', coax: 'شبك معدني يحيط بالسلك ويصد الضجيج' }[s.m], '.m3': { flat: 'شغّل المحرك القريب لترى الفرق', utp: 'كابل الشبكة: حتى 100 m للوصلة', coax: 'كابل الهوائي والقمر الصناعي' }[s.m] });
      } else {
        const B = s.b === 'bend', loss = s.km * 0.25 + (B ? 14 : 0); amp = 10 ** (-loss / 10); bad = loss > 28; const d = B ? 'M40 90H230Q330 90 330 190V250' : 'M40 130H420'; put(el, '.cl', { d }); put(el, '.ck', { d });
        let r = ''; const n = B ? 5 : 10; for (let i = 0; i <= n; i++) r += `${i ? 'L' : 'M'}${40 + i * 38} ${(B ? 90 : 130) + (i % 2 ? 14 : -14)}`; put(el, '.ry', { d: r + (B ? 'L300 100L322 140L316 180L340 220L328 250' : ''), 'stroke-dasharray': '16 7', 'stroke-dashoffset': (-t * 70 % 23).toFixed(1) }); put(el, '.lk', { d: B ? 'M296 96L372 60M320 132L396 128' : 'M0 0', 'stroke-dasharray': '10 8' });
        text(el, { '.m1': bad ? 'الضوء أضعف من أن يُقرأ' : B ? 'يتسرب الضوء عند الانثناء' : `الفقد ${loss.toFixed(1)} dB`, '.m2': N ? 'المحرك لا يؤثر: في الليف ضوء لا كهرباء' : 'الضوء ينعكس داخل القلب انعكاسًا كليًا', '.m3': 'ليف أحادي النمط: نحو 0.25 dB لكل كيلومتر' });
      }
      put(el, '.rxw', { d: curve(446, 125, 148, 44, x => { const q = Math.floor(x * 6 + t * 1.5) % 3 ? 1 : -1; return q * Math.max(0.03, amp) * 0.8 + noise * sin(x * 90 + t * 40) * sin(x * 23 + t * 7); }, 120) }); $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
    },
  };
}
