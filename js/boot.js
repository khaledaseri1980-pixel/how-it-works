// يعمل قبل بقية الموقع ولا يعتمد على أي ملف. الخادم يسمح بحفظ كل ملف عشر دقائق، فقد يجتمع بعد
// التحديث ملف جديد مع ملف قديم لا يناسبه. عندها نجلب الملفات من جديد ونعيد فتح الصفحة مرة واحدة.
(() => {
  // تحميل ما تحتاجه الصفحة المطلوبة بالتوازي بدل اكتشافه ملفًا بعد ملف. القائمة يولّدها tools/build-gen.js
  const PRE = /*pre*/{"topic":["js/pages/topic.js","js/engine/view.js","js/engine/solver.js","js/engine/symbols.js","js/engine/scope.js","js/pages/topic-tabs.js","js/pages/colors.js","js/pages/apply.js","js/figures.js","js/visuals/minis.js","js/visuals/kit.js","js/visuals/minikit.js","js/visuals/minis-devices.js","js/visuals/minis-control.js","js/pages/rate.js","js/pages/pic.js","js/engine/grow.js","js/lab/examples.js"],"library":["js/pages/library.js","js/tools/plates.js","js/pages/glyph.js","js/engine/symbols.js","js/lab/examples.js","js/tools/convert.js","js/pages/pic.js","js/engine/view.js","js/engine/solver.js","js/engine/scope.js","js/engine/grow.js","js/visuals/minis.js","js/visuals/kit.js","js/visuals/minikit.js","js/visuals/minis-devices.js","js/visuals/minis-control.js"],"home":["js/pages/home.js","js/pages/glyph.js","js/engine/symbols.js","js/pages/path.js","js/pages/tour.js","js/pages/scene.js"]}/*end*/, at = location.hash.slice(1), kind = (at || 'home').split('-')[0], add = (rel, href, as) => { const l = document.createElement('link'); l.rel = rel; l.href = href; if (as) { l.as = as; l.crossOrigin = 'anonymous'; } document.head.append(l); };
  (Object.hasOwn(PRE, kind) ? PRE[kind] : []).forEach(f => add('modulepreload', f));
  add('preload', 'content/index.json', 'fetch');
  if (/^topic-[a-z0-9-]+$/.test(at)) add('preload', `content/gen/t-${at.slice(6)}.json`, 'fetch');
  if (/^(topic|library)-/.test(at)) add('preload', 'content/gen/words.json', 'fetch');
  const KEY = 'hiw.fresh', here = location.origin;
  /** يعيد false إن جُرّب قبل أقل من دقيقة، حتى لا تدور الصفحة على نفسها. force: طلبها الزائر بيده. */
  window.hiwFresh = async force => {
    try {
      if (!force && Date.now() - (+sessionStorage.getItem(KEY) || 0) < 60000) return false;
      sessionStorage.setItem(KEY, Date.now());
    } catch { if (!force) return false; }
    const list = [...new Set([...performance.getEntriesByType('resource').map(x => x.name), new URL('js/app.js', document.baseURI).href])].filter(u => u.startsWith(here) && /\.(js|css|json)$/.test(u));
    await Promise.race([Promise.allSettled([location.href.split('#')[0], ...list].map(u => fetch(u, { cache: 'reload' }))), new Promise(r => setTimeout(r, 8000))]);
    location.reload();
    return true;
  };
  const slow = () => { const s = document.getElementById('slow'); if (!window.hiwReady && s) s.hidden = false; };
  addEventListener('error', async e => {
    if (window.hiwReady || !(e.error || e.target?.type === 'module')) return;
    if (!navigator.onLine || !await window.hiwFresh()) slow();
  }, true);
  document.addEventListener('click', e => { if (e.target.closest?.('[data-retry]')) { e.target.disabled = true; window.hiwFresh(true); } });
  setTimeout(slow, 10000);
})();
