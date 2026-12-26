// الحساب وحفظ التقدّم. مكتبة Firebase تُحمَّل عند الحاجة فقط: صفحة الحساب، أو زائر سبق أن سجّل دخوله.
import config from './firebase-config.js';
import { store } from './store.js';
import { merge } from './merge.js';
import PLANS from './plans.js';
import { live, setLetter, setLive, setDev } from './live.js';

export const enabled = !!config;
const NAME = 'hiw.name', BAN = 'hiw.ban', FLAG = 'hiw.acc', BASE = 'hiw.base';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* التخزين غير متاح */ } };
let F, auth, db, loading, user = null, timer = 0, busy = null, savedAt = 0, failed = false, applying = false;
const subs = new Set(), tell = () => subs.forEach(f => f());
export const onAccount = f => { subs.add(f); return () => subs.delete(f); };
export const who = () => user, lastSaved = () => savedAt, saveFailed = () => failed;

/** يحمّل المكتبة ويعيد المستخدم الحالي أو null. */
export const start = () => loading ??= (async () => {
  F = await import('../vendor/firebase.min.js'); const { emulator, ...opts } = config, app = F.initializeApp(opts);
  auth = F.initializeAuth(app, { persistence: F.browserLocalPersistence, popupRedirectResolver: F.browserPopupRedirectResolver }); auth.languageCode = 'ar'; db = F.getFirestore(app);
  if (emulator) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8085); }
  await new Promise(ok => F.onAuthStateChanged(auth, u => { user = u; put(FLAG, u ? '1' : null); letterOf = ''; if (!u) { myname = ''; gate(null); setLetter(false); } tell(); ok(); if (u) sync().catch(() => {}); if (u) isDev().then(setDev, () => {}); else setDev(false); }));
  return user;
})().catch(e => { loading = null; throw e; });

