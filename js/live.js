// ما يغيّره المطور من لوحته ويراه كل زائر دون نشر: إعلان أعلى الموقع، وألعاب متوقفة، وإيقاف التسجيل أو البلاغات.
// يُقرأ من مستند عام واحد (site/public) بطلب خفيف، دون تحميل مكتبة Firebase.
import config from './firebase-config.js';
import { esc } from './ui.js';

const KEY = 'hiw.live', SEEN = 'hiw.seen', FREE = { note: '', link: '', until: 0, off: [], join: true, msgs: true };
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch { /* التخزين غير متاح */ } };
let state = FREE, at = 0, letter = false; try { const c = JSON.parse(get(KEY)); if (c) { state = { ...FREE, ...c.s, off: Array.isArray(c.s?.off) ? c.s.off : [] }; at = c.at || 0; } } catch { /* نسخة تالفة */ }
export const live = () => state, isOff = id => state.off.includes(id);

// قسم «العب وتعلّم» مخفي مؤقتًا عن الزوار، ويظهر لحساب المطور وحده (الأنماط تخفي كل رابط إليه ما لم يكن على الصفحة صنف dev)
export const isOwner = () => get('hiw.dev') === '1';
const mark = () => globalThis.document?.documentElement.classList.toggle('dev', isOwner()); mark();
export function setDev(v) { if (v === isOwner()) return; put('hiw.dev', v ? '1' : '0'); mark(); if (location.hash.startsWith('#games')) dispatchEvent(new Event('hiw-gate')); }

/** شريط أعلى الموقع: رسالة خاصة من المطور أولًا، ثم الإعلان العام. */
function bar() {
  const el = document.getElementById('news'); if (!el) return; const on = state.note && (!state.until || state.until > Date.now()) && get(SEEN) !== state.note;
  el.hidden = !letter && !on; if (el.hidden) { el.replaceChildren(); return; }
  el.innerHTML = `<div class="wrap"><p>${letter ? 'لديك رسالة من مطور الموقع. <a href="#account">اقرأها</a>' : esc(state.note) + (state.link ? ` <a href="#${esc(state.link)}">افتح</a>` : '')}</p>${letter ? '' : '<button type="button" aria-label="أخفِ الإعلان">✕</button>'}</div>`;
  el.querySelector('button')?.addEventListener('click', () => { put(SEEN, state.note); bar(); });
}
export const setLetter = v => { letter = v; bar(); };
export function setLive(s) {
  const was = state.off.join(); state = { ...FREE, ...s }; at = Date.now(); put(KEY, JSON.stringify({ s: state, at })); bar();
  // تُعاد الصفحة إن كانت قائمة الألعاب أو لعبة أُوقفت الآن، ولا يُقطع لاعب في لعبة أخرى
  if (was !== state.off.join() && (/^#games(-control)?$/.test(location.hash) || state.off.includes(location.hash.slice(7)))) dispatchEvent(new Event('hiw-gate'));
}
const local = /^(localhost|127\.|\[)/.test(location.hostname);
export async function refresh() {
  bar(); if (!config || (local && !config.emulator) || Date.now() - at < 6e5) return;
  try {
    const r = await fetch(`${config.emulator ? 'http://127.0.0.1:8085' : 'https://firestore.googleapis.com'}/v1/projects/${config.projectId}/databases/(default)/documents/site/public?key=${config.apiKey}`);
    if (r.status === 404) return setLive(FREE); if (!r.ok) return;
    const f = (await r.json()).fields || {}; setLive({ note: f.note?.stringValue || '', link: f.link?.stringValue || '', until: f.until?.timestampValue ? Date.parse(f.until.timestampValue) : 0, off: (f.off?.arrayValue?.values || []).map(v => v.stringValue), join: f.join?.booleanValue !== false, msgs: f.msgs?.booleanValue !== false });
  } catch { /* دون اتصال: تبقى آخر نسخة */ }
}
