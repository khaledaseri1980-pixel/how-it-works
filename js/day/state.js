// كهرباء الشقة: القواطع والمفاتيح، وما يعمل بها. كل شيء يُستنتج من حالتها، ولا توجد نتيجة مكتوبة سلفًا.
export const fresh = () => ({ br: { main: true, rcd: true, light: true, socket: true, ac: true, stove: true }, sw: { room: false, hall: true, kitchen: false, bed: false, bath: false }, doors: { door: false, kitchen: false, bed: false, bath: false }, tv: false, lid: false });
/** هل تصل الكهرباء إلى دائرة؟ من الرئيسي، ثم حماية التسرب، ثم قاطعها. */
export const fed = (s, id) => s.br.main && (id === 'main' || (s.br.rcd && (id === 'rcd' || s.br[id])));
export const on = s => ({ ...Object.fromEntries(Object.entries(s.sw).map(([k, v]) => [k, fed(s, 'light') && v])), tv: fed(s, 'socket') && s.tv, ac: fed(s, 'ac') });
/** جولة المرحلة الأولى: ‏[النص، الهدف، متى تتم]. */
export const TOUR = [
  ['امشِ إلى باب الصالة وافتحه.', 'door', s => s.doors.door],
  ['ادخل الصالة وأشعل لمبتها من المفتاح بجانب الباب.', 'swRoom', s => s.sw.room],
  ['ارجع إلى المدخل وافتح غطاء لوحة الكهرباء.', 'board', s => s.lid],
  ['افصل قاطع الإنارة وراقب الضوء.', 'light', s => !s.br.light],
  ['أعد القاطع إلى مكانه.', 'light', s => s.br.light],
];
/** يحكم على سلاسة اللعب: متوسط الإطارات وأبطأ 5٪ منها، من أزمنة الإطارات بالثواني. */
export function pace(times) { if (!times.length) return { avg: 0, low: 0 }; const t = [...times].sort((a, b) => a - b), sum = t.reduce((a, b) => a + b, 0); return { avg: Math.round(t.length / sum), low: Math.round(1 / t[Math.min(t.length - 1, Math.floor(t.length * 0.95))]) }; }
