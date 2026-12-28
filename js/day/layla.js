// مهمة أم ليلى «الغرفة المظلمة»: منطقها كله بلا رسم. العطل في الشبكة، والنتائج من حلها، والنجوم والأجر مما فعله اللاعب.
import { drop, house, tester, works } from './net.js';
export const LAYLA = { circuits: [{ id: 'light', in: 10 }, { id: 'socket', in: 16 }], loads: [{ id: 'salon', on: 'light', sw: 'salon', w: 9 }, { id: 'hall', on: 'light', sw: 'hall', w: 9 }, { id: 'tv', on: 'socket', w: 90 }] };
/** الأسباب الثلاثة. say: مقطع كلامها المسجل حين يُسأل «كيف انطفأت؟». */
export const CAUSES = {
  lamp: { name: 'اللمبة محترقة', say: 'layla_02a', faults: [{ t: 'burnt', at: 'salon' }] },
  wire: { name: 'سلك مفصول خلف المفتاح', say: 'layla_02b', faults: [{ t: 'open', at: 'salon.out' }] },
  breaker: { name: 'قاطع الإنارة مفصول', say: 'layla_02c', faults: [], down: true },
};
/** نقاط الفحص، ومكان العمل الذي تُلمس أسلاكه عندها. */
export const SPOTS = { holder: 'H:salon', swIn: 'L:salon', swOut: 'S:salon', socket: 'L:tv' };
const PAY = 100, LAMP = 10, WORK = { lamp: ['holder'], wire: ['swIn', 'swOut'] };

