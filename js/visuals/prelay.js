// مرحل مراقبة الأطوار: ثلاثة أطوار تدخل، فإن كانت سليمة أغلق تماسه وعمل المحرك في الاتجاه الصحيح.
import { $, choice } from '../ui.js';
import { board, curve, put, sin, TAU, text } from './kit.js';

const C = ['#8a4b1f', '#2b3440', '#8b95a3'], F = { ok: ['سليم', 'موجودة ومرتبة ومتساوية', [1, 1, 1], [0, 1, 2]], seq: ['ترتيب معكوس', 'يدور المحرك إلى الخلف', [1, 1, 1], [0, 2, 1]], loss: ['طور مفقود', 'يسخن المحرك ويحترق', [1, 1, 0], [0, 1, 2]], low: ['عدم توازن', 'طور أضعف من غيره', [1, 0.7, 1], [0, 1, 2]] };
export default function () {
  const s = { f: 'ok', r: 'on' }; let t = 0, held = 0, bad = false, a = 0, v = 0, heat = 0;
  const el = board('ثلاثة أطوار ومرحل مراقبة وكونتاكتور ومحرك', `
    <g data-part="phases">${[0, 1, 2].map(i => `<text class="mid" x="22" y="${62 + i * 52}">L${i + 1}</text><path class="w${i}" style="stroke-width:4;stroke:light-dark(${C[i]},${['#d08a52', '#e6edf6', '#9fb0c4'][i]})"/>`).join('')}<path d="M54 26V178" stroke="var(--draw)" stroke-width="2"/></g>
    <g data-part="wires">${[0, 1, 2].map(i => `<path class="wire" d="M250 ${56 + i * 52}H${520 + i * 24}V210M${280 + i * 22} ${56 + i * 52}V212"/><circle class="term" cx="${280 + i * 22}" cy="${56 + i * 52}" r="5"/>`).join('')}</g>
    <g data-part="relay"><rect x="256" y="212" width="112" height="132" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/>${['g', 'y', 'r'].map((c, i) => `<circle class="pl-${c}" cx="${284 + i * 28}" cy="236" r="8" stroke="var(--draw)" stroke-width="2"/>`).join('')}<text class="mid" x="312" y="276" text-anchor="middle">3~</text><path d="M286 312H298M326 312H338" stroke="var(--draw)" stroke-width="3"/><path class="rc" stroke-width="5"/><text x="312" y="370" text-anchor="middle">المرحل</text></g>
    <g data-part="contactor"><path class="wire" d="M368 312H420"/><rect x="420" y="292" width="60" height="40" rx="4" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><text x="450" y="318" text-anchor="middle" style="fill:#10233f">K1</text><path d="M480 312H498M498 312V226H506" stroke="var(--draw)" stroke-width="2" stroke-dasharray="5 5"/>${[0, 1, 2].map(i => `<path class="k${i}" stroke-width="5"/><circle class="term" cx="${520 + i * 24}" cy="210" r="4"/><circle class="term" cx="${520 + i * 24}" cy="244" r="4"/><path class="wire" d="M${520 + i * 24} 244V290"/>`).join('')}</g>
    <g data-part="motor"><circle class="mb" cx="544" cy="340" r="52" stroke="var(--draw)" stroke-width="4"/><g class="rt">${[0, 60, 120].map(d => `<path d="M-32 0H32" transform="rotate(${d})" stroke="var(--draw)" stroke-width="6"/>`).join('')}<circle r="10" fill="var(--or)"/><circle cx="26" r="6" fill="var(--or)"/></g></g>
    <text class="big m1" x="136" y="256" text-anchor="middle"></text><text class="m2" x="126" y="292" text-anchor="middle"></text><text class="mid m3" x="200" y="420" text-anchor="middle"></text><text class="mid m4" x="544" y="424" text-anchor="middle"></text>`);
  const cf = choice('المصدر', Object.entries(F).map(([k, x]) => [k, x[0]]), s.f, x => { s.f = x; held = 0; heat = 0; }), cr = choice('المرحل', [['on', 'مركّب'], ['off', 'بلا مرحل']], s.r, x => { s.r = x; held = 0; heat = 0; });
  return {
    el, controls: [cf, cr],
    set(o) { Object.assign(s, o); cf.set(s.f); cr.set(s.r); held = 0; heat = 0; },
    frame(dt) {
      t += dt; held += dt; const f = F[s.f], ok = s.f === 'ok', trip = !ok && held > 0.8, run = s.r === 'off' || !trip; bad = !ok && run && s.r === 'off';
      for (let i = 0; i < 3; i++) put(el, '.w' + i, { d: curve(58, 56 + i * 52, 192, 20 * f[2][i], p => sin(p * TAU * 2 - t * 5 - f[3][i] * TAU / 3)) });
      const to = !run ? 0 : bad && s.f === 'seq' ? -6 : bad && s.f === 'loss' ? 3.4 : 6; v += (to - v) * Math.min(1, dt * 2.5); a = (a + v * dt * 40) % 360; put(el, '.rt', { transform: `translate(544 340) rotate(${a.toFixed(1)})` });
      heat = Math.min(1, heat + (bad && s.f !== 'seq' ? dt * (s.f === 'loss' ? 0.35 : 0.15) : 0)); $('.mb', el).style.fill = `color-mix(in srgb,var(--bad) ${Math.round(heat * 75)}%,var(--steel))`;
      const c = s.r === 'on' && run; put(el, '.rc', { d: c || s.r === 'off' ? 'M298 312H326' : 'M298 312L324 296' }); $('.rc', el).style.stroke = run ? 'var(--or)' : 'var(--draw)';
      for (let i = 0; i < 3; i++) { const x = 520 + i * 24; put(el, '.k' + i, { d: run ? `M${x} 210V244` : `M${x} 244L${x - 13} 216` }); $('.k' + i, el).style.stroke = run ? 'var(--or)' : 'var(--draw)'; }
      $('[data-part="relay"]', el).style.opacity = s.r === 'on' ? 1 : 0.28; $('.pl-g', el).style.fill = s.r === 'on' && ok ? '#35e07a' : 'var(--sheet)'; $('.pl-y', el).style.fill = s.r === 'on' && !ok && !trip ? '#ffc52e' : 'var(--sheet)'; $('.pl-r', el).style.fill = s.r === 'on' && trip ? '#ff4a3a' : 'var(--sheet)';
      text(el, { '.m1': f[0], '.m2': f[1], '.m3': s.r === 'off' ? (ok ? 'لا حماية، والحظ يعمل الآن' : 'لا أحد يمنع المحرك') : ok ? 'التماس مغلق فيُسمح بالتشغيل' : trip ? 'فصل المرحل قبل الضرر' : 'ينتظر لحظة ليتأكد', '.m4': !run ? 'واقف وسليم' : bad ? (s.f === 'seq' ? 'يدور بالعكس' : heat > 0.6 ? 'يسخن بشدة' : 'يسخن') : 'يدور صحيحًا' });
    },
  };
}
