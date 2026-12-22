// عامل الخدمة: يحفظ الموقع كاملًا على الجهاز ليفتح بسرعة ودون اتصال.
// الملف sw.js مُولَّد: عدّل tools/sw-template.js ثم شغّل npm run build:sw بعد أي تعديل في الموقع.
const FILES = {
 "content/circuits.json": "a13622585b",
 "content/compare.json": "e6611c357e",
 "content/experiments.json": "0b1f93540d",
 "content/index.json": "71db6af28c",
 "content/library/laws.json": "35c57bc864",
 "content/library/symbols.json": "42abac2b36",
 "content/library/terms.json": "9ac265ead8",
 "content/library/units.json": "839cd6b2f8",
 "content/models3d.json": "ab4589723e",
 "content/topics/induction-motor.json": "5366fd4dbd",
 "content/topics/multimeter.json": "8c4d87556c",
 "content/topics/ohms-law.json": "cc222ce4af",
 "content/topics/relay.json": "7f5d2e3705",
 "content/topics/series-parallel.json": "cc9cb19fea",
 "content/topics/start-stop.json": "7a1d653200",
 "content/topics/tank-level.json": "68e7218a95",
 "css/app.css": "b43ea4262b",
 "css/figures.css": "f6f070674c",
 "css/fonts.css": "a8f01111c5",
 "fonts/alexandria-arabic-500.woff2": "376f66859e",
 "fonts/alexandria-arabic-700.woff2": "dce0b86c40",
 "fonts/alexandria-latin-500.woff2": "6c5f18eb6c",
 "fonts/alexandria-latin-700.woff2": "b9162e9662",
 "fonts/ibm-plex-sans-arabic-arabic-400.woff2": "6010e7fd0d",
 "fonts/ibm-plex-sans-arabic-arabic-500.woff2": "90aef64fea",
 "fonts/ibm-plex-sans-arabic-arabic-600.woff2": "16734a5adb",
 "fonts/ibm-plex-sans-arabic-latin-400.woff2": "9ed8dcb02e",
 "fonts/ibm-plex-sans-arabic-latin-500.woff2": "be6a3b2e37",
 "fonts/ibm-plex-sans-arabic-latin-600.woff2": "63f4757271",
 "icons/apple-touch-icon.png": "305170c37c",
 "icons/icon-192.png": "0e4257d602",
 "icons/icon-512.png": "6d251f12c0",
 "icons/icon.svg": "8ac33c9650",
 "icons/maskable-192.png": "4a2fa5217d",
 "icons/maskable-512.png": "986b822fb1",
 "index.html": "8241fc2bad",
 "js/app.js": "02cb72bef1",
 "js/content.js": "0e2e6d9858",
 "js/engine/scope.js": "e046a419be",
 "js/engine/solver.js": "e36b500faf",
 "js/engine/symbols.js": "58dd3eb2a8",
 "js/engine/view.js": "ffea7c77a0",
 "js/lab/builder.js": "1b8dc20568",
 "js/lab/experiments.js": "74193257e6",
 "js/lab/models.js": "5f96a90744",
 "js/lab/models3d.js": "296ce3366e",
 "js/lab/three-d.js": "8a4c70078b",
 "js/lab/values.js": "edec324f00",
 "js/nav.js": "10f72393e4",
 "js/pages/compare.js": "fd3ef04bda",
 "js/pages/explore.js": "c56be8a30d",
 "js/pages/favorites.js": "6ba454187b",
 "js/pages/history.js": "7fdd92b77c",
 "js/pages/home.js": "85853c633c",
 "js/pages/lab.js": "36826e6f32",
 "js/pages/library.js": "e8431fd531",
 "js/pages/more.js": "3ffc0821a2",
 "js/pages/parts.js": "a748ffbf89",
 "js/pages/preferences.js": "2aef93e405",
 "js/pages/section.js": "50b788a18d",
 "js/pages/topic.js": "46662a61fc",
 "js/pwa.js": "b3ba254115",
 "js/site.js": "2289514dc8",
 "js/store.js": "ef54f5b4cc",
 "js/ui.js": "c174c2b283",
 "js/visuals/circuit.js": "eb51a57d12",
 "js/visuals/index.js": "89afc94bd9",
 "js/visuals/meter.js": "2d0ddef767",
 "js/visuals/motor.js": "a5affe3035",
 "js/visuals/ohm.js": "c6ff72d830",
 "js/visuals/relay.js": "0398110c26",
 "js/visuals/tank.js": "2ec8ee35b6",
 "manifest.json": "d6c9b939cb",
 "vendor/three.module.min.js": "3e690ac7d1"
};
const VERSION = 'a56d068543';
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
  if (!(path in FILES)) return;
  e.respondWith((async () => (await (await caches.open(CACHE)).match(at(path))) || fetch(request))());
});
