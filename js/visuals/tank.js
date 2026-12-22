// خزان بعوّامتين: المضخة تعمل عند المستوى الأدنى وتقف عند الأعلى. dL/dt = (تدفق الدخول − السحب) / السعة.
import { $, choice, make, slider } from '../ui.js';

const LO = 25, HI = 85, IN = 14, X = 210, W = 250, TOP = 60, H = 300;
const y = p => TOP + H - p / 100 * H;

export default function () {
  const s = { level: 60, out: 6, two: 1, dry: false };
  let run = false, t = 0, starts = 0, spin = 0, hist = [], acc = 0;
  const el = make(`<svg class="visual tank" viewBox="0 0 640 440" role="img" aria-label="خزان ماء بعوامتين ومضخة ولوحة تحكم ومنحنى المستوى">
    <g data-part="pump"><path class="pipe" d="M92 392H40M92 356V36H250V60"/><path class="flowp" d="M92 356V36H250V60"/><circle class="pb" cx="92" cy="374" r="32"/><g class="imp"><path d="M92 374v-22M92 374l19 11M92 374l-19 11"/></g><rect class="mot" x="124" y="356" width="52" height="36" rx="5"/><text x="150" y="380" text-anchor="middle" class="onnavy">M</text></g>
    <g data-part="tank"><rect class="shell" x="${X}" y="${TOP}" width="${W}" height="${H}" rx="6"/><rect class="water" x="${X + 3}" width="${W - 6}"/><path class="jet" d="M250 60V356"/></g>
    <g data-part="high"><path class="mark" d="M${X} ${y(HI)}H${X + W + 14}"/><g class="fl h"><path d="M400 ${y(HI)}h44"/><ellipse cx="386" cy="${y(HI)}" rx="20" ry="11"/></g><text x="${X + W + 20}" y="${y(HI) + 5}">B2</text></g>
    <g data-part="low"><path class="mark" d="M${X} ${y(LO)}H${X + W + 14}"/><g class="fl l"><path d="M400 ${y(LO)}h44"/><ellipse cx="386" cy="${y(LO)}" rx="20" ry="11"/></g><text x="${X + W + 20}" y="${y(LO) + 5}">B1</text></g>
    <g data-part="outlet"><path class="pipe" d="M${X + W} 340H600V400"/><path class="flowo" d="M${X + W} 340H600V400"/></g>
    <g data-part="controller"><rect class="cab" x="506" y="40" width="116" height="112" rx="8"/><circle class="led" cx="532" cy="70" r="9"/><text x="550" y="75" class="onnavy">K1</text><text x="564" y="112" text-anchor="middle" class="onnavy st"></text><text x="564" y="138" text-anchor="middle" class="onnavy cnt"></text></g>
    <g data-part="chart"><path class="ax" d="M506 176V290H622"/><path class="lv"/><path class="mark" d="M506 ${290 - HI * 1.1}H622M506 ${290 - LO * 1.1}H622"/><text class="sm" x="626" y="310" text-anchor="end">المستوى مع الزمن</text></g>
    <text class="big pct" x="${X + W / 2 - 20}" y="230" text-anchor="middle"></text></svg>`);
  const so = slider({ label: 'السحب من الخزان', min: 0, max: 12, step: 1, value: s.out, format: v => v + ' %/s' }, v => { s.out = v; });
  const mode = choice('عدد العوّامات', [[1, 'عوّامتان'], [0, 'عوّامة واحدة']], 1, v => { s.two = +v; starts = 0; });
  return {
    el, controls: [so, mode],
    set(o) { Object.assign(s, o); if (o.run != null) run = o.run; if (o.level != null) hist = []; starts = 0; so.set(s.out); mode.set(s.two); },
    frame(dt) {
      t += dt;
      // عوّامة واحدة: تخلّفها الميكانيكي 1% فقط، فتتكرر عمليات البدء
      const on = s.two ? LO : HI - 1, was = run;
      if (s.level <= on) run = true; else if (s.level >= HI) run = false;
      if (run && !was) starts++;
      s.level = Math.max(0, Math.min(100, s.level + ((run ? IN : 0) - (s.level > 0 ? s.out : 0)) * dt * 0.6));
      acc += dt; if (acc > 0.1 || !hist.length) { acc = 0; hist.push(s.level); if (hist.length > 117) hist.shift(); }
      const Y = y(s.level), w = $('.water', el); w.setAttribute('y', Y); w.setAttribute('height', TOP + H - Y - 3);
      $('.jet', el).setAttribute('d', `M250 60V${Y}`); el.classList.toggle('running', run); el.classList.toggle('out', s.out > 0 && s.level > 0);
      el.style.setProperty('--ph', (-(t * 70) % 20).toFixed(1)); if (run) spin += dt * 400;
      $('.imp', el).setAttribute('transform', `rotate(${spin % 360} 92 374)`);
      for (const [c, p, use] of [['.h', HI, 1], ['.l', LO, s.two]]) { const g = $(c, el); g.setAttribute('transform', `rotate(${s.level >= p ? 0 : -28} 444 ${y(p)})`); g.style.opacity = use ? 1 : 0.2; }
      $('.lv', el).setAttribute('d', hist.map((v, i) => `${i ? 'L' : 'M'}${506 + i} ${(290 - v * 1.1).toFixed(1)}`).join(''));
      $('.pct', el).textContent = Math.round(s.level) + ' %'; $('.st', el).textContent = run ? 'المضخة تعمل' : 'المضخة متوقفة'; $('.cnt', el).textContent = 'البدء: ' + starts;
    },
  };
}
