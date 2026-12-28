// مهمة أم سالم «اللمبة ترفرف»: منطقها بلا رسم. السبب يُعرف بالمراقبة: أي اللمبات ترفرف، ومتى. ثم يُعزل المكان المناسب للسبب.
export const CAUSES = {
  lamp: { name: 'اللمبة نفسها', key: 'light', at: 'lamp', part: 10 },
  dimmer: { name: 'مفتاح خفض الإضاءة', key: 'light', at: 'dim', part: 25 },
  screw: { name: 'برغي مرتخٍ في قاطع الإنارة', key: 'main', at: 'board', part: 0 },
};
/** ما يجب أن تراقبه: اللمبة بضوء قوي، وبضوء خافت، ولمبة المدخل. */
export const LOOKS = { full: 'لمبة الطاولة بضوء قوي', low: 'لمبة الطاولة بضوء خافت', hall: 'لمبة المدخل' };
/** عزم شد البرغي المكتوب على القاطع، وخطوة الشد، بوحدة نيوتن متر. */
export const TORQUE = 2, TURN = 0.5;
const PAY = 100;
export class Mission {
  constructor(cause = Object.keys(CAUSES)[Math.floor(Math.random() * 3)]) {
    this.cause = cause; this.br = { main: true, rcd: true, light: true, socket: true }; this.level = 'full'; this.asked = []; this.seen = {}; this.guess = []; this.stage = 'look'; this.locked = null; this.iso = 0;
    this.fixed = false; this.wrong = 0; this.waste = 0; this.used = 0; this.over = false; this.force = 0; this.safe = true; this.shocks = 0; this.tested = false; this.done = false; this.failed = false;
  }
  get g() { return this.guess.at(-1); }
  get key() { return CAUSES[this.g]?.key || 'light'; }
  fed(id = 'light') { return this.br.main && this.br.rcd && this.br[id]; }
  down(id = 'light') { return ['main', 'rcd', id].find(k => !this.br[k]); }
  lit() { return this.fed(); }
  /** هل ترفرف هذه اللمبة الآن؟ */
  flick(id) { if (!this.fed() || this.fixed) return false; return this.cause === 'screw' || (id === 'table' && (this.cause === 'lamp' || this.level === 'low')); }
  turn() { this.level = this.level === 'full' ? 'low' : 'full'; return this.level; }
  ask(q) { if (!this.asked.includes(q)) this.asked.push(q); }
  /** مراقبة لمبة: تُكتب في الدفتر. بعد الإصلاح هي نفسها الاختبار. null إن كانت مطفأة. */
  watch(id) {
    if (!this.fed()) return null; const k = id === 'hall' ? 'hall' : this.level, f = this.flick(id); this.seen[k] = f;
    if (this.stage === 'restore' && !this.locked) { if (f) { this.stage = 'look'; this.failed = true; this.wrong++; this.seen = { [k]: f }; } else if (Object.keys(LOOKS).every(q => this.seen[q] === false)) { this.tested = true; this.stage = 'done'; } }
    return f;
  }
  /** هل يكفي ما رآه ليعرف السبب؟ */
  get known() { const { full, low, hall } = this.seen; return hall === true || (full === true && hall === false) || (full === false && low === true); }
  diagnose(c) { if (this.stage !== 'look' || !Object.values(this.seen).some(Boolean)) return null; if (this.locked) return null; this.guess.push(c); this.stage = 'work'; this.failed = false; this.iso = 0; this.force = 0; return c === this.cause; }
  blocks(id) { return this.locked === id ? 'lock' : ''; }
  breaker(id, on) { if (on && (this.open || this.blocks(id))) return false; this.br[id] = on; if (on && this.fed(this.key === 'main' ? 'main' : 'light')) this.iso = 0; return true; }
  lock(on) { if (on) { if (this.stage !== 'work' || this.br[this.key]) return false; this.locked = this.key; } else { this.locked = null; this.iso = 0; } return true; }
  /** الفاحص على جهاز الإثبات: فيه جهد دائمًا، فيضيء إن كان الفاحص سليمًا. */
  prove() { if (this.locked) { if (this.iso === 0) this.iso = 1; else if (this.iso === 2) this.iso = 3; } return true; }
  /** هل في مكان العمل كهرباء؟ برغي القاطع يجاور ما يأتي من الرئيسي، فلا يكفي فصل قاطع الإنارة وحده. */
  live() { return this.key === 'main' ? this.br.main : this.fed(); }
  probe() { const v = this.live(); if (!v && this.locked && this.iso === 1) this.iso = 2; return v; }
  touch() { if (this.live()) { this.safe = false; this.shocks++; return false; } if (this.iso !== 3) this.safe = false; return true; }
  /** شد البرغي خطوة: ‏'more' لم يبلغ العزم، 'ok' بلغه، 'over' زاد عليه. null: لمس ما فيه كهرباء. */
  screw() { if (this.stage !== 'work' || this.g !== 'screw' || !this.touch()) return null; this.force += TURN; if (this.force > TORQUE) this.over = true; return this.force < TORQUE ? 'more' : this.force === TORQUE ? 'ok' : 'over'; }
  /** إنهاء العمل: تبديل القطعة، أو ترك البرغي بعد شده. */
  work() {
    if (this.stage !== 'work') return null; if (this.g === 'screw' ? this.force < TORQUE : !this.touch()) return this.g === 'screw' ? 'loose' : 'shock';
    const c = CAUSES[this.g]; if (c.part) this.used += c.part; this.stage = 'restore'; this.seen = {}; if (this.g === this.cause) { this.fixed = true; return 'fixed'; } if (c.part) this.waste += c.part; return 'same';
  }
  finish({ clean = true, onTime = true } = {}) {
    if (!this.tested || this.done) return null; this.done = true; const first = this.guess[0] === this.cause, stars = { fix: true, safe: this.safe, craft: this.safe && first && !this.over }, bonus = this.safe ? (clean ? 20 : 0) + (first ? 20 : 0) + (onTime ? 10 : 0) : 0;
    return { stars, count: 1 + stars.safe + stars.craft, pay: PAY, bonus, lost: this.waste, coins: PAY + bonus - this.waste };
  }
  next() {
    const RAISE = { main: 'ارفع القاطع الرئيسي.', rcd: 'ارفع قاطع حماية التسرب.', light: 'ارفع قاطع الإنارة.' }, look = s => { const { seen: q, level } = this; if (q[level] === undefined) return [`${s} لمبة الطاولة وهي بضوء ${level === 'full' ? 'قوي' : 'خافت'}.`, 'lamp']; const o = level === 'full' ? 'low' : 'full'; if (q[o] === undefined && !(s === 'راقب' && this.known)) return [`لُفّ مفتاح خفض الإضاءة، ليصير الضوء ${o === 'low' ? 'خافتًا' : 'قويًا'}.`, 'dim']; if (q.hall === undefined && !(s === 'راقب' && this.known)) return [`${s} لمبة المدخل.`, 'hall']; return null; };
    if (this.done) return ['ارجع إلى بيتك.', 'exit'];
    if (!this.asked.includes('how')) return ['اسأل أم سالم عن اللمبة.', 'host'];
    if (this.stage === 'done') return ['أخبر أم سالم أن الضوء ثابت.', 'host'];
    if (this.stage === 'look') { if (this.locked) return ['أزل القفل.', 'board']; if (!this.fed()) return [RAISE[this.down()], 'board']; if (!this.failed || !Object.values(this.seen).some(Boolean)) { const l = look('راقب'); if (l) return l; } return [this.failed ? 'ما زالت ترفرف. راقب من جديد، ثم اختر سببًا آخر.' : 'عرفتَ متى ترفرف. اضغط «اختر السبب».', null]; }
    if (this.stage === 'restore') { if (this.locked) return ['أزل القفل.', 'board']; if (!this.fed()) return [RAISE[this.down()], 'board']; return look('اختبر') || ['اختبر اللمبات.', 'lamp']; }
    const at = CAUSES[this.g].at, k = this.key; if (this.br[k]) return [k === 'main' ? 'افصل القاطع الرئيسي: العمل داخل اللوحة يحتاج إلى فصل البيت كله.' : 'افصل قاطع الإنارة.', 'board']; if (!this.locked) return [`ضع القفل على ${k === 'main' ? 'القاطع الرئيسي' : 'قاطع الإنارة'}.`, 'board'];
    if (this.iso === 0) return ['جرّب الفاحص على جهاز الإثبات فوق الطاولة.', 'unit']; if (this.iso === 1) return [{ lamp: 'افحص حامل اللمبة بالفاحص.', dimmer: 'افحص مفتاح خفض الإضاءة بالفاحص.', screw: 'افحص برغي قاطع الإنارة بالفاحص.' }[this.g], at]; if (this.iso === 2) return ['أعد تجربة الفاحص على جهاز الإثبات.', 'unit'];
    return [{ lamp: 'الآن ركّب لمبة جديدة.', dimmer: 'الآن ركّب مفتاحًا يناسب لمبات LED.', screw: `الآن شدّ البرغي حتى ${TORQUE} نيوتن متر.` }[this.g], at];
  }
}
