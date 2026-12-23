// عامل الخدمة: يحفظ الموقع كاملًا على الجهاز ليفتح بسرعة ودون اتصال.
// الملف sw.js مُولَّد: عدّل tools/sw-template.js ثم شغّل npm run build:sw بعد أي تعديل في الموقع.
const FILES = {
 "content/circuits.json": "e2632b6373",
 "content/compare.json": "e6611c357e",
 "content/experiments.json": "0b1f93540d",
 "content/index.json": "5d036fce97",
 "content/library/devices.json": "d95544b35a",
 "content/library/laws.json": "c399f80e25",
 "content/library/parts.json": "3a8f857e4f",
 "content/library/sources.json": "5bbcaa52b2",
 "content/library/symbols.json": "f02c2ed483",
 "content/library/terms.json": "7dd9234ade",
 "content/library/units.json": "d1e7820973",
 "content/models3d.json": "a4a5844acd",
 "content/start.json": "47cf667589",
 "content/topics/ac-dc.json": "d6156dfe03",
 "content/topics/breakers-fuses.json": "6cb5217011",
 "content/topics/capacitors.json": "247a45da95",
 "content/topics/clamp-meter.json": "860cbc4dc5",
 "content/topics/contactor.json": "539b33306d",
 "content/topics/control-circuits.json": "f8fce4e9dc",
 "content/topics/conveyors.json": "ed80b550aa",
 "content/topics/diode.json": "c0941a68ae",
 "content/topics/distribution-boards.json": "eb30889a79",
 "content/topics/generators.json": "f032e5bb43",
 "content/topics/hand-auto.json": "97c43b266a",
 "content/topics/induction-motor.json": "9fe249abcf",
 "content/topics/inductors.json": "173fcdf965",
 "content/topics/insulation-tester.json": "fb622444dd",
 "content/topics/kirchhoff.json": "72985cf022",
 "content/topics/motor-starters.json": "6e7962c2a3",
 "content/topics/multimeter.json": "cdbd52919b",
 "content/topics/ohms-law.json": "0bab321969",
 "content/topics/oscilloscope.json": "8110bd9782",
 "content/topics/plc.json": "c6af1f523e",
 "content/topics/power-energy.json": "f7692932d9",
 "content/topics/power-factor.json": "d36b545201",
 "content/topics/protection.json": "65d4879081",
 "content/topics/reading-results.json": "e8a46e4f4a",
 "content/topics/rectifiers.json": "18a9942859",
 "content/topics/refrigeration.json": "1c20f7f09e",
 "content/topics/relay-logic.json": "ae9ac6c97e",
 "content/topics/relay.json": "713c9242b1",
 "content/topics/resistors.json": "45368f100c",
 "content/topics/sensing.json": "cf1e2545a9",
 "content/topics/series-parallel.json": "be1da8545c",
 "content/topics/smps.json": "4213d6c8d3",
 "content/topics/start-stop.json": "bfc2a04ba4",
 "content/topics/switches-sensors.json": "4289f58c3c",
 "content/topics/tank-level.json": "f33c3996d1",
 "content/topics/timers.json": "c3c932b9e8",
 "content/topics/timing-circuits.json": "14b395aef8",
 "content/topics/transformers.json": "3a1d0b7b4c",
 "content/topics/transistor.json": "45abaabe5c",
 "content/topics/vfd.json": "6d4ed28f97",
 "css/app.css": "b00760dbaf",
 "css/figures.css": "3715b0d835",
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
 "img/3d/battery.webp": "f55e9abd8c",
 "img/3d/board.webp": "f3eb2345f2",
 "img/3d/breaker.webp": "fd979895d6",
 "img/3d/bulb.webp": "5587ce2774",
 "img/3d/button.webp": "a0a3e90d5c",
 "img/3d/cable.webp": "f96f1969e0",
 "img/3d/capacitor.webp": "654fa80ad7",
 "img/3d/clamp.webp": "17c1f4e303",
 "img/3d/compressor.webp": "d7934c3e5f",
 "img/3d/contactor.webp": "ee83af9dd6",
 "img/3d/conveyor.webp": "a4fea9f6ff",
 "img/3d/dcmotor.webp": "ab805da5e4",
 "img/3d/diode.webp": "2f54e7b537",
 "img/3d/fuse.webp": "96f08d7278",
 "img/3d/generator.webp": "ce4ea01738",
 "img/3d/inductor.webp": "e7c3b6b383",
 "img/3d/led.webp": "9c717408ed",
 "img/3d/megger.webp": "07fbc6c5f6",
 "img/3d/mosfet.webp": "174db94b67",
 "img/3d/motor.webp": "b2c07f19c8",
 "img/3d/multimeter.webp": "eae21441ca",
 "img/3d/oscope.webp": "2f64a2ea2b",
 "img/3d/overload.webp": "564e9f227c",
 "img/3d/plc.webp": "494700188d",
 "img/3d/pot.webp": "14dd9f5fcb",
 "img/3d/prox.webp": "865763bfa2",
 "img/3d/pump.webp": "55be6fea13",
 "img/3d/rcd.webp": "91937fa83b",
 "img/3d/relay.webp": "56ffaa3fea",
 "img/3d/resistor.webp": "f10dc32ef7",
 "img/3d/smps.webp": "d51563434c",
 "img/3d/switch.webp": "d2c321c263",
 "img/3d/transformer.webp": "ce5674c658",
 "img/3d/vfd.webp": "40cb4abf8d",
 "index.html": "8241fc2bad",
 "js/app.js": "9427ff21b7",
 "js/content.js": "a7880f6f03",
 "js/engine/grow.js": "441b284f13",
 "js/engine/scope.js": "e046a419be",
 "js/engine/solver.js": "a5313813b7",
 "js/engine/symbols.js": "388623dd71",
 "js/engine/view.js": "4805314132",
 "js/lab/builder.js": "1b8dc20568",
 "js/lab/examples.js": "834e998e8e",
 "js/lab/experiments.js": "74193257e6",
 "js/lab/models.js": "5f96a90744",
 "js/lab/models3d/basic.js": "94db22561f",
 "js/lab/models3d/index.js": "0eb31a8474",
 "js/lab/models3d/kit.js": "8168e11af3",
 "js/lab/models3d/machines.js": "0edbcd8d7f",
 "js/lab/models3d/parts.js": "209628198b",
 "js/lab/models3d/protect.js": "6c1f285297",
 "js/lab/models3d/systems.js": "3a0883d690",
 "js/lab/three-d.js": "7fbacdf792",
 "js/lab/values.js": "edec324f00",
 "js/nav.js": "7557a7c878",
 "js/pages/colors.js": "ea7a35a043",
 "js/pages/compare.js": "fd3ef04bda",
 "js/pages/explore.js": "bb690dde80",
 "js/pages/favorites.js": "6ba454187b",
 "js/pages/glyph.js": "be1ff480ab",
 "js/pages/history.js": "7fdd92b77c",
 "js/pages/home.js": "e885d1b901",
 "js/pages/lab.js": "aa43ea6c8d",
 "js/pages/library.js": "3e8b59d844",
 "js/pages/more.js": "3ffc0821a2",
 "js/pages/parts.js": "f84d533e11",
 "js/pages/pic.js": "e114e05670",
 "js/pages/preferences.js": "2aef93e405",
 "js/pages/section.js": "eb360e8113",
 "js/pages/start.js": "39a649e6e0",
 "js/pages/topic-tabs.js": "a8be18a8b2",
 "js/pages/topic.js": "086d848d76",
 "js/pull.js": "f08f8d701d",
 "js/pwa.js": "2f36e0d043",
 "js/site.js": "5495efae30",
 "js/store.js": "ef54f5b4cc",
 "js/ui.js": "3e3b137f4e",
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
 "js/visuals/minikit.js": "bb7dde0a9e",
 "js/visuals/minis-devices.js": "c95f0866cf",
 "js/visuals/minis.js": "1b7e203bfb",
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
const VERSION = '43c75c2460';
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
