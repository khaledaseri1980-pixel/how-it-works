// مريض اسمه الجهد: هبوط وارتفاع وانقطاع ووميض، ثم عدم اتزان الأطوار الثلاثة.
import { $, choice, slider } from '../ui.js';
import { board, lamp, put, sin, TAU, text } from './kit.js';

const EV = { ok: [100, 0], sag: [60, 14], swell: [130, 10], cut: [0, 20], flick: [90, 0] };
export default function () {
  const s = { e: 'sag', v: 60, n: 14, u: 2 }; let t = 0;
  const el = board('محلل جودة القدرة يعرض هبوط الجهد وارتفاعه', `
    <g class="v-w"><g data-part="scr"><rect x="24" y="24" width="470" height="236" rx="12" fill="#10233f"/><path d="M34 142H484" stroke="#2a4368" stroke-width="2"/><path class="hi" d="M34 53H484" stroke="#5ff0a0" stroke-width="1.5" stroke-dasharray="6 6"/><path class="wv" stroke="#ffd23d" stroke-width="3"/></g><g data-part="rms"><path class="rm" stroke="#5ff0a0" stroke-width="5"/></g><g data-part="lamp" class="lm">${lamp(560, 82, 'lx', 26)}</g><g data-part="pc"><rect class="pc" x="524" y="160" width="74" height="50" rx="6" stroke="var(--draw)" stroke-width="4"/><path d="M561 210V226M540 226H582" stroke="var(--draw)" stroke-width="4"/></g></g>
    <g class="v-u"><g data-part="bars">${[0, 1, 2].map(i => `<rect class="b${i}" x="${50 + i * 86}" width="54" stroke="var(--draw)" stroke-width="3" fill="${['var(--bad)', '#f2b632', 'var(--blue)'][i]}"/><text class="mid n${i}" x="${77 + i * 86}" y="256" text-anchor="middle"></text>`).join('')}<path d="M36 74H308" stroke="var(--draw)" stroke-width="2" stroke-dasharray="6 6"/></g><g data-part="motor"><rect class="mt" x="390" y="80" width="170" height="124" rx="20" stroke="var(--draw)" stroke-width="5"/><path d="M560 142H606M410 204V226H540V204M420 96V190M446 96V190M472 96V190M498 96V190M524 96V190" stroke="var(--draw)" stroke-width="4"/><text class="mid mh" x="475" y="62" text-anchor="middle"></text></g></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const ce = choice('الحدث', [['ok', 'سليم'], ['sag', 'هبوط'], ['swell', 'ارتفاع'], ['cut', 'انقطاع'], ['flick', 'وميض'], ['unb', 'عدم اتزان']], s.e, v => { s.e = v; if (EV[v]) { [s.v, s.n] = EV[v]; cv.set(s.v); } }), cv = slider('الجهد الباقي', '%', 0, 180, 5, s.v, v => { s.v = +v; s.e = s.v < 10 ? 'cut' : s.v <= 90 ? 'sag' : s.v >= 110 ? 'swell' : 'ok'; s.n = s.n || 14; ce.set(s.e); }), cu = slider('عدم الاتزان', '%', 0, 5, 0.5, s.u, v => { s.u = +v; s.e = 'unb'; ce.set('unb'); });
  return {
    el, controls: [ce, cv, cu],
    set(o) { Object.assign(s, o); if (EV[s.e] && o.v === undefined) [s.v, s.n] = EV[s.e]; ce.set(s.e); cv.set(s.v); cu.set(s.u); },
    frame(dt) {
      t += dt; const u = s.e === 'unb'; $('.v-w', el).style.display = u ? 'none' : ''; $('.v-u', el).style.display = u ? '' : 'none';
      if (u) {
        const V = [400 * (1 + s.u / 100), 400, 400 * (1 - s.u / 100)], h = Math.min(1, 2 * s.u * s.u / 40); V.forEach((v, i) => { const H = 160 + (v - 400) * 3; put(el, '.b' + i, { y: 234 - H, height: H }); text(el, { ['.n' + i]: `${v.toFixed(0)} V` }); });
        $('.mt', el).style.fill = `color-mix(in srgb,var(--bad) ${(h * 80).toFixed(0)}%,var(--steel))`; text(el, { '.mh': s.u ? `${(2 * s.u * s.u).toFixed(s.u % 1 ? 1 : 0)}% حرارة زائدة` : 'حرارة عادية', '.m1': s.u <= 1 ? 'اتزان مقبول' : 'المحرك يسخن', '.m2': 'فرق صغير في الجهد يصنع فرقًا أكبر بأضعاف في التيار', '.m3': s.u > 1 ? 'وزّع الأحمال أحادية الطور، وابحث عن طور ضعيف' : 'الحد الموصى به عند المحرك: 1 بالمئة' }); $('.m1', el).style.fill = s.u > 1 ? 'var(--bad)' : '';
        return;
      }
      const N = 24, a = 5, A = c => s.e === 'flick' ? 0.94 + 0.08 * sin(c * TAU / 5) : s.n && c >= a && c < a + s.n ? s.v / 100 : 1; let w = '', r = '';
      for (let i = 0; i <= 480; i++) { const c = i / 480 * N, y = Math.max(-1.28, Math.min(1.28, A(c) * sin(c * TAU))); w += `${i ? 'L' : 'M'}${(34 + i * 0.9375).toFixed(1)} ${(142 - y * 80).toFixed(1)}`; } for (let c = 0; c < N; c += 0.5) r += `${c ? 'L' : 'M'}${34 + c * 18.75} ${(142 - Math.min(1.28, A(c)) * 80).toFixed(1)}`;
      put(el, '.wv', { d: w }); put(el, '.rm', { d: r }); const c = (t * 5) % N, z = A(c), L = $('.lx .glow', el); if (L) L.style.opacity = Math.min(1, 0.55 * z ** 3); $('.pc', el).style.fill = z < 0.7 ? '#23324a' : z > 1.2 ? 'var(--bad)' : '#8fd0ff';
      text(el, { '.m1': { ok: 'موجة سليمة', sag: `هبوط: بقي ${s.v}%`, swell: `ارتفاع: وصل ${s.v}%`, cut: 'انقطاع قصير', flick: 'وميض: هبوط صغير يتكرر' }[s.e], '.m2': { ok: 'الجهد بين 90 و110 بالمئة من قيمته', sag: 'بين 10 و90 بالمئة، من نصف دورة إلى دقيقة', swell: 'أكثر من 110 بالمئة، من نصف دورة إلى دقيقة', cut: 'أقل من 10 بالمئة', flick: 'يزعج العين قبل أن يؤذي جهازًا' }[s.e], '.m3': { ok: '', sag: 'أشهر سبب: محرك كبير يبدأ، أو قصر بعيد على الشبكة', swell: 'أشهر سبب: حمل كبير فصل فجأة، أو نيوترال مرتخٍ', cut: 'الحاسوب ينطفئ والكونتاكتور يفتح', flick: 'أشهر سبب: لحام أو فرن قوس قريب' }[s.e] }); $('.m1', el).style.fill = '';
    },
  };
}
