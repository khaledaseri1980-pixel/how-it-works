// يعمل قبل بقية الموقع ولا يعتمد على أي ملف. الخادم يسمح بحفظ كل ملف عشر دقائق، فقد يجتمع بعد
// التحديث ملف جديد مع ملف قديم لا يناسبه. عندها نجلب الملفات من جديد ونعيد فتح الصفحة مرة واحدة.
(() => {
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
