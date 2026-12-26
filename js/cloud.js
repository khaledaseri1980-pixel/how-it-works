// الحساب وحفظ التقدّم. مكتبة Firebase تُحمَّل عند الحاجة فقط: صفحة الحساب، أو زائر سبق أن سجّل دخوله.
import config from './firebase-config.js';
import { store } from './store.js';
import { merge } from './merge.js';
import PLANS from './plans.js';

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
  await new Promise(ok => F.onAuthStateChanged(auth, u => { user = u; put(FLAG, u ? '1' : null); if (!u) { myname = ''; gate(null); } tell(); ok(); if (u) sync().catch(() => {}); }));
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
  const sure = await verified(u), ref = F.doc(db, 'users', u.uid), snap = await F.getDoc(ref), out = merge(store.progress(), snap.exists() ? snap.data() : null, base()), b = F.writeBatch(db);
  b.set(F.doc(db, 'names', name), { uid: u.uid, at: F.serverTimestamp() }); b.set(ref, { ...out, name, email: u.email, sure, at: F.serverTimestamp() });
  try { await b.commit(); } catch (e) { throw e.code === 'permission-denied' ? { code: 'x/name-taken' } : e; }
  myname = name; gate(null); await sync(); tell();
}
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
    clearTimeout(timer); const u = user; if (await checkBan(u)) return false; const sure = await verified(u), ref = F.doc(db, 'users', u.uid), snap = await F.getDoc(ref), far = snap.exists() ? snap.data() : null; if (user !== u) return false;
    if (!legacy && !far?.name) { gate('?'); tell(); return false; }
    myname = far?.name || ''; gate(null); const near = store.progress(), out = merge(near, far, base());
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
function later() { if (applying || !user) return; clearTimeout(timer); timer = setTimeout(() => sync().catch(() => {}), 4000); }

if (enabled) {
  store.onSave(later); addEventListener('online', later);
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
  try { const b = F.writeBatch(db), mine = legacy ? [] : await msg.mine();
    b.delete(F.doc(db, 'users', u.uid)); b.delete(F.doc(db, 'subs', u.uid)); if (myname) b.delete(F.doc(db, 'names', myname)); mine.forEach(m => b.delete(F.doc(db, 'msgs', m.id))); await b.commit(); await F.deleteUser(u); put(BASE, null); } finally { applying = false; }
}
export const hasPassword = () => !!user?.providerData.some(p => p.providerId === 'password');

