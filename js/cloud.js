// الحساب وحفظ التقدّم. مكتبة Firebase تُحمَّل عند الحاجة فقط: صفحة الحساب، أو زائر سبق أن سجّل دخوله.
import config from './firebase-config.js';
import { store } from './store.js';
import { merge } from './merge.js';

export const enabled = !!config;
const FLAG = 'hiw.acc', BASE = 'hiw.base';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* التخزين غير متاح */ } };
let F, auth, db, loading, user = null, timer = 0, busy = null, savedAt = 0, applying = false;
const subs = new Set(), tell = () => subs.forEach(f => f());
export const onAccount = f => { subs.add(f); return () => subs.delete(f); };
export const who = () => user, lastSaved = () => savedAt;

/** يحمّل المكتبة ويعيد المستخدم الحالي أو null. */
export const start = () => loading ??= (async () => {
  F = await import('../vendor/firebase.min.js'); const { emulator, ...opts } = config, app = F.initializeApp(opts);
  auth = F.initializeAuth(app, { persistence: F.browserLocalPersistence, popupRedirectResolver: F.browserPopupRedirectResolver }); auth.languageCode = 'ar'; db = F.getFirestore(app);
  if (emulator) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8085); }
  await new Promise(ok => F.onAuthStateChanged(auth, u => { user = u; put(FLAG, u ? '1' : null); tell(); ok(); if (u) sync().catch(() => {}); }));
  return user;
})().catch(e => { loading = null; throw e; });

const base = () => { try { const b = JSON.parse(get(BASE)); return b?.uid === user.uid ? b : null; } catch { return null; } };
/** هل أكّد صاحب الحساب بريده؟ القيمة من رمز الدخول، والقواعد ترفض غيرها. */
async function verified(u) {
  let c = (await u.getIdTokenResult()).claims; if (!c.email_verified) { await u.reload(); if (u.emailVerified) c = (await u.getIdTokenResult(true)).claims; }
  return !!c.email_verified;
}
/** يجمع ما في الجهاز وما في الحساب، ثم يحفظ الناتج في الاثنين. */
export function sync() {
  if (!user) return Promise.resolve(false);
  return busy ??= (async () => {
    clearTimeout(timer); const u = user, sure = await verified(u), ref = F.doc(db, 'users', u.uid), snap = await F.getDoc(ref), far = snap.exists() ? snap.data() : null, near = store.progress(), out = merge(near, far, base());
    if (user !== u) return false;
    if (!far || JSON.stringify(merge(far, null, null)) !== JSON.stringify(out) || far.email !== u.email || far.sure !== sure) await F.setDoc(ref, { ...out, email: u.email, sure, at: F.serverTimestamp() });
    if (user !== u) return false;
    // ما تغيّر في الجهاز أثناء الحفظ يبقى، ويُرفع في الجولة التالية
    applying = true; const now = merge(store.progress(), out, near); store.setProgress(now); applying = false;
    put(BASE, JSON.stringify({ uid: u.uid, ...out })); savedAt = Date.now(); if (JSON.stringify(now) !== JSON.stringify(out)) later(); tell(); return true;
  })().finally(() => { applying = false; busy = null; });
}
function later() { if (applying || !user) return; clearTimeout(timer); timer = setTimeout(() => sync().catch(() => {}), 4000); }

if (enabled) {
  store.onSave(later); addEventListener('online', later);
  document.addEventListener('visibilitychange', () => { if (document.hidden && timer && user) sync().catch(() => {}); });
}
/** زائر سبق دخوله: نكمل جلسته بعد أن تهدأ الصفحة. */
export const resume = () => { if (enabled && get(FLAG)) start().catch(() => {}); };

