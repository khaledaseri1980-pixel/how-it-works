// السحب من أعلى الصفحة إلى الأسفل يحدّثها داخل التطبيق المثبّت. في المتصفح العادي تكفي إيماءته الأصلية.
import { icon, make } from './ui.js';
import { applyUpdate, installed } from './pwa.js';

const NEED = 84, SKIP = 'input,select,textarea,dialog,.toast,.gplay,.canvas.placing,#site.open';
export function startPull() {
  if (!installed() && !location.search.includes('pull')) return;
  const el = make(`<div class="pull" role="status" aria-label="تحديث الصفحة">${icon('reset')}<span></span></div>`), say = el.lastElementChild;
  document.body.append(el);
  let y0 = null, x0 = 0, d = 0, busy = false;
  const place = (px, text) => { el.style.setProperty('--y', px + 'px'); el.classList.toggle('on', px > 0); el.classList.toggle('full', px >= NEED); if (text != null) say.textContent = text; };
  addEventListener('touchstart', e => { y0 = busy || document.documentElement.classList.contains('playing') || e.touches.length > 1 || scrollY > 0 || e.target.closest(SKIP) ? null : e.touches[0].clientY; x0 = e.touches[0].clientX; d = 0; }, { passive: true });
  addEventListener('touchmove', e => {
    if (y0 == null) return;
    const dy = e.touches[0].clientY - y0, dx = Math.abs(e.touches[0].clientX - x0);
    if (scrollY > 0 || e.touches.length > 1 || (!d && dx > Math.abs(dy))) { y0 = null; place(0); return; }
    d = Math.max(0, dy * 0.5); if (d > 6) el.classList.add('drag');
    place(d > 6 ? Math.min(d, NEED + 24) : 0, d >= NEED ? 'اترك للتحديث' : 'اسحب للتحديث');
  }, { passive: true });
  const end = async e => {
    if (y0 == null) return;
    y0 = null; el.classList.remove('drag');
    if (d < NEED || e.type === 'touchcancel') return place(0);
    busy = true; el.classList.add('busy'); place(NEED, 'جارٍ التحديث');
    await applyUpdate();
  };
  addEventListener('touchend', end, { passive: true }); addEventListener('touchcancel', end, { passive: true });
}