const base = () => { try { const b = JSON.parse(get(BASE)); return b?.uid === user.uid ? b : null; } catch { return null; } };
/* اسم المستخدم إجباري بعد الدخول: ما دام ناقصًا تُفتح صفحة الحساب مكان بقية الصفحات. */
let myname = '', legacy = false;
export const myName = () => myname, needName = () => get(NAME) === '?';
function gate(v) { const was = needName(); put(NAME, v); if (was !== needName()) dispatchEvent(new Event('hiw-gate')); }
export const cleanName = s => s.trim().replace(/^@/, '').toLowerCase().replace(/[إأآ]/g, 'ا'), goodName = s => /^[a-z0-9_ء-غف-ي]{3,20}$/.test(s);
export async function setName(raw) {
  const name = cleanName(raw), u = user; if (!goodName(name)) throw { code: 'x/bad-name' };
  const sure = await verified(u), ref = F.doc(db, 'users', u.uid), snap = await F.getDoc(ref); if (!snap.exists() && !live().join) throw { code: 'x/closed' };
  const out = merge(store.progress(), snap.exists() ? snap.data() : null, base()), b = F.writeBatch(db);
  b.set(F.doc(db, 'names', name), { uid: u.uid, at: F.serverTimestamp() }); b.set(ref, { ...out, name, email: u.email, sure, at: F.serverTimestamp() });
  try { await b.commit(); } catch (e) { throw e.code === 'permission-denied' ? { code: 'x/name-taken' } : e; }
  myname = name; gate(null); await sync(); tell();
}
/** رسالة خاصة من المطور: {text, at} أو null. تُفحص مرة عند فتح الموقع. */
let letterOf = '';
export const letter = async () => { const s = await F.getDoc(F.doc(db, 'notes', user.uid)); return s.exists() ? { text: s.data().text, at: s.data().at?.toDate() } : null; };
export const dropLetter = async () => { await F.deleteDoc(F.doc(db, 'notes', user.uid)); setLetter(false); };
/** الحظر: نسخة منه على الجهاز ليظهر من أول لحظة، والقرار في قواعد Firestore. */
export function blocked() { try { const b = JSON.parse(get(BAN)); return b && (!b.until || b.until > Date.now()) ? b : null; } catch { return null; } }
let note = ''; export const notice = () => { const n = note; note = ''; return n; };
const banOf = async uid => { const s = await F.getDoc(F.doc(db, 'bans', uid)); return s.exists() ? { ...s.data(), id: uid, until: s.data().until?.toDate() || null } : null; };
async function checkBan(u) {
  let b; try { b = await banOf(u.uid); } catch (e) { if (e.code === 'permission-denied') { b = null; legacy = true; } else throw e; }   // legacy: قواعد المشروع أقدم من هذه النسخة
  if (user !== u) return true;
  if (b?.kind === 'gone') {
    note = 'حذف مطور الموقع هذا الحساب، فلا يمكن الدخول به.'; const mine = base(); await F.signOut(auth);
    if (mine) store.setProgress({ fav: [], done: [], games: [], goal: null }); put(BASE, null); put(BAN, null); return true;
  }
  const was = !!blocked(), on = !!b && (!b.until || b.until > new Date()); put(BAN, on ? JSON.stringify({ until: b.until ? +b.until : 0, why: b.why }) : null);
  if (was !== on) dispatchEvent(new Event('hiw-gate')); return on;
}
/** هل أكّد صاحب الحساب بريده؟ القيمة من رمز الدخول، والقواعد ترفض غيرها. */
async function verified(u) {
  let c = (await u.getIdTokenResult()).claims; if (!c.email_verified) { await u.reload(); if (u.emailVerified) c = (await u.getIdTokenResult(true)).claims; }
  return !!c.email_verified;
}
/** يجمع ما في الجهاز وما في الحساب، ثم يحفظ الناتج في الاثنين. */
export function sync() {
  if (!user) return Promise.resolve(false);
  return busy ??= (async () => {
    clearTimeout(timer); timer = 0; const u = user, sure = await verified(u), ref = F.doc(db, 'users', u.uid);
    // القواعد تمنع المحظور من قراءة مستنده، فلا يُقرأ مستند الحظر إلا عند الرفض أو عند حساب بلا مستند
    let snap; try { snap = await F.getDoc(ref); } catch (e) { if (e.code !== 'permission-denied') throw e; if (await checkBan(u)) return false; throw e; }
    const far = snap.exists() ? snap.data() : null; if (user !== u) return false; if (!far) { if (await checkBan(u)) return false; } else if (get(BAN)) { put(BAN, null); dispatchEvent(new Event('hiw-gate')); }
    if (!legacy && !far?.name) { gate('?'); tell(); return false; }
    myname = far?.name || ''; gate(null); early.splice(0).forEach(x => report(...x)); if (letterOf !== u.uid) { letterOf = u.uid; letter().then(n => { if (user === u) setLetter(!!n); }).catch(() => {}); } const near = store.progress(), out = merge(near, far, base());
    if (!far || JSON.stringify(merge(far, null, null)) !== JSON.stringify(out) || far.email !== u.email || far.sure !== sure || !(Date.now() - far.at?.toMillis() < 432e5)) {
      const put1 = () => F.setDoc(ref, { ...out, ...(myname && { name: myname }), email: u.email, sure, at: F.serverTimestamp() });
      // القواعد تسمح بحفظ واحد كل ثانيتين، فإن سبقه حفظ من جهاز آخر أُعيدت المحاولة مرة
      try { await put1(); } catch (e) { if (e.code !== 'permission-denied' || !far) throw e; await new Promise(r => setTimeout(r, 2500)); if (user !== u) return false; await put1(); }
    }
    if (user !== u) return false;
    // ما تغيّر في الجهاز أثناء الحفظ يبقى، ويُرفع في الجولة التالية
    applying = true; const now = merge(store.progress(), out, near); store.setProgress(now); applying = false;
    put(BASE, JSON.stringify({ uid: u.uid, ...out })); savedAt = Date.now(); failed = false; if (JSON.stringify(now) !== JSON.stringify(out)) later(); tell(); return true;
  })().catch(e => { if (user) { failed = true; tell(); } throw e; }).finally(() => { applying = false; busy = null; });
}
// كل حفظ يستهلك من حصة Firebase، فتُجمع التغييرات دقيقة، وتُحفظ فورًا عند مغادرة الصفحة. التقدّم محفوظ على الجهاز في كل حال.
function later() { if (applying || !user || timer) return; timer = setTimeout(() => { timer = 0; sync().catch(() => {}); }, 6e4); }

if (enabled) {
  store.onSave(later); addEventListener('online', () => { if (user && failed) sync().catch(() => {}); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && timer && user) sync().catch(() => {}); });
}
/** زائر سبق دخوله: نكمل جلسته بعد أن تهدأ الصفحة. */
export const signedBefore = () => !!get(FLAG);
export const resume = () => { if (enabled && get(FLAG)) start().catch(() => {}); };

