// الكلامب يقيس محصلة التيار المار داخل الفك: سلك واحد، كابل كامل، أو سلك ملفوف مرتين.
import { $, choice, fmt, make, slider } from '../ui.js';
import { flow, sin, text } from './kit.js';

export default function () {
  const s = { i: 8, leak: 0, wrap: 'one' };
  let t = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="جهاز كلامب يحيط بموصل ويعرض تياره">
    <g data-part="jaw"><path fill="none" stroke="var(--navy)" stroke-width="34" d="M160 268A92 92 0 1 1 232 268"/><path fill="none" stroke="var(--steel)" stroke-width="10" d="M160 268A92 92 0 1 1 232 268"/></g>
    <g data-part="field"><g class="fd" fill="none" stroke="var(--blue)" stroke-width="3" stroke-dasharray="12 9"><circle cx="196" cy="182" r="34"/><circle cx="196" cy="182" r="52"/></g></g>
    <g data-part="conductor"><g class="w1"><path stroke="var(--copper)" stroke-width="12" stroke-linecap="round" d="M196 8V340"/><path class="wire dotflow ci" d="M196 8V340"/></g>
      <g class="w2"><path fill="none" stroke="var(--copper)" stroke-width="12" stroke-linecap="round" d="M184 8V220Q184 330 330 330T360 60Q360 30 280 40T208 120V340"/><path class="wire dotflow ci" d="M184 8V220Q184 330 330 330T360 60Q360 30 280 40T208 120V340"/></g>
      <g class="w3"><rect x="172" y="4" width="48" height="340" rx="14" fill="var(--steel)"/><path stroke="var(--copper)" stroke-width="10" d="M185 8V340"/><path stroke="var(--blue)" stroke-width="10" d="M207 8V340"/><path class="wire dotflow ci" d="M185 8V340M207 340V8"/></g></g>
    <g data-part="body"><rect class="frame" x="430" y="70" width="180" height="300" rx="20"/><path fill="none" stroke="var(--navy)" stroke-width="12" d="M430 250H290"/></g>
    <g data-part="display"><rect class="lcd" x="450" y="96" width="140" height="74" rx="5"/><text class="lc" x="520" y="144" text-anchor="middle" style="fill:#10233f;font-size:26px;font-weight:600"></text><text class="onnavy" x="520" y="208" text-anchor="middle">A ~ True RMS</text><circle fill="var(--steel)" cx="520" cy="280" r="44"/><path stroke="var(--or)" stroke-width="7" d="M520 280V244"/></g>
    <text class="mid st" x="20" y="392"></text><text class="mid rl" x="20" y="424"></text></svg>`);
  const cw = choice('داخل الفك', [['one', 'سلك واحد'], ['all', 'الكابل كاملًا'], ['two', 'لفتان']], s.wrap, v => { s.wrap = v; });
  const si = slider({ label: 'تيار الحمل', min: 0, max: 40, step: 0.5, value: s.i, unit: 'A' }, v => { s.i = v; });
  const sl = slider({ label: 'تيار التسرب', min: 0, max: 100, step: 5, value: s.leak, format: v => v + ' mA' }, v => { s.leak = v; });
  return {
    el, controls: [cw, si, sl],
    set(o) { Object.assign(s, o); cw.set(s.wrap); si.set(s.i); sl.set(s.leak); },
    frame(dt) {
      t += dt; const r = s.wrap === 'all' ? s.leak / 1000 : (s.i + s.leak / 1000) * (s.wrap === 'two' ? 2 : 1);
      for (const [c, k] of [['w1', 'one'], ['w2', 'two'], ['w3', 'all']]) $('.' + c, el).style.display = s.wrap === k ? '' : 'none';
      const w = sin(t * 4); $('.fd', el).style.opacity = (Math.min(1, r / 12 + (r > 0 ? 0.08 : 0)) * (0.35 + 0.65 * Math.abs(w))).toFixed(2); $('.fd', el).style.strokeDashoffset = (w * 40).toFixed(1);
      flow(el, w * 30, s.i > 0);
      text(el, { '.lc': r < 1 ? r.toFixed(3) : r.toFixed(1), '.st': { one: 'القراءة = تيار السلك', all: s.leak ? 'الباقي هو التسرب إلى الأرض' : 'الذهاب والإياب يلغي كل منهما الآخر', two: 'اقسم القراءة على 2' }[s.wrap], '.rl': 'التيار الفعلي: ' + fmt(s.i, 'A') });
    },
  };
}