export const google = async () => { await start(); return F.signInWithPopup(auth, new F.GoogleAuthProvider()); };
export const enter = async (mail, pass) => { await start(); return F.signInWithEmailAndPassword(auth, mail, pass); };
export const join = async (mail, pass) => { await start(); const r = await F.createUserWithEmailAndPassword(auth, mail, pass); F.sendEmailVerification(r.user).catch(() => {}); return r; };
export const forgot = async mail => { await start(); return F.sendPasswordResetEmail(auth, mail); };
/** الخروج: يُحفظ التقدّم أولًا، ثم يُزال من الجهاز. إن تعذّر الحفظ يفشل ولا يُحذف شيء، وforce يخرج ويُبقي التقدّم على الجهاز. */
export async function leave(force) {
  if (force) { await F.signOut(auth); put(BASE, null); return; }
  while (busy) await busy; await sync(); await F.signOut(auth); store.setProgress({ fav: [], done: [], games: [], goal: null }); put(BASE, null);
}
/** حذف الحساب نهائيًا. يُطلب إثبات الهوية أولًا، فلا تُحذف البيانات ثم يفشل حذف الحساب. */
export async function erase(pass) {
  const u = user, pw = u.providerData.some(p => p.providerId === 'password');
  await (pw && pass ? F.reauthenticateWithCredential(u, F.EmailAuthProvider.credential(u.email, pass)) : F.reauthenticateWithPopup(u, new F.GoogleAuthProvider()));
  while (busy) await busy.catch(() => {}); clearTimeout(timer); applying = true;
  try { await F.deleteDoc(F.doc(db, 'users', u.uid)); await F.deleteDoc(F.doc(db, 'subs', u.uid)); await F.deleteUser(u); put(BASE, null); } finally { applying = false; }
}
export const hasPassword = () => !!user?.providerData.some(p => p.providerId === 'password');

/* ---------- الصلاحيات. القرار الحقيقي في قواعد Firestore، وما هنا للعرض ---------- */
export const isDev = async () => !!user && (await F.getDoc(F.doc(db, 'admins', user.uid))).exists();
export const subOf = async (uid = user.uid) => { const s = await F.getDoc(F.doc(db, 'subs', uid)); return s.exists() ? s.data().until.toDate() : null; };
export const dev = {
  count: async () => (await F.getCount(F.collection(db, 'users'))).data().count,
  active: async () => (await F.getCount(F.query(F.collection(db, 'subs'), F.where('until', '>', F.Timestamp.now())))).data().count,
  async users(mail) { const c = F.collection(db, 'users'), q = mail ? F.query(c, F.where('email', '==', mail), F.limit(5)) : F.query(c, F.orderBy('at', 'desc'), F.limit(30)), s = await F.getDocs(q); return Promise.all(s.docs.map(async d => ({ id: d.id, ...d.data(), at: d.data().at?.toDate(), until: await subOf(d.id) }))); },
  /** يمدّد من نهاية الاشتراك الحالي إن كان ساريًا. */
  async grant(uid, days) { const now = await subOf(uid), from = Math.max(Date.now(), +now || 0), until = new Date(from + days * 864e5); await F.setDoc(F.doc(db, 'subs', uid), { until: F.Timestamp.fromDate(until), by: user.uid, at: F.serverTimestamp() }); return until; },
  stop: uid => F.deleteDoc(F.doc(db, 'subs', uid)),
};
const SAY = { 'invalid-credential': 'البريد أو كلمة المرور غير صحيحة.', 'wrong-password': 'كلمة المرور غير صحيحة.', 'user-not-found': 'البريد أو كلمة المرور غير صحيحة.', 'email-already-in-use': 'هذا البريد له حساب. اختر «دخول».', 'invalid-email': 'اكتب البريد كاملًا، مثل name@example.com.', 'missing-email': 'اكتب بريدك أولًا.', 'weak-password': 'كلمة المرور ضعيفة. اكتب 8 أحرف أو أكثر.', 'password-does-not-meet-requirements': 'كلمة المرور ضعيفة. أضف أحرفًا وأرقامًا.', 'missing-password': 'اكتب كلمة المرور.', 'too-many-requests': 'محاولات كثيرة. انتظر دقائق ثم أعد المحاولة.', 'network-request-failed': 'تعذّر الاتصال. تأكد من الإنترنت.', 'popup-blocked': 'منع المتصفح نافذة Google. اسمح بالنوافذ المنبثقة، أو ادخل بالبريد.', 'popup-closed-by-user': 'أُغلقت نافذة Google قبل إكمال الدخول.', 'cancelled-popup-request': '', 'user-disabled': 'هذا الحساب موقوف.', 'user-mismatch': 'اخترت حسابًا آخر. اختر الحساب نفسه.', 'permission-denied': 'لا تملك صلاحية هذا الإجراء.' };
export const explain = e => { const k = String(e?.code || '').replace(/^\w+\//, ''); return k in SAY ? SAY[k] : navigator.onLine ? 'لم يكتمل الطلب. أعد المحاولة بعد قليل.' : 'أنت غير متصل بالإنترنت.'; };
