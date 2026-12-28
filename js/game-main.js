// مدخل «كهربائي الحي» مستقلةً عن الموسوعة: تفتح اللعبة وحدها، دون قوائم الموقع وروابطه.
import { setDev } from './live.js';
import day from './pages/day.js';

/* انتقال المالك من الموقع القديم: العنوان يحمل تقدمه المحفوظ. لا يُكتب فوق تقدم موجود هنا. */
const move = location.hash.match(/^#move=(.*)$/);
if (move) {
  try {
    setDev(true);
    if (move[1] && !localStorage.getItem('hiw.day')) { const save = JSON.parse(decodeURIComponent(move[1])); if (save && typeof save === 'object') localStorage.setItem('hiw.day', JSON.stringify(save)); }
  } catch { /* عنوان تالف: تبدأ اللعبة من أولها */ }
  history.replaceState(null, '', location.pathname);
}
const main = document.getElementById('main');
try { const view = await day(); main.replaceChildren(view.el); view.after?.(''); }
catch (e) { console.error(e); main.textContent = 'تعذّر فتح اللعبة. أعد تحميل الصفحة.'; }
