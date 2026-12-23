// عامل الخدمة: يحفظ الموقع كاملًا على الجهاز ليفتح بسرعة ودون اتصال.
// الملف sw.js مُولَّد: عدّل tools/sw-template.js ثم شغّل npm run build:sw بعد أي تعديل في الموقع.
const FILES = /*FILES*/{};
const VERSION = /*VERSION*/'';
const PREFIX = 'hiw-', CACHE = PREFIX + VERSION, META = '__files';
const at = path => new URL(path, self.registration.scope).href;

self.addEventListener('install', e => e.waitUntil(fill()));

/** يملأ مخزن الإصدار: ما لم يتغير يُنسخ من المخزن السابق، ولا يُنزَّل إلا الجديد. */
async function fill() {
  const cache = await caches.open(CACHE), old = [];
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) {
    const c = await caches.open(k), m = await c.match(at(META));
    if (m) old.push([c, await m.json()]);
  }
  const queue = Object.entries(FILES);
  const worker = async () => {
    for (let x; (x = queue.pop());) {
      const [path, hash] = x, src = old.find(([, m]) => m[path] === hash);
      let r = src && await src[0].match(at(path));
      if (!r) {
        // البصمة في العنوان تتجاوز نسخ الخادم الوسيطة القديمة
        r = await fetch(at(path) + '?v=' + hash, { cache: 'no-store' });
        if (!r.ok) throw new Error(path + ' ' + r.status);
        r = new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('Content-Type') } });   // بلا ?v= في عنوانه
      }
      await cache.put(at(path), r);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  await cache.put(at(META), new Response(JSON.stringify(FILES)));   // تُكتب أخيرًا: وجودها يعني أن الحفظ اكتمل
}

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// الإصدار الجديد ينتظر موافقة المستخدم حتى لا تتبدل الملفات أثناء القراءة
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const path = url.pathname.slice(new URL(self.registration.scope).pathname.length) || 'index.html';
  if (!Object.hasOwn(FILES, path)) return;
  e.respondWith((async () => (await (await caches.open(CACHE)).match(at(path))) || fetch(request))());
});
