// تقدّم المتعلم والمفضلة. كل الواجهة تمر من هنا، فاستبدال التخزين المحلي بـ Firestore
// لاحقًا يعني تعديل load/save فقط.
const KEY = 'hiw.v1';
const blank = () => ({ fav: [], views: {}, quiz: {}, last: null, theme: null });
let state = load();

function load() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* التخزين غير متاح */ } }

export const store = {
  isFav: id => state.fav.includes(id),
  favs: () => [...state.fav],
  toggleFav(id) { state.fav = this.isFav(id) ? state.fav.filter(x => x !== id) : [id, ...state.fav]; save(); return this.isFav(id); },
  visit(id) { state.views[id] = (state.views[id] || 0) + 1; state.last = id; save(); },
  last: () => state.last,
  mostViewed: () => Object.entries(state.views).sort((a, b) => b[1] - a[1]),
  /** أفضل نتيجة اختبار، من 0 إلى 1 */
  score: id => state.quiz[id],
  saveScore(id, s) { state.quiz[id] = Math.max(s, state.quiz[id] || 0); save(); },
  status(id) { return state.quiz[id] >= 0.6 ? 'done' : state.views[id] ? 'started' : 'new'; },
  theme: () => state.theme,
  setTheme(t) { state.theme = t; save(); },
};