export const google = async () => { await start(); return F.signInWithPopup(auth, new F.GoogleAuthProvider()); };
export const enter = async (mail, pass) => { await start(); return F.signInWithEmailAndPassword(auth, mail, pass); };
export const join = async (mail, pass) => { await start(); const r = await F.createUserWithEmailAndPassword(auth, mail, pass); F.sendEmailVerification(r.user).catch(() => {}); return r; };
export const forgot = async mail => { await start(); return F.sendPasswordResetEmail(auth, mail); };
/** الخروج: يُحفظ التقدّم أولًا، ثم يُزال من الجهاز. إن تعذّر الحفظ يفشل ولا يُحذف شيء، وforce يخرج ويُبقي التقدّم على الجهاز. */
export async function leave(force) {
  if (force || needName()) { await F.signOut(auth); put(BASE, null); return; }
  while (busy) await busy; await sync(); await F.signOut(auth); store.setProgress({ fav: [], done: [], games: [], goal: null }); put(BASE, null);
}
/** حذف الحساب نهائيًا. يُطلب إثبات الهوية أولًا، فلا تُحذف البيانات ثم يفشل حذف الحساب. */
export async function erase(pass) {
  const u = user, pw = u.providerData.some(p => p.providerId === 'password');
  await (pw && pass ? F.reauthenticateWithCredential(u, F.EmailAuthProvider.credential(u.email, pass)) : F.reauthenticateWithPopup(u, new F.GoogleAuthProvider()));
  while (busy) await busy.catch(() => {}); clearTimeout(timer); applying = true;
  await Promise.allSettled([['notes', u.uid], ['mods', u.uid]].map(p => F.deleteDoc(F.doc(db, ...p))));
  try { const b = F.writeBatch(db), mine = legacy ? [] : await msg.mine();
    b.delete(F.doc(db, 'users', u.uid)); b.delete(F.doc(db, 'subs', u.uid)); if (myname) b.delete(F.doc(db, 'names', myname)); mine.forEach(m => b.delete(F.doc(db, 'msgs', m.id))); [0, 1, 2, 3, 4].forEach(i => b.delete(F.doc(db, 'errs', `${u.uid}_${i}`))); await b.commit(); await F.deleteUser(u); put(BASE, null); } finally { applying = false; }
}
export const hasPassword = () => !!user?.providerData.some(p => p.providerId === 'password');

