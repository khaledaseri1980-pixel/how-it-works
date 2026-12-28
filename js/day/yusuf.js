// مهمة أم يوسف «المقبس ميت»: منطقها كله بلا رسم. مقابس البيت سلسلة، كل واحد يغذي الذي بعده. المقبس الميت نفسه سليم، والسلك انفلت قبله.
import { drop, house, tester, VOLT, works } from './net.js';
/** ترتيب السلسلة من لوحة الكهرباء. ومقبس المكيف على قاطع وحده. */
export const CHAIN = ['shoe', 'tv', 'counter', 'fridge'];
export const NAMES = { shoe: 'مقبس المدخل', tv: 'مقبس التلفزيون', counter: 'مقبس طاولة المطبخ', fridge: 'مقبس الثلاجة', ac: 'مقبس المكيف' };
export const HOME = { circuits: [{ id: 'light', in: 10 }, { id: 'socket', in: 16 }, { id: 'ac', in: 20 }], loads: [{ id: 'hall', on: 'light', sw: 'hall', w: 9 }, { id: 'room', on: 'light', sw: 'room', w: 18 }, { id: 'shoe', on: 'socket', w: 0 }, { id: 'tv', on: 'socket', from: 'shoe', w: 90 }, { id: 'counter', on: 'socket', from: 'tv', w: 0 }, { id: 'fridge', on: 'socket', from: 'counter', w: 120 }, { id: 'ac', on: 'ac', w: 0 }] };
const PAY = 100;
export class Mission {
  /** at: المقبس الذي انفلت السلك الخارج منه. n: هل المنفلت سلك النيوترال؟ */
  constructor(at = CHAIN[Math.floor(Math.random() * 3)], n = Math.random() < 0.5) {
    this.at = at; this.neutral = n; this.cause = at + (n ? '-n' : ''); this.faults = [{ t: 'open', at: at + (n ? '.thruN' : '.thru') }]; this.br = { main: true, rcd: true, light: true, socket: true, ac: true }; this.sw = { hall: true, room: true };
    this.locked = false; this.asked = []; this.seen = {}; this.opened = []; this.out = null; this.iso = 0; this.dead = new Set(); this.safe = true; this.shocks = 0; this.fixed = false; this.tested = false; this.done = false; this.solve();
  }
  solve() { this.net = house(HOME, this, this.faults); drop(this.net, this.br); this.tested = false; return this; }
  fed(id = 'socket') { return this.br.main && this.br.rcd && this.br[id]; }
  down(id = 'socket') { return ['main', 'rcd', id].find(k => !this.br[k]); }
  /** هل يعمل جهاز يوصل بهذا المقبس؟ يحتاج السلكين معًا. */
  alive(id) { return this.net.volt('L:' + id, 'N:' + id) > VOLT * 0.67; }
  lit(id) { return works(this.net, id); }
  get stage() { return this.done || this.tested ? 'done' : this.fixed ? 'restore' : 'look'; }
  ask(q) { if (!this.asked.includes(q)) this.asked.push(q); return q; }
  flip(id) { this.sw[id] = !this.sw[id]; return this.solve(); }
  /** ما يمنع رفع قاطع: القفل، أو قطعة خارج الجدار ستصلها الكهرباء برفعه، ولو كان الرئيسي أو حماية التسرب. */
  blocks(id) { if (id === 'socket' && this.locked) return 'lock'; const br = { ...this.br, [id]: true }; return this.out && ['main', 'rcd', 'socket'].includes(id) && br.main && br.rcd && br.socket ? 'out' : ''; }
  breaker(id, on) { if (on && this.blocks(id)) return false; this.br[id] = on; this.iso = 0; this.dead.clear(); this.solve(); return true; }
  lock(on) { if (on && this.br.socket) return false; this.locked = on; if (!on) { this.iso = 0; this.dead.clear(); } return true; }
  /** الفاحص على فتحة الكهرباء. بعد الفصل والقفل: مقبس المكيف حي (1)، ثم المقبس الذي ستفتحه (2)، ثم المكيف (3). */
  probe(id) {
    const l = tester(this.net, 'L:' + id), v = l || (!this.br.socket && tester(this.net, 'N:' + id)); if (this.fed()) (this.seen[id] ||= {}).l = l;
    if (!this.br.socket && this.locked) { if (v) { if (this.iso === 0) this.iso = 1; else if (this.iso === 2) this.iso = 3; } else if (this.iso && id !== 'ac') { this.dead.add(id); this.iso = 2; } } return v;
  }
  /** لمبة التجربة: تضيء إن وصل السلكان معًا. */
  plug(id) { const v = this.alive(id); if (this.fed()) (this.seen[id] ||= {}).on = v; if (id === 'fridge' && this.fixed && this.fed() && v && !this.out) this.tested = true; return v; }
  proved(id) { return this.iso === 3 && this.dead.has(id); }
  /** يفك المقبس ويخرجه من علبته: لمس الأسلاك حية يصعقك. */
  pull(id) {
    if (this.out || id === 'ac') return 'busy'; if (tester(this.net, 'L:' + id) || tester(this.net, 'N:' + id)) { this.safe = false; this.shocks++; return 'shock'; }
    if (!this.proved(id)) this.safe = false; this.out = id; if (!this.opened.includes(id)) this.opened.push(id); return id === this.at && !this.fixed ? 'found' : 'tight';
  }
  fix() { if (this.fixed || this.out !== this.at) return false; this.fixed = true; this.faults = []; this.solve(); return true; }
  close() { if (!this.out) return false; this.out = null; return true; }
  /** العطل بين آخر مقبس يعمل وأول مقبس لا يعمل: فتح أحدهما تفكير سليم، وفتح غيرهما تخمين. */
  get wise() { const i = CHAIN.indexOf(this.at); return this.opened.every(k => k === CHAIN[i] || k === CHAIN[i + 1]); }
  finish({ clean = true, onTime = true } = {}) {
    if (!this.tested || this.done) return null; this.done = true; const first = this.wise, stars = { fix: true, safe: this.safe, craft: this.safe && first }, bonus = this.safe ? (clean ? 20 : 0) + (first ? 20 : 0) + (onTime ? 10 : 0) : 0;
    return { stars, count: 1 + stars.safe + stars.craft, pay: PAY, bonus, bill: 0, lost: 0, coins: PAY + bonus };
  }
  /** المقبسان اللذان يحصران العطل بما جُرّب فعلًا، أو null إن لم يكتمل. */
  get edge() { for (let i = 0; i < 3; i++) if (this.seen[CHAIN[i]]?.on === true && this.seen[CHAIN[i + 1]]?.on === false) return [CHAIN[i], CHAIN[i + 1]]; return null; }
  /** الخطوة التالية: ‏[النص، ما يُلمس]. */
  next() {
    const RAISE = { main: 'ارفع القاطع الرئيسي.', rcd: 'ارفع قاطع حماية التسرب.', socket: 'ارفع قاطع المقابس.', ac: 'ارفع قاطع المكيف، لتجرّب الفاحص على مقبسه.' }, up = id => [RAISE[this.down(id)], 'board'];
    if (this.done) return ['ارجع إلى بيتك.', 'exit']; if (!this.asked.includes('how')) return ['اسأل أم يوسف عن العطل.', 'host'];
    if (this.tested) return this.fed() ? ['أخبر أم يوسف أن الثلاجة تعمل.', 'host'] : up();
    if (this.fixed) return this.out ? ['أعد المقبس إلى مكانه.', this.out] : this.locked ? ['أزل القفل عن قاطع المقابس.', 'board'] : !this.fed() ? up() : ['جرّب مقبس الثلاجة بلمبة التجربة.', 'fridge'];
    const E = this.edge; if (this.out) return [this.out === this.at ? 'ثبّت السلك المنفلت.' : E ? 'أعد هذا المقبس، وافتح الآخر.' : 'أعد هذا المقبس إلى مكانه.', this.out];
    if (!E) { if (this.locked) return ['أزل القفل عن قاطع المقابس.', 'board']; if (!this.fed()) return up(); const k = [...CHAIN].reverse().find(q => this.seen[q]?.on === undefined); return [`جرّب ${NAMES[k]} بلمبة التجربة.`, k]; }
    if (this.br.socket) return ['افصل قاطع المقابس قبل أن تفتح أي مقبس.', 'board']; if (!this.locked) return ['ضع القفل على القاطع، حتى لا يرفعه أحد وأنت تعمل.', 'board'];
    const t = this.opened.includes(this.at) ? this.at : this.opened.includes(E[0]) ? E[1] : E[0]; if (this.dead.size && !this.dead.has(t) && this.iso === 3) return [`افحص ${NAMES[t]}: يجب ألا يضيء الفاحص.`, t];
    if ((this.iso === 0 || this.iso === 2) && !this.fed('ac')) return up('ac'); if (this.iso === 0) return ['جرّب الفاحص على مقبس المكيف، لتتأكد أنه سليم.', 'ac']; if (!this.dead.has(t)) return [`افحص ${NAMES[t]}: يجب ألا يضيء الفاحص.`, t];
    if (this.iso === 2) return ['أعد تجربة الفاحص على مقبس المكيف، لتتأكد أنه ما زال سليمًا.', 'ac']; return [`الآن أخرج ${NAMES[t]} من الجدار بأمان.`, t];
  }
}
