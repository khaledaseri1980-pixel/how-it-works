// عامل الخدمة: يحفظ الموقع كاملًا على الجهاز ليفتح بسرعة ودون اتصال.
// الملف sw.js مُولَّد: عدّل tools/sw-template.js ثم شغّل npm run build:sw بعد أي تعديل في الموقع.
const FILES = {
 "content/circuits.json": "e2632b6373",
 "content/compare.json": "e6611c357e",
 "content/experiments.json": "0b1f93540d",
 "content/index.json": "7b5e46590e",
 "content/library/laws.json": "f5788346ae",
 "content/library/sources.json": "5bbcaa52b2",
 "content/library/symbols.json": "f02c2ed483",
 "content/library/terms.json": "07fa0572e5",
 "content/library/units.json": "b56106a450",
 "content/models3d.json": "ab4589723e",
 "content/start.json": "47cf667589",
 "content/topics/ac-dc.json": "e37ec25969",
 "content/topics/breakers-fuses.json": "6432dc4dd7",
 "content/topics/capacitors.json": "2b8459b274",
 "content/topics/clamp-meter.json": "df8238db9d",
 "content/topics/contactor.json": "f5a3260baa",
 "content/topics/control-circuits.json": "f662d785a6",
 "content/topics/conveyors.json": "61284254c3",
 "content/topics/diode.json": "6df344e061",
 "content/topics/distribution-boards.json": "6236ad221b",
 "content/topics/generators.json": "a66c142122",
 "content/topics/hand-auto.json": "9b56b0d34a",
 "content/topics/induction-motor.json": "5366fd4dbd",
 "content/topics/inductors.json": "0f5cbc6775",
 "content/topics/insulation-tester.json": "0f039e0c6a",
 "content/topics/kirchhoff.json": "0e9bf24e6f",
 "content/topics/motor-starters.json": "5233a0014a",
 "content/topics/multimeter.json": "8c4d87556c",
 "content/topics/ohms-law.json": "cc222ce4af",
 "content/topics/oscilloscope.json": "14a535c2ac",
 "content/topics/plc.json": "fd78a83d53",
 "content/topics/power-energy.json": "beef5d4227",
 "content/topics/power-factor.json": "f74acebd18",
 "content/topics/protection.json": "5be9921d3d",
 "content/topics/reading-results.json": "9dce1622e3",
 "content/topics/rectifiers.json": "d28ea96e47",
 "content/topics/refrigeration.json": "48039bd964",
 "content/topics/relay-logic.json": "85cf5cd30d",
 "content/topics/relay.json": "7f5d2e3705",
 "content/topics/resistors.json": "a721856479",
 "content/topics/sensing.json": "451fe69200",
 "content/topics/series-parallel.json": "cc9cb19fea",
 "content/topics/smps.json": "9dab3bf99a",
 "content/topics/start-stop.json": "7a1d653200",
 "content/topics/switches-sensors.json": "0037701a34",
 "content/topics/tank-level.json": "68e7218a95",
 "content/topics/timers.json": "c7e8741ac3",
 "content/topics/timing-circuits.json": "d047b90fb6",
 "content/topics/transformers.json": "019a81c757",
 "content/topics/transistor.json": "c28d40b492",
 "content/topics/vfd.json": "5b8279e9cf",
 "css/app.css": "795845860b",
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
 "js/app.js": "63afc46c44",
 "js/content.js": "a7880f6f03",
 "js/engine/grow.js": "441b284f13",
 "js/engine/scope.js": "e046a419be",
 "js/engine/solver.js": "a5313813b7",
 "js/engine/symbols.js": "388623dd71",
 "js/engine/view.js": "4805314132",
 "js/lab/builder.js": "1b8dc20568",
 "js/lab/experiments.js": "74193257e6",
 "js/lab/models.js": "5f96a90744",
 "js/lab/models3d.js": "296ce3366e",
 "js/lab/three-d.js": "8a4c70078b",
 "js/lab/values.js": "edec324f00",
 "js/nav.js": "08a0d24328",
 "js/pages/compare.js": "fd3ef04bda",
 "js/pages/explore.js": "bb690dde80",
 "js/pages/favorites.js": "6ba454187b",
 "js/pages/history.js": "7fdd92b77c",
 "js/pages/home.js": "e885d1b901",
 "js/pages/lab.js": "aa43ea6c8d",
 "js/pages/library.js": "32c58559d8",
 "js/pages/more.js": "3ffc0821a2",
 "js/pages/parts.js": "f84d533e11",
 "js/pages/preferences.js": "2aef93e405",
 "js/pages/section.js": "50b788a18d",
 "js/pages/start.js": "c4564e63a9",
 "js/pages/topic-tabs.js": "dfd1f0b0cb",
 "js/pages/topic.js": "c6e75e8cea",
 "js/pwa.js": "b3ba254115",
 "js/site.js": "34d84d0967",
 "js/store.js": "ef54f5b4cc",
 "js/ui.js": "4004e59d39",
 "js/visuals/acdc.js": "e43f177c50",
 "js/visuals/board.js": "2281dfe298",
 "js/visuals/breaker.js": "7b2236436f",
 "js/visuals/capacitor.js": "69ac079442",
 "js/visuals/circuit.js": "470f7a9cf9",
 "js/visuals/clamp.js": "bc4a3eb10e",
 "js/visuals/contactor.js": "1b25b9b8a3",
 "js/visuals/conveyor.js": "5d2466803c",
 "js/visuals/diode.js": "9ed075d943",
 "js/visuals/fridge.js": "4e3f27b15e",
 "js/visuals/generator.js": "9a18dc8c31",
 "js/visuals/index.js": "0dbb0e59f2",
 "js/visuals/inductor.js": "55eb942c7f",
 "js/visuals/kit.js": "8d1cb4ede8",
 "js/visuals/loop4.js": "161798d6a8",
 "js/visuals/megger.js": "9d0b55b411",
 "js/visuals/meter.js": "2d0ddef767",
 "js/visuals/motor.js": "a5affe3035",
 "js/visuals/ohm.js": "c6ff72d830",
 "js/visuals/oscope.js": "447274b094",
 "js/visuals/pf.js": "c13cb2b17f",
 "js/visuals/plc.js": "94a6638a61",
 "js/visuals/power.js": "9336ed40b7",
 "js/visuals/relay.js": "0398110c26",
 "js/visuals/resistor.js": "78b64089e1",
 "js/visuals/sensor.js": "bc4aa366a7",
 "js/visuals/smps.js": "0bf904f166",
 "js/visuals/stardelta.js": "54d735a6ad",
 "js/visuals/tank.js": "2ec8ee35b6",
 "js/visuals/timer.js": "201220c2cd",
 "js/visuals/transformer.js": "5ed18b6be0",
 "js/visuals/transistor.js": "934ce75967",
 "js/visuals/vfd.js": "3265c7756f",
 "manifest.json": "d6c9b939cb",
 "vendor/three.module.min.js": "3e690ac7d1"
};
const VERSION = '04d8683aba';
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
