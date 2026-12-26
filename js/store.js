// المفضلة والسجل والإعدادات. كل الواجهة تمر من هنا، فاستبدال التخزين المحلي
// بـ Firestore لاحقًا يعني تعديل load/save فقط. المفاتيح القديمة تبقى مقروءة.
const KEY = 'hiw.v1';
const blank = () => ({ fav: [], views: {}, seen: {}, last: null, at: null, theme: null, motion: null, text: null, nocount: null, lab: null, toured: false, goal: null, done: [], games: [] });
let state = load();

function load() {
  // quiz وexp بقايا إصدار سابق كان فيه اختبارات
  try { const { quiz, exp, ...old } = JSON.parse(localStorage.getItem(KEY)) || {}; return clean(old); } catch { return blank(); }
}
/** لا يُقبل من المحفوظ إلا ما كان بالنوع الصحيح، فالبيانات التالفة أو المعدّلة لا تعطل الموقع. */
function clean(old) {
  const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).filter(([, v]) => Number.isFinite(v))) : {};
  const pick = (v, ok) => ok.includes(v) ? v : null;
  return { ...blank(), fav: Array.isArray(old.fav) ? old.fav.filter(x => typeof x === 'string') : [], goal: pick(old.goal, ['home', 'elec', 'tech', 'all']), games: Array.isArray(old.games) ? old.games.filter(x => typeof x === 'string') : [], done: Array.isArray(old.done) ? old.done.filter(x => typeof x === 'string') : [], views: obj(old.views), seen: obj(old.seen),
    last: typeof old.last === 'string' ? old.last : null, at: /^[a-z]+$/.test(old.at) ? old.at : null, theme: pick(old.theme, ['light', 'dark']), motion: pick(old.motion, ['on', 'off']), text: pick(old.text, ['lg', 'xl']), nocount: pick(old.nocount, ['on']), lab: Array.isArray(old.lab) && old.lab.every(p => p && typeof p === 'object') ? old.lab : null, toured: old.toured === true };
}
let onSave = null;
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* التخزين غير متاح */ } onSave?.(); }

/** يطبّق الإعدادات على الصفحة. نسخة مختصرة منه في index.html لمنع الوميض. */
function apply() {
  const d = document.documentElement.dataset;
  for (const k of ['theme', 'motion', 'text']) state[k] ? d[k] = state[k] : delete d[k];
  // لون شريط الحالة يتبع مظهر الموقع لا الجهاز وحده
  document.querySelectorAll('meta[name=theme-color]').forEach((m, i) => { m.content = (state.theme || (i ? 'dark' : 'light')) === 'dark' ? '#0b1524' : '#ffffff'; });
}

export const store = {
  isFav: id => state.fav.includes(id),
  favs: () => [...state.fav],
  toggleFav(id) { state.fav = this.isFav(id) ? state.fav.filter(x => x !== id) : [id, ...state.fav]; save(); return this.isFav(id); },
  visit(id) { state.views[id] = (state.views[id] || 0) + 1; state.seen[id] = Date.now(); if (state.last !== id) state.at = null; state.last = id; save(); },
  /** القسم الذي بلغه القارئ في آخر موضوع. */
  at: () => state.at,
  setAt(k) { state.at = k === 'overview' ? null : k; save(); },
  /** ما يُحفظ في الحساب: المفضلة والمحطات والألعاب والمسار. لا سجل المشاهدة. */
  progress: () => ({ fav: [...state.fav], done: [...state.done], games: [...state.games], goal: state.goal }),
  setProgress(p) { state = clean({ ...state, fav: p.fav, done: p.done, games: p.games, goal: p.goal }); save(); },
  onSave(f) { onSave = f; },
  dump: () => JSON.stringify(state, null, 1),
  /** يستعيد نسخة صدّرها الزائر بعد تنقيتها. يعيد false إن لم تكن نسخة صالحة. */
  restore(text) { try { const o = JSON.parse(text); if (!o || typeof o !== 'object' || !Array.isArray(o.fav) || !Array.isArray(o.done)) return false; const { quiz, exp, ...rest } = o; state = clean(rest); save(); apply(); return true; } catch { return false; } },
  seen: id => !!state.views[id],
  last: () => state.last,
  mostViewed: () => Object.entries(state.views).sort((a, b) => b[1] - a[1]),
  /** [id, وقت آخر زيارة] من الأحدث؛ زيارات الإصدار الأول بلا وقت. */
  history: () => Object.keys(state.views).map(id => [id, state.seen[id] || 0]).sort((a, b) => b[1] - a[1]),
  clearHistory() { state.views = {}; state.seen = {}; state.last = null; save(); },
  /** المسار: ما اختاره الزائر، والمحطات التي أنهاها. المحطة المنتهية تُحسب في كل المسارات. */
  goal: () => state.goal,
  setGoal(id) { state.goal = id; save(); },
  isDone: h => state.done.includes(h),
  setDone(h, on) { state.done = on ? [...new Set([...state.done, h])] : state.done.filter(x => x !== h); save(); },
  clearPath() { state.goal = null; state.done = []; save(); },
  /** الألعاب التي أنهاها الزائر. */
  won: id => state.games.includes(id),
  win(id) { if (!state.games.includes(id)) { state.games.push(id); save(); } },
  setting: k => state[k],
  set(k, v) { state[k] = v || null; save(); apply(); },
  toured: () => state.toured,
  setToured() { state.toured = true; save(); },
  lab: () => state.lab,
  saveLab(parts) { state.lab = parts; save(); },
};