/* ---------- الصلاحيات. القرار الحقيقي في قواعد Firestore، وما هنا للعرض ---------- */
/** 'dev' للمطور، و'mod' للمشرف، و'' لغيرهما. */
export const role = async () => await isDev() ? 'dev' : await F.getDoc(F.doc(db, 'mods', user.uid)).then(s => s.exists() ? 'mod' : '', () => '');
/** كود هدية: مرة لكل حساب. يعيد تاريخ نهاية الاشتراك. */
export async function redeem(raw) {
  const code = raw.trim().toLowerCase(), u = user; if (!/^[a-z0-9]{6,20}$/.test(code)) throw { code: 'x/no-code' }; if (!await verified(u)) throw { code: 'x/unsure' };
  const ref = F.doc(db, 'codes', code), use = F.doc(db, 'uses', `${code}_${u.uid}`); if ((await F.getDoc(use)).exists()) throw { code: 'x/code-used' };
  for (let again = 0; ; again++) {
    const c = (await F.getDoc(ref)).data(); if (!c) throw { code: 'x/no-code' }; if (c.used >= c.max || (c.until && c.until.toMillis() < Date.now())) throw { code: 'x/code-over' };
    const until = new Date(Math.max(Date.now(), +await subOf() || 0) + c.days * 864e5), b = F.writeBatch(db);
    b.set(use, { code, uid: u.uid, at: F.serverTimestamp() }); b.update(ref, { used: c.used + 1 }); b.set(F.doc(db, 'subs', u.uid), { until: F.Timestamp.fromDate(until), by: u.uid, at: F.serverTimestamp(), code });
    try { await b.commit(); return until; } catch (e) { if (again > 1) throw e; }   // استعمله غيره في اللحظة نفسها: نعيد بالعدد الجديد
  }
}
/** عطل برمجي ظهر عند من سجّل دخوله، ليراه المطور. لا يُرسل العطل نفسه مرتين في الجلسة. */
const told = new Set(), early = [];   // early: عطل ظهر قبل اكتمال الدخول، يُرسل بعده
export function report(e, page) {
  if (!myname) { if (get(FLAG) && early.length < 5) early.push([e, page]); return; }
  if (legacy) return; const text = `${e?.name || 'Error'}: ${e?.message || e}${(String(e?.stack || '').match(/\/js\/[\w/.-]+\.js[^\s)]*/) || [''])[0].replace(/^/, ' ')}`.slice(0, 300);
  if (/Failed to fetch|NetworkError|Load failed|error loading dynamically|Importing a module|auth\//i.test(text) || told.has(text) || told.size > 4) return; told.add(text);
  const ua = navigator.userAgent, kind = `${/iPhone|iPad/.test(ua) ? 'iOS' : /Android/.test(ua) ? 'Android' : 'كمبيوتر'} · ${(ua.match(/(Edg|OPR|SamsungBrowser|Firefox|Chrome|Version)\/\d+/) || [''])[0]}`, n = [...text].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7) % 5;
  F.setDoc(F.doc(db, 'errs', `${user.uid}_${n}`), { uid: user.uid, text, page: String(page || '').slice(0, 80), ua: kind.slice(0, 60), at: F.serverTimestamp() }).catch(() => {});
}
export const isDev = async () => !!user && (await F.getDoc(F.doc(db, 'admins', user.uid))).exists();
export const subOf = async (uid = user.uid) => { const s = await F.getDoc(F.doc(db, 'subs', uid)); return s.exists() ? s.data().until.toDate() : null; };
const rows = s => s.docs.map(d => ({ ...d.data(), id: d.id, at: d.data().at?.toDate() }));
export const msg = {
  mine: async () => rows(await F.getDocs(F.query(F.collection(db, 'msgs'), F.where('uid', '==', user.uid), F.limit(10)))).sort((a, b) => b.at - a.at),
  /** الحدود نفسها في القواعد: 500 حرف، بلا روابط، وبريد مؤكد، ودقيقة بين رسالتين، و5 في 24 ساعة. */
  async send(kind, text, page) {
    if (!live().msgs) throw { code: 'x/msgs-off' };
    if (!await verified(user)) throw { code: 'x/unsure' }; if (/https?:|www\./i.test(text)) throw { code: 'x/links' };
    const all = await msg.mine(); if (all.some(m => m.text === text)) throw { code: 'x/again' };
    const ref = F.doc(db, 'rate', user.uid), r = (await F.getDoc(ref)).data(), now = Date.now(), fresh = !r || now - r.from.toMillis() > 864e5 + 5e3;
    if (!fresh && r.n >= 5) throw { code: 'x/daily' }; if (r && now - r.at.toMillis() < 62e3) throw { code: 'x/wait' };
    const used = new Set(all.map(m => m.id)), id = [...Array(10).keys()].map(i => `${user.uid}_${i}`).find(x => !used.has(x)); if (!id) throw { code: 'x/full' };
    const put = tie => { const b = F.writeBatch(db); b.set(ref, { n: fresh ? 1 : r.n + 1, from: fresh ? F.serverTimestamp() : r.from, at: F.serverTimestamp(), ...tie });
      b.set(F.doc(db, 'msgs', id), { uid: user.uid, name: myname, kind, text, page: page.slice(0, 80), at: F.serverTimestamp(), open: true, reply: '' }); return b.commit(); };
    // القواعد الجديدة تطلب معرّف الرسالة في العدّاد، والقديمة ترفضه
    try { await put({ msg: id }); } catch (e) { if (e.code !== 'permission-denied') throw e; await put({}); }
  },
  drop: id => F.deleteDoc(F.doc(db, 'msgs', id)),
  confirm: () => F.sendEmailVerification(user),
};
/** كل إجراء يُكتب مع سطره في السجل دفعة واحدة. */
const act = async (what, name, info, f) => { const b = F.writeBatch(db); await f(b); b.set(F.doc(F.collection(db, 'log')), { act: what, name: String(name || '').slice(0, 60), info: String(info || '').slice(0, 200), at: F.serverTimestamp(), by: user.uid }); await b.commit(); };
const full = d => Promise.all([subOf(d.id), banOf(d.id).catch(() => null), F.getDoc(F.doc(db, 'mods', d.id)).then(s => s.exists(), () => false)]).then(([until, ban, mod]) => ({ id: d.id, ...d.data(), at: d.data().at?.toDate(), until, ban, mod }));
const plain = v => v?.toDate ? v.toDate().toISOString() : Array.isArray(v) ? v.map(plain) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)])) : v;
export const dev = {
  async setLive(s, what, info) { await act('site', what, info, b => b.set(F.doc(db, 'site', 'public'), { note: s.note, link: s.link, until: s.until ? F.Timestamp.fromMillis(s.until) : null, off: s.off, join: s.join, msgs: s.msgs, at: F.serverTimestamp() })); setLive(s); },
  /** أحدث نسخة من المستند العام، لا نسخة الجهاز. */
  async site() { const d = (await F.getDoc(F.doc(db, 'site', 'public'))).data(); setLive(d ? { note: d.note, link: d.link, until: d.until?.toMillis() || 0, off: d.off, join: d.join, msgs: d.msgs } : {}); return live(); },
  logs: async () => rows(await F.getDocs(F.query(F.collection(db, 'log'), F.orderBy('at', 'desc'), F.limit(50)))),
  errs: async () => rows(await F.getDocs(F.query(F.collection(db, 'errs'), F.orderBy('at', 'desc'), F.limit(200)))),
  async clearErrs(ids) { for (let i = 0; i < ids.length; i += 200) { const b = F.writeBatch(db); ids.slice(i, i + 200).forEach(x => b.delete(F.doc(db, 'errs', x))); await b.commit(); } },
  codes: async () => rows(await F.getDocs(F.query(F.collection(db, 'codes'), F.orderBy('at', 'desc'), F.limit(50)))).map(c => ({ ...c, until: c.until?.toDate() || null })),
  async addCode(code, days, max, valid) { const ref = F.doc(db, 'codes', code); if ((await F.getDoc(ref)).exists()) throw { code: 'x/code-taken' }; await act('code', code, `${days} يومًا · ${max} مستخدم`, b => b.set(ref, { days, max, used: 0, until: valid ? F.Timestamp.fromMillis(Date.now() + valid * 864e5) : null, at: F.serverTimestamp(), by: user.uid })); },
  dropCode: code => act('uncode', code, '', b => b.delete(F.doc(db, 'codes', code))),
  /** اشتراكات تنتهي خلال 7 أيام، الأقرب أولًا. */
  async soon() { const c = F.collection(db, 'subs'), s = await F.getDocs(F.query(c, F.where('until', '>', F.Timestamp.now()), F.where('until', '<', F.Timestamp.fromMillis(Date.now() + 7 * 864e5)), F.orderBy('until'), F.limit(30))); return (await Promise.all(s.docs.map(async d => { const u = await F.getDoc(F.doc(db, 'users', d.id)); return u.exists() ? full(u) : null; }))).filter(Boolean); },
  mods: async () => rows(await F.getDocs(F.collection(db, 'mods'))),
  setMod: (u, on) => act(on ? 'mod' : 'unmod', u.name, '', b => on ? b.set(F.doc(db, 'mods', u.id), { name: u.name || '', at: F.serverTimestamp(), by: user.uid }) : b.delete(F.doc(db, 'mods', u.id))),
  note: (u, text) => act('note', u.name, '', b => b.set(F.doc(db, 'notes', u.id), { text, at: F.serverTimestamp(), by: user.uid })),
  /** نسخة من كل البيانات في ملف واحد. */
  async backup() { const out = { site: 'kahrabidia', at: new Date().toISOString() }; for (const c of ['users', 'names', 'subs', 'pays', 'bans', 'msgs', 'mods', 'notes', 'codes', 'uses', 'rate', 'log', 'errs']) out[c] = (await F.getDocs(F.collection(db, c))).docs.map(d => ({ id: d.id, ...plain(d.data()) })); out.public = plain((await F.getDoc(F.doc(db, 'site', 'public'))).data() || null); await act('backup', '', '', () => {}); return out; },
  count: async () => (await F.getCount(F.collection(db, 'users'))).data().count,
  active: async () => (await F.getCount(F.query(F.collection(db, 'subs'), F.where('until', '>', F.Timestamp.now())))).data().count,
  async users(who) { const c = F.collection(db, 'users'), q = who ? F.query(c, who.includes('@') && !who.startsWith('@') ? F.where('email', '==', who) : F.where('name', '==', cleanName(who)), F.limit(5)) : F.query(c, F.orderBy('at', 'desc'), F.limit(30)), s = await F.getDocs(q); return Promise.all(s.docs.map(full)); },
  bans: async () => (await F.getDocs(F.query(F.collection(db, 'bans'), F.orderBy('at', 'desc'), F.limit(100)))).docs.map(d => ({ ...d.data(), id: d.id, until: d.data().until?.toDate() || null })),
  /** days = 0: دائم. */
  async ban(u, days, why) { const until = days ? new Date(Date.now() + days * 864e5) : null; await act('ban', u.name, `${days ? `${days} يومًا` : 'دائم'}${why ? ` · ${why}` : ''}`, b => b.set(F.doc(db, 'bans', u.id), { kind: 'ban', until: until && F.Timestamp.fromDate(until), why, email: u.email || '', by: user.uid, at: F.serverTimestamp() })); return { kind: 'ban', until, why }; },
  unban: (uid, name) => act('unban', name || uid.slice(0, 8), '', b => b.delete(F.doc(db, 'bans', uid))),
  reset: u => act('reset', u.name, '', b => b.set(F.doc(db, 'users', u.id), { fav: [], done: [], games: [], goal: null, at: F.serverTimestamp() }, { merge: true })),
  /** يحذف بيانات اللاعب ويمنع الدخول بالحساب. سجل الدخول نفسه لا يُحذف إلا من لوحة Firebase. */
  async remove({ id: uid, name }) { await F.setDoc(F.doc(db, 'bans', uid), { kind: 'gone', until: null, why: '', by: user.uid, at: F.serverTimestamp() }); await act('remove', name, '', async b => { ['subs', 'mods', 'notes', 'users'].forEach(c => b.delete(F.doc(db, c, uid))); [0, 1, 2, 3, 4].forEach(i => b.delete(F.doc(db, 'errs', `${uid}_${i}`))); if (name) b.delete(F.doc(db, 'names', name)); (await F.getDocs(F.query(F.collection(db, 'msgs'), F.where('uid', '==', uid)))).docs.forEach(d => b.delete(d.ref)); }); },
  msgs: async () => rows(await F.getDocs(F.query(F.collection(db, 'msgs'), F.orderBy('at', 'desc'), F.limit(50)))),
  fresh: async () => (await F.getCount(F.query(F.collection(db, 'msgs'), F.where('open', '==', true)))).data().count,
  answer: (m, reply) => act('reply', m.name, reply.slice(0, 120), b => b.update(F.doc(db, 'msgs', m.id), { reply, open: false, by: user.uid })),
  drop: id => F.deleteDoc(F.doc(db, 'msgs', id)),
  me: () => user?.uid,
  /** يمدّد من نهاية الاشتراك الحالي إن كان ساريًا. */
  async grant(u, days) { const now = await subOf(u.id), from = Math.max(Date.now(), +now || 0), until = new Date(from + days * 864e5); await act('gift', u.name, `${days} يومًا`, b => b.set(F.doc(db, 'subs', u.id), { until: F.Timestamp.fromDate(until), by: user.uid, at: F.serverTimestamp() })); return until; },
  /** اشتراك مدفوع: يُمدَّد الاشتراك ويُسجَّل المبلغ معًا. */
  async paid(u, id) {
    const [plan, title, days, usd] = PLANS.find(p => p[0] === id), now = await subOf(u.id), until = new Date(Math.max(Date.now(), +now || 0) + days * 864e5);
    await act('paid', u.name, `${title} · ${usd}$`, b => {
    b.set(F.doc(db, 'subs', u.id), { until: F.Timestamp.fromDate(until), by: user.uid, at: F.serverTimestamp() });
    b.set(F.doc(F.collection(db, 'pays')), { uid: u.id, name: u.name || '', plan, usd, at: F.serverTimestamp(), by: user.uid }); }); return until;
  },
  pays: async () => rows(await F.getDocs(F.query(F.collection(db, 'pays'), F.orderBy('at', 'desc'), F.limit(20)))),
  unpay: p => act('unpay', p.name, `${p.usd}$`, b => b.delete(F.doc(db, 'pays', p.id))),
  /** الأرقام كلها عدّ في الخادم، بلا قراءة بيانات اللاعبين. */
  async stats() {
    const c = n => F.collection(db, n), num = async (n, ...w) => (await F.getCount(F.query(c(n), ...w))).data().count, ago = d => F.Timestamp.fromMillis(Date.now() - d * 864e5), since = d => F.where('at', '>=', ago(d));
    const money = async () => (await F.getAggregate(c('pays'), { t: F.sum('usd') })).data().t, m = new Date(), month = F.Timestamp.fromDate(new Date(m.getFullYear(), m.getMonth(), 1));
    const [all, d1, d7, d30, new7, new30, on, soon, over, total, mon, sold] = await Promise.all([num('users'), num('users', since(1)), num('users', since(7)), num('users', since(30)), num('names', since(7)), num('names', since(30)), num('subs', F.where('until', '>', ago(0))), num('subs', F.where('until', '>', ago(0)), F.where('until', '<', ago(-7))), num('subs', F.where('until', '<=', ago(0))), money(), F.getDocs(F.query(c('pays'), F.where('at', '>=', month))).then(s => s.docs.reduce((t, d) => t + d.data().usd, 0)), num('pays')]);
    return { all, d1, d7, d30, new7, new30, on, soon, over, total, mon, sold };
  },
  played: async ids => (await Promise.all(ids.map(async id => [id, (await F.getCount(F.query(F.collection(db, 'users'), F.where('games', 'array-contains', id)))).data().count]))).filter(x => x[1]).sort((a, b) => b[1] - a[1]),
  stop: u => act('stop', u.name, '', b => b.delete(F.doc(db, 'subs', u.id))),
};
const SAY = { closed: 'إنشاء الحسابات متوقف مؤقتًا. جرّب لاحقًا.', 'msgs-off': 'استقبال الرسائل متوقف مؤقتًا. جرّب لاحقًا.', 'no-code': 'هذا الكود غير موجود. تأكد من كتابته.', 'code-over': 'انتهى هذا الكود.', 'code-used': 'استعملت هذا الكود من قبل.', 'code-taken': 'هذا الكود موجود. اختر غيره.', unsure: 'أكّد بريدك أولًا من الرسالة التي وصلتك، ثم أرسل.', links: 'اكتب رسالتك دون روابط.', again: 'أرسلت هذه الرسالة من قبل.', daily: 'وصلت إلى 5 رسائل اليوم. أرسل الباقي غدًا.', wait: 'انتظر دقيقة ثم أرسل.', 'bad-name': 'اكتب من 3 إلى 20 حرفًا: حروف عربية أو إنجليزية وأرقام و _ بلا مسافات.', 'name-taken': 'هذا الاسم محجوز. جرّب اسمًا آخر.', full: 'لديك 10 رسائل. احذف واحدة قديمة ثم أرسل.', 'invalid-credential': 'البريد أو كلمة المرور غير صحيحة.', 'wrong-password': 'كلمة المرور غير صحيحة.', 'user-not-found': 'البريد أو كلمة المرور غير صحيحة.', 'email-already-in-use': 'هذا البريد له حساب. اختر «دخول».', 'invalid-email': 'اكتب البريد كاملًا، مثل name@example.com.', 'missing-email': 'اكتب بريدك أولًا.', 'weak-password': 'كلمة المرور ضعيفة. اكتب 8 أحرف أو أكثر.', 'password-does-not-meet-requirements': 'كلمة المرور ضعيفة. أضف أحرفًا وأرقامًا.', 'missing-password': 'اكتب كلمة المرور.', 'too-many-requests': 'محاولات كثيرة. انتظر دقائق ثم أعد المحاولة.', 'network-request-failed': 'تعذّر الاتصال. تأكد من الإنترنت.', 'popup-blocked': 'منع المتصفح نافذة Google. اسمح بالنوافذ المنبثقة، أو ادخل بالبريد.', 'popup-closed-by-user': 'أُغلقت نافذة Google قبل إكمال الدخول.', 'cancelled-popup-request': '', 'user-disabled': 'هذا الحساب موقوف.', 'user-mismatch': 'اخترت حسابًا آخر. اختر الحساب نفسه.', 'permission-denied': 'لا تملك صلاحية هذا الإجراء.' };
export const explain = e => { const k = String(e?.code || '').replace(/^\w+\//, ''); return k in SAY ? SAY[k] : navigator.onLine ? 'لم يكتمل الطلب. أعد المحاولة بعد قليل.' : 'أنت غير متصل بالإنترنت.'; };
