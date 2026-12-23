// حلقة 4–20 mA: حساس ضغط 0–10 bar، والمتحكم يقيس الجهد على 250Ω.
import { $, choice, fmt, make, slider } from '../ui.js';
import { flow, put, text } from './kit.js';

export default function () {
  const s = { p: 5, wire: 'ok' };
  let t = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="حساس ضغط ومرسل وحلقة تيار ومدخل متحكم">
    <g data-part="process"><path class="steel" d="M20 300h200v44H20z"/><rect class="water" x="20" y="308" width="200" height="28"/><g class="press" fill="var(--blue)"></g><path class="steel" d="M108 262h24v40h-24z"/><text class="sm" x="120" y="374" text-anchor="middle">خط الضغط</text></g>
    <g data-part="element"><path class="steel lt" d="M84 214h72v48H84z"/><path class="dia" stroke="var(--or)" stroke-width="4"/></g>
    <g data-part="transmitter"><rect class="frame" x="62" y="104" width="116" height="110" rx="10"/><rect class="lcd" x="78" y="120" width="84" height="38" rx="3"/><text class="lc" x="120" y="146" text-anchor="middle" style="fill:#10233f"></text><text class="onnavy" x="120" y="192" text-anchor="middle">4–20 mA</text></g>
    <g data-part="loop"><path class="wire" d="M100 104V50H292M348 50H470V120"/><path class="wire lk" d="M292 50H348"/><path class="wire" d="M470 200V240H240V190H178"/><path class="wire dotflow ci" d="M470 120V50H100V104M178 190H240V240H470V200"/></g>
    <g data-part="supply"><path class="wire" d="M206 32V68M218 40V60" /><path d="M208 50h8" stroke="var(--sheet)" stroke-width="6"/><text x="212" y="24" text-anchor="middle">24 V</text></g>
    <g data-part="input"><rect class="gap" x="400" y="100" width="224" height="236" rx="8"/><rect class="copper" x="458" y="120" width="24" height="80"/><text class="sm" x="448" y="166" text-anchor="end">250 Ω</text><text class="mid vv" x="496" y="150"></text><text class="mid cn" x="496" y="184"></text><rect class="lcd" x="420" y="262" width="184" height="52" rx="4"/><text class="rd" x="512" y="296" text-anchor="middle" style="fill:#10233f;font-weight:600"></text></g>
    <text class="big" x="260" y="404"></text><text class="mid st" x="260" y="432"></text></svg>`);
  const sp = slider({ label: 'الضغط الفعلي', min: 0, max: 10, step: 0.1, value: s.p, format: v => (+v).toFixed(1) + ' bar' }, v => { s.p = v; });
  const cw = choice('السلك', [['ok', 'سليم'], ['cut', 'مقطوع']], s.wire, v => { s.wire = v; });
  return {
    el, controls: [sp, cw],
    set(o) { Object.assign(s, o); sp.set(s.p); cw.set(s.wire); },
    frame(dt) {
      t += dt; const ok = s.wire === 'ok', i = ok ? 0.004 + s.p / 10 * 0.016 : 0, v = i * 250, x = (i - 0.004) / 0.016 * 10;
      put(el, '.dia', { d: `M88 ${250}Q120 ${250 - s.p * 3.2} 152 250` });
      put(el, '.lk', { d: ok ? 'M292 50H348' : 'M292 50H308M332 50H348' });
      const n = Math.round(s.p) + 1; if (el.n !== n) { el.n = n; $('.press', el).innerHTML = Array.from({ length: n * 2 }, (_, k) => `<circle cx="${28 + 184 * (k + 0.5) / (n * 2)}" cy="${316 + (k % 3) * 6}" r="3.500"/>`).join(''); }
      flow(el, t * i * 3500, ok);
      text(el, { '.lc': ok ? s.p.toFixed(1) : '- -', '.vv': 'V = ' + fmt(v, 'V'), '.cn': ok ? `${Math.round((i - 0.004) / 0.016 * 100)} %` : 'أقل من 4 mA', '.rd': ok ? `${x.toFixed(1)} bar` : 'WIRE BREAK', '.big': 'I = ' + fmt(i, 'A'), '.st': ok ? 'الإشارة سليمة' : 'المتحكم اكتشف القطع' });
    },
  };
}
