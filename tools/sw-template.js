// عامل الخدمة: يحفظ الموقع كاملًا على الجهاز ليفتح بسرعة ودون اتصال.
// الملف sw.js مُولَّد: عدّل tools/sw-template.js ثم شغّل npm run build:sw بعد أي تعديل في الموقع.
const FILES = /*FILES*/{};
const CORE = /*CORE*/[];
const VERSION = /*VERSION*/'';
const PREFIX = 'hiw-', CACHE = PREFIX + VERSION, META = '__files', MAP = '__map';   // MAP بصمات الإصدار، وMETA تعني أن الحفظ اكتمل
const at = path => new URL(path, self.registration.scope).href;

// التثبيت يحفظ الأساسيات وما لم يتغير من الإصدار السابق فقط، فلا يزاحم أول صفحة على الشبكة
self.addEventListener('install', e => e.waitUntil(first()));

/** بصمة الملف كما يحسبها tools/build-sw.js. */
const sha = async buf => [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 10);
/** يجلب الملف ويحفظه إن طابق هذا الإصدار، فلا تختلط ملفات إصدارين. */
async function pull(cache, path) {
  // البصمة في العنوان تتجاوز نسخ الخادم الوسيطة القديمة
  const r = await fetch(at(path) + '?v=' + FILES[path], { cache: 'no-store' });
  if (!r.ok) throw new Error(path + ' ' + r.status);
  const buf = await r.arrayBuffer(), copy = () => new Response(buf.slice(0), { headers: { 'Content-Type': r.headers.get('Content-Type') } });   // بلا ?v= في عنوانه
  if (await sha(buf) !== FILES[path]) return [copy(), false];
  await cache.put(at(path), copy()); return [copy(), true];
}
const crew = (n, list, job) => Promise.all(Array.from({ length: n }, async () => { for (let x; (x = list.pop());) await job(x); }));

async function first() {
  const cache = await caches.open(CACHE), old = [];
  await cache.put(at(MAP), new Response(JSON.stringify(FILES)));
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) {
    const c = await caches.open(k), m = await c.match(at(MAP)) || await c.match(at(META));
    if (m) old.push([c, await m.json()]);
  }
  if (old.length) await crew(6, Object.keys(FILES), async path => {
    const src = old.find(([, m]) => m[path] === FILES[path]), r = src && await src[0].match(at(path));
    if (r) await cache.put(at(path), r);
  });
  await crew(4, [...CORE], async path => { if (!await cache.match(at(path)) && !(await pull(cache, path))[1]) throw new Error('إصدار آخر: ' + path); });
}
/** يكمل حفظ الموقع بهدوء. انقطاعه لا يضر: يتابع من حيث توقف في المرة التالية. */
let filling;
const fill = () => filling ||= (async () => {
  const cache = await caches.open(CACHE); if (await cache.match(at(META))) return;
  const have = new Set((await cache.keys()).map(r => r.url)), left = Object.keys(FILES).filter(p => !have.has(at(p))).reverse(); let bad = 0;
  await crew(2, left, async path => { if (!(await pull(cache, path))[1]) bad++; });
  if (!bad) await cache.put(at(META), new Response(JSON.stringify(FILES)));   // تُكتب أخيرًا
})().catch(() => {}).finally(() => { filling = null; });

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// الإصدار الجديد ينتظر موافقة المستخدم حتى لا تتبدل الملفات أثناء القراءة
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); if (e.data === 'fill') e.waitUntil(fill()); });

self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length) || 'index.html';
  if (!Object.hasOwn(FILES, path)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(at(path)); if (hit) return hit;
    try { return (await pull(cache, path))[0]; } catch { return fetch(request); }
  })());
});
