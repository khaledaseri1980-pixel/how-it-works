// ثلاث طرق لتتحدث بها الرقائق: UART وI2C وSPI. نرسل الحرف A نفسه بكل طريقة.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const by = c => [...c.charCodeAt(0).toString(2).padStart(8, '0')].map(Number);
const M = {
  uart: { n: 'سلكان، ولا ساعة: السرعة متفق عليها', d: 1, w: b => [['TX', [1, 0, ...[...b].reverse(), 1, 1]]], l: b => ['', 'بدء', ...b.map(String).reverse(), 'وقف', ''] },
  i2c: { n: 'سلكان لأجهزة كثيرة، ولكل جهاز عنوان', d: 3, w: b => [['SDA', [1, 0, ...b, 0, 0, 1]], ['SCL', [1, 1, ...b.map(() => 2), 2, 1, 1]]], l: b => ['', 'بدء', ...b.map(String), 'ACK', '', 'وقف'] },
  spi: { n: 'أسرعها، وسلك اختيار لكل جهاز', d: 2, w: b => [['CS', [1, 0, ...b.map(() => 0), 0, 1, 1]], ['SCK', [0, 0, ...b.map(() => 2), 0, 0, 0]], ['MOSI', [0, 0, ...b, 0, 0, 0]]], l: b => ['', '', ...b.map(String), '', '', ''] },
};
export default function () {
  const s = { m: 'uart', c: 'A' }; let t = 0, sig = '';
  const el = board('متحكم يرسل حرفًا إلى جهاز وشكل الإشارات', `
    <g data-part="mcu"><rect x="30" y="24" width="130" height="118" rx="8" fill="var(--draw)"/><text class="mid" x="95" y="78" text-anchor="middle" style="fill:var(--sheet)">متحكم</text><text class="big ch" x="95" y="118" text-anchor="middle" style="fill:var(--or)"></text></g>
    <g data-part="wires" class="ws"></g><g data-part="dev" class="dv"></g>
    <g data-part="wave" class="wv"></g><path class="cur" stroke="var(--or)" stroke-width="3"/>
    <text class="mid m1" x="320" y="384" text-anchor="middle"></text><text class="mid m2" x="320" y="416" text-anchor="middle"></text>`);
  const cm = choice('الطريقة', [['uart', 'UART'], ['i2c', 'I2C'], ['spi', 'SPI']], s.m, v => { s.m = v; t = 0; }), cc = choice('أرسل', ['A', 'K', '7'].map(x => [x, x]), s.c, v => { s.c = v; t = 0; });
  const X0 = 96, W = 41;
  return {
    el, controls: [cm, cc],
    set(o) { Object.assign(s, o); cm.set(s.m); cc.set(s.c); t = 0; },
    frame(dt) {
      t += dt; const m = M[s.m], b = by(s.c), w = m.w(b), L = m.l(b), n = w[0][1].length, z = s.m + s.c;
      if (z !== sig) {
        sig = z; const k = w.length, H = 30, gy = i => 214 + i * 52; let o = '';
        w.forEach(([nm, a], i) => { const y0 = gy(i); let d = `M${X0} ${y0 - a[0] * H}`; a.forEach((x, j) => { const p = X0 + j * W; d += x === 2 ? `V${y0}H${p + 10}V${y0 - H}H${p + 30}V${y0}H${p + W}` : `V${y0 - x * H}H${p + W}`; }); o += `<text class="mid" x="56" y="${y0 - 8}" text-anchor="middle">${nm}</text><path d="${d}" stroke="${['var(--blue)', 'var(--ok,#1f9d61)', 'var(--or)'][i]}" stroke-width="4"/>`; });
        L.forEach((x, j) => { if (x) o += `<text x="${X0 + j * W + W / 2}" y="${gy(k - 1) + 24}" text-anchor="middle">${x}</text>`; }); $('.wv', el).innerHTML = o;
        const R = m.d === 1 ? [83] : m.d === 2 ? [50, 116] : [42, 83, 124]; $('.dv', el).innerHTML = R.map((y, i) => `<rect x="470" y="${y - 18}" width="140" height="36" rx="6" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><text class="mid" x="540" y="${y + 6}" text-anchor="middle">${s.m === 'i2c' ? ['شاشة 0x3C', 'حرارة 0x48', 'ساعة 0x68'][i] : s.m === 'spi' ? ['ذاكرة', 'شاشة'][i] : 'GPS'}</text>`).join('');
        let q = ''; const wl = (y, c) => { q += `<path d="M160 ${y}H${s.m === 'uart' ? 470 : 440}" stroke="${c}" stroke-width="5"/>`; }; if (s.m === 'uart') { wl(74, 'var(--blue)'); wl(94, 'var(--draw)'); } else if (s.m === 'i2c') { wl(74, 'var(--blue)'); wl(94, 'var(--ok,#1f9d61)'); q += R.map(y => `<path d="M410 74V${y - 6}H470M432 94V${y + 6}H470" stroke="var(--draw)" stroke-width="3"/>`).join('') + '<path d="M250 74V46M290 94V46" stroke="var(--draw)" stroke-width="3"/><rect x="243" y="28" width="14" height="24" fill="var(--sheet)" stroke="var(--draw)" stroke-width="2.5"/><rect x="283" y="28" width="14" height="24" fill="var(--sheet)" stroke="var(--draw)" stroke-width="2.5"/><text x="334" y="46" text-anchor="middle">4.7k</text>'; } else { [66, 80, 94].forEach((y, i) => wl(y, ['var(--or)', 'var(--ok,#1f9d61)', 'var(--draw)'][i])); q += R.map(y => `<path d="M440 80V${y}H470" stroke="var(--draw)" stroke-width="3"/>`).join('') + `<path d="M160 40H470M160 126H470" stroke="var(--blue)" stroke-width="4"/><text x="300" y="32" text-anchor="middle">CS1</text><text x="300" y="118" text-anchor="middle">CS2</text>`; } $('.ws', el).innerHTML = q;
      }
      const j = Math.floor(t * 2) % (n + 2); put(el, '.cur', { d: j < n ? `M${X0 + j * W + W / 2} 172V${190 + (w.length - 1) * 52 + 26}` : 'M0 0' });
      text(el, { '.ch': s.c, '.m1': m.n, '.m2': `الحرف ${s.c} رقمه ${s.c.charCodeAt(0)}، وبالثنائي ${b.join('')}` });
    },
  };
}