/* ---------- الصلاحيات. القرار الحقيقي في قواعد Firestore، وما هنا للعرض ---------- */
export const isDev = async () => !!user && (await F.getDoc(F.doc(db, 'admins', user.uid))).exists();
export const subOf = async (uid = user.uid) => { const s = await F.getDoc(F.doc(db, 'subs', uid)); return s.exists() ? s.data().until.toDate() : null; };
const rows = s => s.docs.map(d => ({ ...d.data(), id: d.id, at: d.data().at?.toDate() }));
export const msg = {
  mine: async () => rows(await F.getDocs(F.query(F.collection(db, 'msgs'), F.where('uid', '==', user.uid), F.limit(10)))).sort((a, b) => b.at - a.at),
  /** الحدود نفسها في القواعد: 500 حرف، بلا روابط، وبريد مؤكد، ودقيقة بين رسالتين، و5 في 24 ساعة. */
  async send(kind, text, page) {
    if (!await verified(user)) throw { code: 'x/unsure' }; if (/https?:|www\./i.test(text)) throw { code: 'x/links' };
    const all = await msg.mine(); if (all.some(m => m.text === text)) throw { code: 'x/again' };
    const ref = F.doc(db, 'rate', user.uid), r = (await F.getDoc(ref)).data(), now = Date.now(), fresh = !r || now - r.from.toMillis() > 864e5 + 5e3;
    if (!fresh && r.n >= 5) throw { code: 'x/daily' }; if (r && now - r.at.toMillis() < 62e3) throw { code: 'x/wait' };
    const used = new Set(all.map(m => m.id)), id = [...Array(10).keys()].map(i => `${user.uid}_${i}`).find(x => !used.has(x)); if (!id) throw { code: 'x/full' };
    const b = F.writeBatch(db); b.set(ref, { n: fresh ? 1 : r.n + 1, from: fresh ? F.serverTimestamp() : r.from, at: F.serverTimestamp() });
    b.set(F.doc(db, 'msgs', id), { uid: user.uid, name: myname, kind, text, page: page.slice(0, 80), at: F.serverTimestamp(), open: true, reply: '' }); await b.commit();
  },
  drop: id => F.deleteDoc(F.doc(db, 'msgs', id)),
  confirm: () => F.sendEmailVerification(user),
};
export const dev = {
  count: async () => (await F.getCount(F.collection(db, 'users'))).data().count,
  active: async () => (await F.getCount(F.query(F.collection(db, 'subs'), F.where('until', '>', F.Timestamp.now())))).data().count,
  async users(who) { const c = F.collection(db, 'users'), q = who ? F.query(c, who.includes('@') && !who.startsWith('@') ? F.where('email', '==', who) : F.where('name', '==', cleanName(who)), F.limit(5)) : F.query(c, F.orderBy('at', 'desc'), F.limit(30)), s = await F.getDocs(q); return Promise.all(s.docs.map(async d => { const [until, ban] = await Promise.all([subOf(d.id), banOf(d.id).catch(() => null)]); return { id: d.id, ...d.data(), at: d.data().at?.toDate(), until, ban }; })); },
  bans: async () => (await F.getDocs(F.query(F.collection(db, 'bans'), F.orderBy('at', 'desc'), F.limit(100)))).docs.map(d => ({ ...d.data(), id: d.id, until: d.data().until?.toDate() || null })),
  /** days = 0: دائم. */
  async ban(u, days, why) { const until = days ? new Date(Date.now() + days * 864e5) : null; await F.setDoc(F.doc(db, 'bans', u.id), { kind: 'ban', until: until && F.Timestamp.fromDate(until), why, email: u.email || '', by: user.uid, at: F.serverTimestamp() }); return { kind: 'ban', until, why }; },
  unban: uid => F.deleteDoc(F.doc(db, 'bans', uid)),
  reset: uid => F.setDoc(F.doc(db, 'users', uid), { fav: [], done: [], games: [], goal: null, at: F.serverTimestamp() }, { merge: true }),
  /** يحذف بيانات اللاعب ويمنع الدخول بالحساب. سجل الدخول نفسه لا يُحذف إلا من لوحة Firebase. */
  async remove({ id: uid, name }) { await F.setDoc(F.doc(db, 'bans', uid), { kind: 'gone', until: null, why: '', by: user.uid, at: F.serverTimestamp() }); await F.deleteDoc(F.doc(db, 'subs', uid)); const b = F.writeBatch(db); b.delete(F.doc(db, 'users', uid)); if (name) b.delete(F.doc(db, 'names', name)); (await F.getDocs(F.query(F.collection(db, 'msgs'), F.where('uid', '==', uid)))).docs.forEach(d => b.delete(d.ref)); await b.commit(); },
  msgs: async () => rows(await F.getDocs(F.query(F.collection(db, 'msgs'), F.orderBy('at', 'desc'), F.limit(50)))),
  fresh: async () => (await F.getCount(F.query(F.collection(db, 'msgs'), F.where('open', '==', true)))).data().count,
  answer: (id, reply) => F.updateDoc(F.doc(db, 'msgs', id), { reply, open: false }),
  drop: id => F.deleteDoc(F.doc(db, 'msgs', id)),
  me: () => user?.uid,
  /** يمدّد من نهاية الاشتراك الحالي إن كان ساريًا. */
  async grant(uid, days) { const now = await subOf(uid), from = Math.max(Date.now(), +now || 0), until = new Date(from + days * 864e5); await F.setDoc(F.doc(db, 'subs', uid), { until: F.Timestamp.fromDate(until), by: user.uid, at: F.serverTimestamp() }); return until; },
  /** اشتراك مدفوع: يُمدَّد الاشتراك ويُسجَّل المبلغ معًا. */
  async paid(u, id) {
    const [plan, , days, usd] = PLANS.find(p => p[0] === id), now = await subOf(u.id), until = new Date(Math.max(Date.now(), +now || 0) + days * 864e5), b = F.writeBatch(db);
    b.set(F.doc(db, 'subs', u.id), { until: F.Timestamp.fromDate(until), by: user.uid, at: F.serverTimestamp() });
    b.set(F.doc(F.collection(db, 'pays')), { uid: u.id, name: u.name || '', plan, usd, at: F.serverTimestamp(), by: user.uid }); await b.commit(); return until;
  },
  pays: async () => rows(await F.getDocs(F.query(F.collection(db, 'pays'), F.orderBy('at', 'desc'), F.limit(20)))),
  unpay: id => F.deleteDoc(F.doc(db, 'pays', id)),
  /** الأرقام كلها عدّ في الخادم، بلا قراءة بيانات اللاعبين. */
  async stats() {
    const c = n => F.collection(db, n), num = async (n, ...w) => (await F.getCount(F.query(c(n), ...w))).data().count, ago = d => F.Timestamp.fromMillis(Date.now() - d * 864e5), since = d => F.where('at', '>=', ago(d));
    const money = async () => (await F.getAggregate(c('pays'), { t: F.sum('usd') })).data().t, m = new Date(), month = F.Timestamp.fromDate(new Date(m.getFullYear(), m.getMonth(), 1));
    const [all, d1, d7, d30, new7, new30, on, soon, over, total, mon, sold] = await Promise.all([num('users'), num('users', since(1)), num('users', since(7)), num('users', since(30)), num('names', since(7)), num('names', since(30)), num('subs', F.where('until', '>', ago(0))), num('subs', F.where('until', '>', ago(0)), F.where('until', '<', ago(-7))), num('subs', F.where('until', '<=', ago(0))), money(), F.getDocs(F.query(c('pays'), F.where('at', '>=', month))).then(s => s.docs.reduce((t, d) => t + d.data().usd, 0)), num('pays')]);
    return { all, d1, d7, d30, new7, new30, on, soon, over, total, mon, sold };
  },
  played: async ids => (await Promise.all(ids.map(async id => [id, (await F.getCount(F.query(F.collection(db, 'users'), F.where('games', 'array-contains', id)))).data().count]))).filter(x => x[1]).sort((a, b) => b[1] - a[1]),
  stop: uid => F.deleteDoc(F.doc(db, 'subs', uid)),
};
const SAY = { unsure: 'أكّد بريدك أولًا من الرسالة التي وصلتك، ثم أرسل.', links: 'اكتب رسالتك دون روابط.', again: 'أرسلت هذه الرسالة من قبل.', daily: 'وصلت إلى 5 رسائل اليوم. أرسل الباقي غدًا.', wait: 'انتظر دقيقة ثم أرسل.', 'bad-name': 'اكتب من 3 إلى 20 حرفًا: حروف عربية أو إنجليزية وأرقام و _ بلا مسافات.', 'name-taken': 'هذا الاسم محجوز. جرّب اسمًا آخر.', full: 'لديك 10 رسائل. احذف واحدة قديمة ثم أرسل.', 'invalid-credential': 'البريد أو كلمة المرور غير صحيحة.', 'wrong-password': 'كلمة المرور غير صحيحة.', 'user-not-found': 'البريد أو كلمة المرور غير صحيحة.', 'email-already-in-use': 'هذا البريد له حساب. اختر «دخول».', 'invalid-email': 'اكتب البريد كاملًا، مثل name@example.com.', 'missing-email': 'اكتب بريدك أولًا.', 'weak-password': 'كلمة المرور ضعيفة. اكتب 8 أحرف أو أكثر.', 'password-does-not-meet-requirements': 'كلمة المرور ضعيفة. أضف أحرفًا وأرقامًا.', 'missing-password': 'اكتب كلمة المرور.', 'too-many-requests': 'محاولات كثيرة. انتظر دقائق ثم أعد المحاولة.', 'network-request-failed': 'تعذّر الاتصال. تأكد من الإنترنت.', 'popup-blocked': 'منع المتصفح نافذة Google. اسمح بالنوافذ المنبثقة، أو ادخل بالبريد.', 'popup-closed-by-user': 'أُغلقت نافذة Google قبل إكمال الدخول.', 'cancelled-popup-request': '', 'user-disabled': 'هذا الحساب موقوف.', 'user-mismatch': 'اخترت حسابًا آخر. اختر الحساب نفسه.', 'permission-denied': 'لا تملك صلاحية هذا الإجراء.' };
export const explain = e => { const k = String(e?.code || '').replace(/^\w+\//, ''); return k in SAY ? SAY[k] : navigator.onLine ? 'لم يكتمل الطلب. أعد المحاولة بعد قليل.' : 'أنت غير متصل بالإنترنت.'; };
