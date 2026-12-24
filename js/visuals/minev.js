// كهرباء المنجم: كابل يُجر، وغاز يُقاس، وأرضي يُراقب، وعلبة تحبس الانفجار داخلها.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { ok: [0.3, 1, 'هواء جيد: الآلة تعمل', 'التهوية تجرف الميثان قبل أن يتجمع'], warn: [1, 1, 'إنذار عند 1.0%', 'تفصل الكهرباء ويُعالج الهواء قبل العمل'], off: [2, 0, 'فصل تلقائي عند 2.0%', 'الميثان يشتعل من نحو 5%، فالحد قبله بكثير'], gnd: [0.3, 0, 'انقطع سلك الأرضي: فصل فورًا', 'سلك مراقبة يفحصه كل لحظة'], box: [0.3, 1, 'شرارة وانفجار داخل العلبة', 'الشفة الضيقة تبرد اللهب فلا يخرج'] };
export default function () {
  const s = { m: 'ok' }; let t = 0, a = 0;
  const el = board('كهرباء المنجم', `<path d="M20 276V84q0-50 60-50H560q60 0 60 50V276z" fill="#4a4038" stroke="var(--draw)" stroke-width="6"/><path d="M20 262H620" stroke="#2b241e" stroke-width="24"/>
    <g class="ga">${Array.from({ length: 14 }, (_, i) => `<circle cx="${60 + (i * 83) % 520}" cy="${58 + (i * 29) % 50}" r="8" fill="#b7e36a"/>`).join('')}</g>
    <g data-part="center"><rect x="510" y="150" width="88" height="100" rx="8" fill="#f3c14b" stroke="var(--draw)" stroke-width="5"/><path d="M554 164l-16 34h16l-8 30 26-40h-16l8-24z" fill="#0e1a2e"/></g>
    <g data-part="cable"><path d="M510 224C440 262 380 200 300 236" fill="none" stroke="#0d0f12" stroke-width="16"/><path class="fl" d="M510 224C440 262 380 200 300 236" fill="none" stroke="#f57c14" stroke-width="5" stroke-dasharray="6 14"/><path class="gc" d="M510 212C440 250 380 188 300 224" fill="none" stroke="#35d07a" stroke-width="4"/></g><path class="cut" d="M396 206l24 26m0-26l-24 26" stroke="#ff4a3d" stroke-width="7"/>
    <g data-part="mach"><rect x="130" y="180" width="172" height="58" rx="8" fill="#f57c14" stroke="var(--draw)" stroke-width="5"/><circle cx="168" cy="244" r="15" fill="#23272e"/><circle cx="264" cy="244" r="15" fill="#23272e"/><path d="M132 204L84 190" stroke="#8d949c" stroke-width="14"/><g class="dr"><circle cx="72" cy="188" r="27" fill="#8d949c" stroke="var(--draw)" stroke-width="5"/><path d="M72 160v56M44 188h56M52 168l40 40M92 168l-40 40" stroke="var(--draw)" stroke-width="5"/></g></g>
    <g data-part="box"><rect x="212" y="152" width="72" height="50" rx="5" fill="#8d949c" stroke="var(--draw)" stroke-width="5"/><circle class="ex" cx="248" cy="177" r="19" fill="#ffd24a"/></g>
    <g data-part="mon"><rect x="110" y="106" width="100" height="48" rx="8" fill="#10151d" stroke="#dfe6ee" stroke-width="4"/><text class="big ch" x="160" y="139" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="330" text-anchor="middle"></text><text class="mid m2" x="320" y="380" text-anchor="middle"></text>`);
  const c = choice('الحالة', [['ok', 'عادي'], ['warn', 'إنذار غاز'], ['off', 'فصل بالغاز'], ['gnd', 'قطع الأرضي'], ['box', 'علبة الانفجار']], s.m, v => { s.m = v; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      t += dt; const [g, on, m1, m2] = M[s.m]; a += on * dt * 220; $('.dr', el).setAttribute('transform', `rotate(${(a % 360).toFixed(0)} 72 188)`); $('.fl', el).style.opacity = on; $('.fl', el).style.strokeDashoffset = (-t * 50).toFixed(1);
      el.querySelectorAll('.ga circle').forEach((q, i) => { q.style.opacity = i < g * 7 ? 0.75 : 0; q.setAttribute('transform', `translate(${(8 * Math.sin(t + i)).toFixed(1)} ${(5 * Math.cos(t * 1.3 + i)).toFixed(1)})`); });
      const bad = s.m === 'gnd'; $('.cut', el).style.opacity = bad ? 1 : 0; $('.gc', el).style.stroke = bad ? '#ff4a3d' : ''; $('.ex', el).style.opacity = s.m === 'box' ? (0.5 + 0.5 * Math.sin(t * 14)).toFixed(2) : 0; $('.ch', el).style.fill = g < 1 ? '#35d07a' : g < 2 ? (Math.sin(t * 8) > 0 ? '#ffd24a' : '#7a6420') : '#ff6a5d';
      text(el, { '.ch': `${g.toFixed(1)}%`, '.m1': m1, '.m2': m2 });
    },
  };
}
