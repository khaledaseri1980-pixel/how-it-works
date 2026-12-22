// ملتيميتر رقمي موصول بدائرة 12V فيها R1=1kΩ وR2=2kΩ. القراءة محسوبة من الدائرة المكافئة لكل وضع.
import { $, choice, make } from '../ui.js';

const V = 12, R1 = 1000, R2 = 2000, RIN = 10e6, SHUNT = 1, FUSE = 0.4;
const ANG = { off: -90, v: -40, o: 0, a: 40 };

export default function () {
  const s = { mode: 'v', at: 'ok', blown: false };
  let ang = ANG.v, t = 0;
  const el = make(`<svg class="visual meter" viewBox="0 0 640 440" role="img" aria-label="ملتيميتر موصول بدائرة بسيطة، ومخطط لما يحدث داخله في كل وضع">
    <g data-part="probes"><path class="lead red"/><path class="lead blk"/></g>
    <rect class="body" x="24" y="20" width="216" height="400" rx="26"/>
    <g data-part="display"><rect class="lcd" x="46" y="44" width="172" height="76" rx="8"/><text class="read" x="206" y="96" text-anchor="end"></text><text class="unit" x="54" y="64"></text></g>
    <g data-part="selector"><circle class="ring" cx="132" cy="222" r="62"/><text x="64" y="158" class="mk">V</text><text x="126" y="146" class="mk">Ω</text><text x="188" y="158" class="mk">A</text><text x="28" y="228" class="mk sm2">OFF</text><g class="knob"><circle cx="132" cy="222" r="44"/><path d="M132 218V182"/></g></g>
    <g data-part="jacks"><circle class="jk" cx="72" cy="366" r="15"/><circle class="jk c" cx="132" cy="366" r="15"/><circle class="jk" cx="192" cy="366" r="15"/><text x="72" y="340" class="mk sm2" text-anchor="middle">A</text><text x="132" y="340" class="mk sm2" text-anchor="middle">COM</text><text x="192" y="340" class="mk sm2" text-anchor="middle">VΩ</text></g>
    <g class="ckt"><path class="w1" d="M330 60V34H470M540 34H596V110M596 160V196H330V84M470 34H490"/><path d="M314 66H346"/><path d="M322 82H338" stroke-width="6"/><rect x="490" y="25" width="50" height="18"/><rect x="587" y="110" width="18" height="50"/><path class="brk" d="M330 34L352 20"/>
      <text x="352" y="80">12 V</text><text x="515" y="66" text-anchor="middle">R1 1k</text><text x="578" y="140" text-anchor="end">R2 2k</text></g>
    <g data-part="inside" class="inside"><rect class="panel" x="270" y="240" width="346" height="180" rx="12"/><text class="sm" x="600" y="264" text-anchor="end">داخل الجهاز في هذا الوضع</text><g class="blk1"></g></g>
    <g data-part="adc"><rect class="chip" x="516" y="306" width="78" height="54" rx="6"/><text class="chipt" x="555" y="339" text-anchor="middle">ADC</text></g></svg>`);
  const box = (x, w, label, cls = '') => `<rect class="blk ${cls}" x="${x}" y="312" width="${w}" height="42" rx="5"/><text x="${x + w / 2}" y="338" text-anchor="middle">${label}</text>`;
  const INSIDE = {
    v: '<path d="M290 333H516M430 354V392M416 392h28M421 398h18"/>' + box(318, 156, 'مقسّم جهد 10 MΩ'),
    a: () => '<path d="M290 333H516M454 333V392M440 392h28M445 398h18"/>' + box(300, 62, s.blown ? 'انصهر' : 'فيوز', s.blown ? 'bad' : '') + '<rect class="blk" x="443" y="350" width="22" height="34"/><text x="434" y="382" text-anchor="end">Shunt 1 Ω</text>',
    o: '<path d="M290 333H516"/>' + box(318, 156, 'مصدر تيار معلوم'),
    off: '<text x="390" y="338" text-anchor="middle">مفصول</text>',
  };
  const solve = () => {
    const bad = s.at === 'bad';
    if (s.mode === 'v') return bad ? { val: V * RIN / (R1 + R2 + RIN), u: 'V', note: 'على التوالي' } : { val: V * par(R2, RIN) / (R1 + par(R2, RIN)), u: 'V' };
    if (s.mode === 'a') {
      if (bad) { const i = V / (R1 + SHUNT); return { val: s.blown ? 0 : i, u: 'A' }; }
      return { val: V / (R1 + R2 + SHUNT), u: 'A' };
    }
    if (s.mode === 'o') return bad ? { val: NaN, u: 'Ω' } : { val: R2, u: 'Ω' };
    return null;
  };
  const NOTE = {
    v: ['على التوازي مع R2', 'على التوالي (خطأ)'], a: ['على التوالي', 'على طرفي المصدر (خطأ)'], o: ['R2 معزولة عن المصدر', 'الدائرة مغذّاة (خطأ)'],
  };
  const paint = () => {
    const bad = s.at === 'bad', r = s.mode === 'a' && bad ? null : solve();
    if (s.mode === 'a' && bad) s.blown = V / SHUNT > FUSE; else if (s.mode === 'a') s.blown = false;
    $('.read', el).textContent = !r ? (s.mode === 'off' ? '' : '0.00') : isNaN(r.val) ? 'Err' : (r.val >= 1e3 ? r.val / 1e3 : r.val < 0.9995 ? r.val * 1e3 : r.val).toPrecision(3);
    const pre = r && !isNaN(r.val) ? (r.val >= 1e3 ? 'k' : r.val < 0.9995 ? 'm' : '') : '';
    $('.unit', el).textContent = s.mode === 'off' ? '' : pre + (r?.u || 'A') + (s.mode === 'o' ? '' : ' DC');
    const I = INSIDE[s.mode]; $('.blk1', el).innerHTML = typeof I === 'function' ? I() : I;
    $('.brk', el).style.opacity = s.mode === 'o' && !bad ? 1 : 0;
    // نقاط الوصل على الدائرة: توازٍ مع R2، أو في مسار السلك، أو على المصدر
    const src = s.mode === 'a' && bad, ser = (s.mode === 'a' && !bad) || (s.mode === 'v' && bad);
    const [a, b] = src ? [[330, 40], [330, 190]] : ser ? [[410, 34], [450, 34]] : [[596, 92], [596, 178]];
    const jack = s.mode === 'a' ? 72 : 192;
    $('.red', el).setAttribute('d', `M${jack} 366C${jack} 470 262 470 262 330S262 ${a[1] + 30} ${a[0]} ${a[1]}`);
    $('.blk', el).setAttribute('d', `M132 366C132 440 250 440 250 320S250 ${b[1] + 40} ${b[0]} ${b[1]}`);
    $('.w1', el).setAttribute('d', ser ? 'M330 60V34H410M450 34H490M540 34H596V110M596 160V196H330V84' : s.mode === 'o' && !bad ? 'M330 60V34M352 34H490M540 34H596V110M596 160V196H330V84' : 'M330 60V34H490M540 34H596V110M596 160V196H330V84');
    where.replaceChildren(pick()); el.classList.toggle('alarm', bad);
  };
  const where = make('<div></div>');
  const pick = () => s.mode === 'off' ? make('<p class="hint">الجهاز مطفأ.</p>') : choice('طريقة التوصيل', [['ok', NOTE[s.mode][0]], ['bad', NOTE[s.mode][1]]], s.at, v => { s.at = v; paint(); });
  const mode = choice('وضع القياس', [['off', 'OFF'], ['v', 'V'], ['o', 'Ω'], ['a', 'A']], s.mode, v => { s.mode = v; s.at = 'ok'; paint(); });
  paint();
  return {
    el, controls: [mode, where],
    set(o) { Object.assign(s, { at: 'ok' }, o); mode.set(s.mode); paint(); },
    frame(dt) {
      t += dt; const to = ANG[s.mode]; ang = dt ? ang + (to - ang) * Math.min(1, dt * 10) : to;
      $('.knob', el).setAttribute('transform', `rotate(${ang.toFixed(1)} 132 222)`);
    },
  };
}
const par = (a, b) => a * b / (a + b);
