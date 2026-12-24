// السد: ارتفاع الماء وتدفقه يحددان القدرة، والتوربين نفسه قد يعود مضخة.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const G = 9.81, F = 50, E = 0.9, M = { stop: [100, 0], half: [100, 0.5], full: [100, 1], dry: [60, 1], pump: [100, -1] };
export default function () {
  const s = { m: 'full' }; let t = 0, a = 0, f = 0, lv = 100;
  const el = board('سد وتوربين مائي', `<rect class="wa" x="420" width="200" fill="#5fb3e6"/><g class="tail" data-part="tail"><path d="M20 236H210V270H20z" fill="#5fb3e6"/></g>
    <g data-part="dam"><path d="M420 34H384L322 270H420z" fill="#b9c0c8" stroke="var(--draw)" stroke-width="5"/></g><path d="M20 270H620" stroke="var(--draw)" stroke-width="6"/>
    <g data-part="pen"><path d="M424 188H384L300 242H210" fill="none" stroke="var(--draw)" stroke-width="34" stroke-linejoin="round"/><path d="M426 188H384L300 242H206" fill="none" stroke="#5fb3e6" stroke-width="24" stroke-linejoin="round"/><path class="fl" d="M426 188H384L300 242H60" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 18"/></g>
    <g class="gate" data-part="gate"><rect x="424" y="166" width="14" height="44" rx="3" fill="#d9483b" stroke="var(--draw)" stroke-width="3"/><path d="M431 166V40" stroke="var(--draw)" stroke-width="4"/></g>
    <g data-part="unit"><rect x="196" y="76" width="100" height="58" rx="8" fill="#f3c14b" stroke="var(--draw)" stroke-width="5"/><path d="M246 134V236" stroke="var(--draw)" stroke-width="9"/><g transform="translate(246 238)"><circle r="27" fill="#dfe6ee" stroke="var(--draw)" stroke-width="5"/><path class="sp" d="M0-22V22M-22 0H22M-15-15L15 15M-15 15L15-15" stroke="var(--draw)" stroke-width="5"/></g></g>
    <path d="M196 104H60V60" fill="none" stroke="#f57c14" stroke-width="5"/><text class="mid" x="246" y="112" text-anchor="middle" style="fill:#0e1a2e">مولد</text><text class="mid hh" x="522" y="236" text-anchor="middle" style="fill:#0e1a2e"></text><text class="mid gr" x="100" y="46" text-anchor="middle"></text>
    <text class="big m1" x="320" y="330" text-anchor="middle"></text><text class="mid m2" x="320" y="380" text-anchor="middle"></text>`);
  const c = choice('المحطة', [['stop', 'مغلقة'], ['half', 'نصف فتحة'], ['full', 'فتحة كاملة'], ['dry', 'الماء منخفض'], ['pump', 'ضخ للأعلى']], s.m, v => { s.m = v; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); },
    frame(dt) {
      const [H, k] = M[s.m], kk = Math.min(1, dt * 3); f += (k - f) * kk; lv += (H - lv) * kk; t += dt * f; a += dt * f * 300; const P = F * Math.abs(k) * H * G / 1000, w = k < 0 ? P / E : P * E, top = 262 - lv * 2;
      $('.wa', el).setAttribute('y', top.toFixed(1)); $('.wa', el).setAttribute('height', (268 - top).toFixed(1)); $('.fl', el).style.strokeDashoffset = (-t * 90).toFixed(1); $('.fl', el).style.opacity = Math.min(1, Math.abs(f) * 2).toFixed(2); $('.gate', el).setAttribute('transform', `translate(0 ${(-44 * Math.min(1, Math.abs(f))).toFixed(1)})`); $('.sp', el).setAttribute('transform', `rotate(${(-a % 360).toFixed(0)})`);
      text(el, { '.hh': `الارتفاع ${H} m`, '.gr': k ? k < 0 ? 'من الشبكة' : 'إلى الشبكة' : 'متوقف', '.m1': k ? `${k < 0 ? 'تستهلك' : 'تنتج'} ${w.toFixed(0)} MW` : 'لا إنتاج، والماء مخزون', '.m2': k ? k < 0 ? 'كهرباء الليل الرخيصة ترفع الماء للغد' : `${F * k} طنًا من الماء كل ثانية، من ارتفاع ${H} m` : 'البوابة مغلقة وتفتح خلال دقائق' });
    },
  };
}