export class Mission {
  constructor(cause = Object.keys(CAUSES)[Math.floor(Math.random() * 3)]) {
    const c = CAUSES[cause]; this.cause = cause; this.faults = [...c.faults]; this.br = { main: true, rcd: true, light: !c.down, socket: true }; this.sw = { salon: true, hall: true };
    this.locked = false; this.asked = []; this.checks = new Set(); this.guess = []; this.waste = 0; this.used = 0; this.safe = true; this.shocks = 0; this.iso = 0; this.dead = new Set(); this.fixed = false; this.tested = false; this.done = false; this.stage = 'look'; this.failed = false; this.solve();
  }
  solve() { this.net = house(LAYLA, this, this.faults); drop(this.net, this.br); this.tested = false; return this; }
  /** هل تصل الكهرباء إلى دائرة؟ الرئيسي وحماية التسرب وقاطعها. */
  fed(id = 'light') { return this.br.main && this.br.rcd && this.br[id]; }
  /** القاطع الذي يجب رفعه حتى تعود الكهرباء إلى الدائرة. */
  down(id) { return ['main', 'rcd', id].find(k => !this.br[k]); }
  lit(id = 'salon') { return works(this.net, id); }
  ask(q) { if (!this.asked.includes(q)) this.asked.push(q); return q === 'how' ? CAUSES[this.cause].say : q === 'touched' ? 'layla_03' : null; }
  flip(id) { this.sw[id] = !this.sw[id]; return this.solve(); }
  /** القاطع المؤمَّن بالقفل لا يُرفع. ورفع القاطع يُلغي إثبات انعدام الجهد. */
  breaker(id, on) { if (on && id === 'light' && this.locked) return false; this.br[id] = on; if (on && id === 'light' && this.stage === 'work' && this.guess.at(-1) === 'breaker') this.stage = 'restore'; this.iso = 0; this.dead.clear(); if (id === 'light') this.checks.add('board'); this.solve(); return true; }
  lock(on) { if (on && this.br.light) return false; this.locked = on; if (!on) { this.iso = 0; this.dead.clear(); } return true; }
  look() { this.checks.add('board'); return this.br.light; }
  /** الفاحص. بعد الفصل والقفل: جرّبه على نقطة حية (1)، ثم افحص مكان العمل (2)، ثم أعد تجربته (3). */
  probe(spot) {
    const v = tester(this.net, SPOTS[spot]) || (spot === 'holder' && tester(this.net, 'N:salon')); this.checks.add(spot);   // الحامل يُفحص طوره ومحايده
    if (!this.br.light && this.locked) { if (v) { if (this.iso === 0) this.iso = 1; else if (this.iso === 2) this.iso = 3; } else if (this.iso) { this.dead.add(spot); this.iso = 2; } }
    return v;
  }
  /** هل ثبت أن مكان العمل بلا كهرباء؟ */
  proved(job) { return this.iso === 3 && WORK[job].every(k => this.dead.has(k)); }
  /** التشخيص بعد فحص واحد على الأقل. الخطأ مسموح وله ثمن. */
  diagnose(c) { if (!this.checks.size || this.stage !== 'look') return null; this.guess.push(c); this.stage = c === 'breaker' && this.br.light ? 'restore' : 'work'; this.failed = false; return c === this.cause; }
  /** لمس الأسلاك: 'shock' إن كانت حية، ويعود الحال إلى ما قبل اللمس. */
  work(job) {
    if (this.stage !== 'work' || this.guess.at(-1) !== job) return 'guess';
    if (WORK[job].some(k => tester(this.net, SPOTS[k]))) { this.safe = false; this.shocks++; return 'shock'; }
    if (!this.proved(job)) this.safe = false;
    if (job === 'lamp') this.used++;
    const f = CAUSES[job].faults[0], n = this.faults.length; this.faults = this.faults.filter(x => x.t !== f.t || x.at !== f.at); const ok = this.faults.length < n; if (!ok && job === 'lamp') this.waste++;
    this.stage = 'restore'; this.solve(); return ok ? 'fixed' : 'same';
  }
  /** الاختبار بعد الإصلاح: هل تعمل؟ وهل يطفئها المفتاح؟ */
  test() { const was = this.sw.salon; this.sw.salon = true; this.solve(); const on = this.lit(); this.sw.salon = false; this.solve(); const off = !this.lit(); this.sw.salon = was; this.solve(); this.tested = on && off; if (this.stage === 'restore' && this.fed()) { this.stage = this.tested ? 'done' : 'look'; this.failed = !this.tested; } return this.tested; }
  /** التسليم: null قبل اختبار ناجح. */
  finish({ clean = true, onTime = true } = {}) {
    if (!this.tested || this.done) return null; this.done = true; const first = this.guess[0] === this.cause;
    const stars = { fix: true, safe: this.safe, craft: this.safe && first && !this.waste }, bonus = this.safe ? (clean ? 20 : 0) + (first ? 20 : 0) + (onTime ? 10 : 0) : 0;
    return { stars, count: 1 + stars.safe + stars.craft, pay: PAY, bonus, bill: (this.used - this.waste) * LAMP, lost: this.waste * LAMP, coins: PAY + bonus - this.waste * LAMP };
  }
  /** الخطوة التالية: ‏[النص، ما يُلمس]. رتبة صبي تلميحاتها كثيرة. */
  next() {
    const g = this.guess.at(-1), at = { lamp: 'lamp', wire: 'swSalon' }[g];
    if (this.done) return ['ارجع إلى بيتك.', 'exit'];
    const RAISE = { main: 'ارفع القاطع الرئيسي.', rcd: 'ارفع قاطع حماية التسرب.', light: 'ارفع قاطع الإنارة.', socket: 'ارفع قاطع المقابس، لتجرّب الفاحص على المقبس.' };
    if (this.stage === 'done' && !this.fed()) return [RAISE[this.down('light')], 'board'];
    if (this.stage === 'done') return ['أخبر أم ليلى أن اللمبة تعمل.', 'host'];
    if (!this.asked.includes('how')) return ['اسأل أم ليلى عن العطل.', 'host'];
    if (this.stage === 'look') return !this.checks.size ? ['افحص المفتاح أو اللمبة أو لوحة الكهرباء.', 'swSalon'] : this.failed ? ['لم تعمل. افحص مكانًا آخر، ثم اختر سببًا غيره.', null] : ['افحص أكثر، أو اضغط «اختر السبب».', null];
    if (this.stage === 'restore') return this.locked ? ['أزل القفل عن قاطع الإنارة.', 'board'] : !this.fed() ? [RAISE[this.down('light')], 'board'] : ['اضغط مفتاح الصالون وجرّب اللمبة.', 'swSalon'];
    if (g === 'breaker') return [RAISE[this.down('light')], 'board'];
    if (this.br.light && !this.br.main) return ['ارفع الرئيسي وافصل قاطع الإنارة وحده، لتبقى المقابس حية فتجرّب الفاحص.', 'board'];
    if (this.br.light) return ['افصل قاطع الإنارة أولًا.', 'board'];
    if (!this.locked) return ['ضع القفل على القاطع، حتى لا يرفعه أحد وأنت تعمل.', 'board'];
    if ((this.iso === 0 || this.iso === 2) && !this.fed('socket')) return [RAISE[this.down('socket')], 'board'];
    if (this.iso === 0) return ['جرّب الفاحص على مقبس فيه كهرباء، لتتأكد أنه سليم.', 'socket'];
    if (!WORK[g].every(k => this.dead.has(k))) return [g === 'lamp' ? 'افحص حامل اللمبة: هل بقيت فيه كهرباء؟' : 'افحص سلكي المفتاح: هل بقيت فيهما كهرباء؟', at];
    if (this.iso === 2) return ['أعد تجربة الفاحص على المقبس، لتتأكد أنه ما زال سليمًا.', 'socket'];
    return [g === 'lamp' ? 'الآن غيّر اللمبة بأمان.' : 'الآن ثبّت السلك بأمان.', at];
  }
}
