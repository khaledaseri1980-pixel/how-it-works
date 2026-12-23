// منظومة 5 kWp: القدرة تتبع الإشعاع مع فواقد 20%. دون شبكة ولا بطارية يتوقف العاكس حمايةً لعمال الشبكة.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

const PK = 5, PR = 0.8, kw = x => `${x.toFixed(1)} kW`;
export default function () {
  const s = { sun: 800, use: 2, grid: true, bat: false };
  let t = 0;
  const w = (c, d) => `<path class="wire" d="${d}"/><path class="fl ${c}" stroke="var(--or)" stroke-width="7" stroke-dasharray="0 20" d="${d}"/>`;
  const el = board('شمس ولوح شمسي وعاكس يغذي بيتًا متصلًا بالشبكة وببطارية', `
    <g data-part="sun"><circle class="sn" cx="70" cy="66" r="34" fill="#ffb52e"/><path class="ry" d="M112 92L150 126M96 112L124 150M122 62L168 78" stroke="#ffb52e" stroke-width="5"/></g>
    ${w('f1', 'M206 190V226H262')}${w('f2', 'M358 226H440')}${w('f3', 'M516 180V120')}${w('f4', 'M310 268V330')}
    <g data-part="panel"><path d="M120 196L160 116H296L256 196z" fill="light-dark(#1b3c70,#24487f)" stroke="var(--draw)" stroke-width="3"/><path d="M165 196L205 116M210 196L250 116M133 170H269M147 142H283" stroke="#9fc4ea" stroke-width="2"/><text class="mid pp" x="312" y="150"></text></g>
    <g data-part="inverter"><rect class="gap" x="262" y="188" width="96" height="78" rx="8"/><path d="M276 208H300M276 214H300M314 246q9 -18 18 0t18 0" stroke="var(--draw)" stroke-width="3"/><path d="M344 194L276 260" stroke="var(--draw)" stroke-width="2"/><circle class="ld" cx="342" cy="206" r="6"/></g>
    <g data-part="home"><path class="cab" d="M442 266V206L512 156L582 206V266z"/><rect class="wn" x="494" y="216" width="36" height="28"/><text class="mid hu" x="512" y="290" text-anchor="middle"></text></g>
    <g data-part="grid"><path d="M496 120L516 30L536 120M484 52H548M490 74H542M504 90L530 106M528 90L502 106" stroke="var(--draw)" stroke-width="3"/><path class="cut" d="M478 34L556 112M556 34L478 112" stroke="var(--bad)" stroke-width="7"/><text class="mid gt" x="552" y="146"></text></g>
    <g data-part="battery"><rect class="gap" x="262" y="330" width="96" height="54" rx="6"/><rect class="gold" x="284" y="322" width="16" height="8"/><rect class="gold" x="322" y="322" width="16" height="8"/><rect class="bl" x="268" y="336" width="60" height="42" fill="#35c46a" opacity=".7"/><text class="mid bt" x="372" y="366"></text></g>
    <text class="mid st" x="20" y="428"></text>`);
  const cs = slider({ label: 'شدة الشمس', min: 0, max: 1000, step: 50, value: s.sun, format: v => v + ' W/m²' }, v => { s.sun = v; }), cu = slider({ label: 'استهلاك البيت', min: 0.5, max: 5, step: 0.5, value: s.use, unit: 'kW', format: kw }, v => { s.use = v; });
  const cg = choice('الشبكة', [[true, 'موصولة'], [false, 'مقطوعة']], s.grid, v => { s.grid = v === 'true'; }), cb = choice('البطارية', [[false, 'بلا بطارية'], [true, 'مع بطارية']], s.bat, v => { s.bat = v === 'true'; });
  return {
    el, controls: [cs, cu, cg, cb],
    set(o) { Object.assign(s, o); cs.set(s.sun); cu.set(s.use); cg.set(s.grid); cb.set(s.bat); },
    frame(dt) {
      t += dt; const run = s.grid || s.bat, sun = run ? PK * PR * s.sun / 1000 : 0, d = sun - s.use, bat = s.bat ? Math.max(-3, Math.min(3, d)) : 0, lit = s.grid || (s.bat && sun + 3 >= s.use), net = s.grid ? s.use - sun + bat : 0;
      const F = (c, p) => { const n = $('.' + c, el); n.style.opacity = Math.abs(p) > 0.05 ? 1 : 0; n.style.strokeDashoffset = (-t * Math.sign(p) * (14 + Math.abs(p) * 12) % 20).toFixed(1); };
      F('f1', sun); F('f2', lit ? sun - bat : 0); F('f3', lit ? -net : 0); F('f4', lit || bat > 0 ? bat : 0);
      $('.sn', el).style.opacity = 0.2 + 0.8 * s.sun / 1000; $('.ry', el).style.opacity = s.sun / 1000; $('.ld', el).style.fill = run && sun > 0 || bat < 0 ? '#35c46a' : 'var(--bad)'; $('.wn', el).style.fill = lit ? '#ffd76a' : '#26364f'; $('.cut', el).style.opacity = s.grid ? 0 : 1;
      $('[data-part=battery]', el).style.opacity = s.bat ? 1 : 0.25;
      text(el, { '.pp': kw(sun), '.hu': kw(lit ? s.use : 0), '.gt': s.grid ? kw(Math.abs(net)) : '', '.bt': s.bat ? kw(Math.abs(lit || bat > 0 ? bat : 0)) : '',
        '.st': !run ? 'انقطعت الشبكة فتوقف العاكس، ولو كانت الشمس ساطعة' : !lit ? 'الاستهلاك أكبر مما تعطيه الشمس والبطارية' : !s.grid ? 'البيت يعمل وحده بلا شبكة' : net < -0.05 ? 'الفائض يذهب إلى الشبكة' : net > 0.05 ? 'النقص يأتي من الشبكة' : 'الشمس تكفي البيت الآن' });
    },
  };
}
