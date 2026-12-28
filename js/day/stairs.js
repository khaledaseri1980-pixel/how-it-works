// مهمة أبي ناصر «درج بلا نور»: منطقها كله بلا رسم. مفتاحان طرفيان ولمبة واحدة. أحدهما رُكّب وسلكٌ من أسلاكه على برغي غيره، والدائرة تُحل كما وُصلت فعلًا.
import { Net, VOLT, drop, tester } from './net.js';
export const NAMES = { down: 'المفتاح السفلي', up: 'المفتاح العلوي' };
/** براغي المفتاح الطرفي: المشترك، وطرفان. ذراع المفتاح تصل المشترك بأحد الطرفين دائمًا. */
export const TERM = ['C', '1', '2'], OWN = { down: 'F', up: 'S' };
const CABLE = 0.15, C = { hold: 1.3, pace: 0.1, snap: 7.5 }, PAY = 100;
/** أسلاك علبة كل مفتاح: السلك الذي يخصه (من القاطع F، أو إلى اللمبة S)، والسلكان الواصلان بين المفتاحين a وb. */
const good = id => ({ C: OWN[id], 1: 'a', 2: 'b' });
export function circuit({ br, wires, pos }) {
  const P = [], put = (id, t, a, b, o = {}) => P.push({ id, t, a, b, ...o });
  put('grid', 'battery', 'L0', 'N0', { v: VOLT, rint: 0.3 }); put('bond', 'resistor', 'N0', 'PE', { r: 0.05 }); put('main', 'breaker', 'L0', 'L1', { in: 63, on: br.main, ...C, snap: 10 }); put('mainN', 'switch', 'N0', 'N1', { on: br.main }); put('rcd', 'switch', 'L1', 'L2', { on: br.rcd }); put('rcdN', 'switch', 'N1', 'N2', { on: br.rcd });
  put('light', 'breaker', 'L2', 'B1', { in: 10, on: br.light, ...C }); put('socket', 'breaker', 'L2', 'B2', { in: 16, on: br.socket, ...C }); put('feed', 'resistor', 'B1', 'F', { r: CABLE }); put('feed2', 'resistor', 'B2', 'L:sock', { r: CABLE }); put('neu', 'resistor', 'K', 'N2', { r: CABLE });
  for (const id of ['down', 'up']) for (const t of ['1', '2']) put(id + t, 'switch', wires[id].C, wires[id][t], { on: pos[id] === t - 1 });
  put('stair', 'lamp', 'S', 'K', { v: VOLT, pw: 18 }); put('lobby', 'lamp', 'L:sock', 'K', { v: VOLT, pw: 9 }); return new Net(P, [{ id: 'rcd', l: 'rcd', n: 'rcdN' }], [['main', 'mainN']]);
}
const OTHER = { down: 'up', up: 'down' };
export class Mission {
  /** at: المفتاح الذي رُكّب خطأً. t: الطرف الذي أخذ مكان المشترك. */
  constructor(at = Math.random() < 0.5 ? 'down' : 'up', t = Math.random() < 0.5 ? '1' : '2') {
    this.at = at; this.t = t; this.cause = at + t; this.wires = { down: good('down'), up: good('up') }; const w = this.wires[at]; [w.C, w[t]] = [w[t], w.C]; this.br = { main: true, rcd: true, light: true, socket: true }; this.pos = { down: t === '1' ? 1 : 0, up: t === '1' ? 1 : 0 };
    this.locked = false; this.asked = []; this.seen = {}; this.pressed = new Set(); this.odd = false; this.opened = []; this.out = null; this.iso = 0; this.dead = new Set(); this.safe = true; this.shocks = 0; this.wrong = 0; this.turned = new Set(); this.tested = false; this.done = false; this.solve(); this.seen[this.pos.down + '' + this.pos.up] = this.lit();
  }
  solve() { this.net = circuit(this); drop(this.net, this.br); return this; }
  lit(id = 'stair') { return id === 'stair' ? this.net.volt('S', 'K') > VOLT * 0.67 : this.net.volt('L:sock', 'K') > VOLT * 0.67; }
  fed(id = 'light') { return this.br.main && this.br.rcd && this.br[id]; }
  down(id = 'light') { return ['main', 'rcd', id].find(k => !this.br[k]); }
  right(id) { return this.wires[id].C === OWN[id]; }
  get fixed() { return this.right('down') && this.right('up'); }
  /** اتضح العطل: ضُغط المفتاحان، وضغطةٌ واحدة على الأقل لم تغيّر شيئًا. */
  get known() { return this.odd && this.pressed.size === 2; }
  get stage() { return this.done || this.tested ? 'done' : this.fixed ? 'restore' : 'look'; }
  ask(q) { if (!this.asked.includes(q)) this.asked.push(q); return q; }
  /** ضغطة على مفتاح. ترجع: هل تغيّرت اللمبة؟ في التوصيل الصحيح تتغير مع كل ضغطة. */
  press(id) {
    if (this.out === id) return null; const was = this.lit(); this.pos[id] ^= 1; this.solve(); const now = this.lit(), turn = was !== now; if (!this.fed()) return turn; this.last = id; this.pressed.add(id); this.seen[this.pos.down + '' + this.pos.up] = now; if (!turn) this.odd = true;
    if (this.opened.length && !this.out) { if (turn) { this.turned.add(id); if (this.fixed && this.turned.size === 2) this.tested = true; } else if (!this.fixed) { this.turned.clear(); this.moved && this.wrong++; this.moved = false; } } return turn;
  }
  /** ما يمنع رفع قاطع: القفل، أو قطعة خارج الجدار ستصلها الكهرباء برفعه، ولو كان الرئيسي أو حماية التسرب. */
  blocks(id) { if (id === 'light' && this.locked) return 'lock'; const br = { ...this.br, [id]: true }; return this.out && ['main', 'rcd', 'light'].includes(id) && br.main && br.rcd && br.light ? 'out' : ''; }
  breaker(id, on) { if (on && this.blocks(id)) return false; this.br[id] = on; if (id !== 'socket' || !on) { this.iso = 0; this.dead.clear(); } this.solve(); return true; }
  lock(on) { if (on && this.br.light) return false; this.locked = on; if (!on) { this.iso = 0; this.dead.clear(); } return true; }
  /** الفاحص على مقبس حي: يثبت أنه سليم قبل فحص المفتاح (1) وبعده (3). */
  prove() { const v = tester(this.net, 'L:sock'); if (v && this.locked && !this.br.light) { if (this.iso === 0) this.iso = 1; else if (this.iso === 2) this.iso = 3; } return v; }
  /** الفاحص على براغي المفتاح المفتوح، واحدًا واحدًا. */
  probe(id) { if (this.out !== id) return null; const v = TERM.map(t => tester(this.net, this.wires[id][t])); if (!v.some(Boolean) && this.locked && this.iso) { this.dead.add(id); this.iso = 2; } return v; }
  proved(id) { return this.iso === 3 && this.dead.has(id); }
  /** يفك الغطاء ويخرج المفتاح من علبته. */
  pull(id) { if (this.out) return 'busy'; if (TERM.some(t => tester(this.net, this.wires[id][t]))) { this.safe = false; this.shocks++; return 'shock'; } if (this.br.light || !this.locked || !this.iso) this.safe = false; this.out = id; if (!this.opened.includes(id)) this.opened.push(id); return this.right(id) ? 'right' : 'found'; }
  /** ينقل سلكًا من برغي إلى آخر، ويتبادل السلكان مكانيهما. */
  move(a, b) { const id = this.out; if (!id || a === b) return false; if (TERM.some(t => tester(this.net, this.wires[id][t]))) { this.safe = false; this.shocks++; return 'shock'; } if (!this.proved(id)) this.safe = false; const w = this.wires[id]; [w[a], w[b]] = [w[b], w[a]]; this.turned.clear(); this.moved = true; this.solve(); return true; }
  /** يفك سلكًا من برغيه في المفتاح المفتوح. */
  loosen() { const id = this.out; if (!id) return false; if (TERM.some(t => tester(this.net, this.wires[id][t]))) { this.safe = false; this.shocks++; return 'shock'; } if (!this.proved(id)) this.safe = false; return true; }
  /** يثبّت الأسلاك كما وضعها اللاعب. map: ‏{C, 1, 2}. */
  rewire(map) { const w = this.wires[this.out]; if (!w || TERM.every(t => w[t] === map[t])) return false; Object.assign(w, map); this.turned.clear(); this.moved = true; this.solve(); return true; }
  close() { if (!this.out) return false; this.out = null; return true; }
  finish({ clean = true, onTime = true } = {}) {
    if (!this.tested || this.done) return null; this.done = true; const first = this.opened[0] === this.at && !this.wrong, stars = { fix: true, safe: this.safe, craft: this.safe && first }, bonus = this.safe ? (clean ? 20 : 0) + (first ? 20 : 0) + (onTime ? 10 : 0) : 0;
    return { stars, count: 1 + stars.safe + stars.craft, pay: PAY, bonus, bill: 0, lost: 0, coins: PAY + bonus };
  }
  /** الخطوة التالية: ‏[النص، ما يُلمس]. */
  next() {
    const RAISE = { main: 'ارفع القاطع الرئيسي.', rcd: 'ارفع قاطع حماية التسرب.', light: 'ارفع قاطع إنارة الدرج.', socket: 'ارفع قاطع المقابس، لتجرّب الفاحص على مقبس حي.' }, up = id => [RAISE[this.down(id)], 'board'], O = this.out, bad = this.right(this.at) ? OTHER[this.at] : this.at;
    if (this.done) return ['ارجع إلى بيتك.', 'exit']; if (!this.asked.includes('how')) return ['اسأل أبا ناصر عن العطل.', 'host']; if (this.tested) return this.fed() ? ['أخبر أبا ناصر أن الدرج مضيء.', 'host'] : up();
    if (this.fixed) { if (O) return ['أعد المفتاح إلى مكانه.', O]; if (this.locked) return ['أزل القفل عن قاطع إنارة الدرج.', 'board']; if (!this.fed()) return up(); const k = this.turned.has('down') ? 'up' : 'down'; return [`اضغط ${NAMES[k]}، وراقب اللمبة.`, k]; }
    if (!this.known) { if (O) return ['أعد المفتاح إلى مكانه، ثم جرّب المفتاحين.', O]; if (this.locked) return ['أزل القفل عن قاطع إنارة الدرج.', 'board']; if (!this.fed()) return up(); const k = this.last ? OTHER[this.last] : 'down'; return [`اضغط ${NAMES[k]}، وراقب اللمبة.`, k]; }
    if (!this.asked.includes('who')) return ['اسأل أبا ناصر: هل غيّر أحد شيئًا؟', 'host'];
    if (this.br.light) return ['افصل قاطع إنارة الدرج، قبل أن تفتح أي مفتاح.', 'board']; if (!this.locked) return ['ضع القفل على القاطع، حتى لا يرفعه أحد وأنت تعمل.', 'board'];
    if (O && this.right(O)) return ['أسلاك هذا المفتاح صحيحة. أعده، وافتح الآخر.', O]; if ((this.iso === 0 || this.iso === 2) && !this.fed('socket')) return up('socket');
    if (this.iso === 0) return ['جرّب الفاحص على المقبس، لتتأكد أنه سليم.', 'sock']; if (!O) return [`أخرج ${NAMES[bad]} من الجدار.`, bad]; if (!this.dead.has(O)) return ['افحص البراغي الثلاثة: يجب ألا يضيء الفاحص.', O]; if (this.iso === 2) return ['أعد تجربة الفاحص على المقبس، لتتأكد أنه ما زال سليمًا.', 'sock'];
    return [O === 'down' ? 'انقل السلك القادم من القاطع إلى البرغي المشترك.' : 'انقل السلك الذاهب إلى اللمبة إلى البرغي المشترك.', O];
  }
}
