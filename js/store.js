// تقدّم المتعلم والمفضلة والسجل والإعدادات. كل الواجهة تمر من هنا، فاستبدال التخزين المحلي
// بـ Firestore لاحقًا يعني تعديل load/save فقط. المفاتيح القديمة تبقى مقروءة.
const KEY = 'hiw.v1';
const blank = () => ({ fav: [], views: {}, seen: {}, quiz: {}, exp: {}, last: null, theme: null, motion: null, text: null, lab: null });
let state = load();

function load() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* التخزين غير متاح */ } }

/** يطبّق الإعدادات على الصفحة. نسخة مختصرة منه في index.html لمنع الوميض. */
function apply() {
  const d = document.documentElement.dataset;
  for (const k of ['theme', 'motion', 'text']) state[k] ? d[k] = state[k] : delete d[k];
}

export const store = {
  isFav: id => state.fav.includes(id),
  favs: () => [...state.fav],
  toggleFav(id) { state.fav = this.isFav(id) ? state.fav.filter(x => x !== id) : [id, ...state.fav]; save(); return this.isFav(id); },
  visit(id) { state.views[id] = (state.views[id] || 0) + 1; state.seen[id] = Date.now(); state.last = id; save(); },
  last: () => state.last,
  mostViewed: () => Object.entries(state.views).sort((a, b) => b[1] - a[1]),
  /** [id, وقت آخر زيارة] من الأحدث؛ زيارات الإصدار الأول بلا وقت. */
  history: () => Object.keys(state.views).map(id => [id, state.seen[id] || 0]).sort((a, b) => b[1] - a[1]),
  clearHistory() { state.views = {}; state.seen = {}; state.last = null; save(); },
  score: id => state.quiz[id],
  saveScore(id, s) { state.quiz[id] = Math.max(s, state.quiz[id] || 0); save(); },
  status(id) { return state.quiz[id] >= 0.6 ? 'done' : state.views[id] ? 'started' : 'new'; },
  expDone: id => !!state.exp[id],
  finishExp(id) { state.exp[id] = 1; save(); },
  resetProgress() { state.quiz = {}; state.exp = {}; save(); },
  setting: k => state[k],
  set(k, v) { state[k] = v || null; save(); apply(); },
  lab: () => state.lab,
  saveLab(parts) { state.lab = parts; save(); },
};
