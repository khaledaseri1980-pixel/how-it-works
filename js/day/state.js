// كهرباء الشقة: القواطع والمفاتيح، وما يعمل بها. كل شيء يُحسب من الشبكة (net.js)، ولا توجد نتيجة مكتوبة سلفًا.
import { drop, house, tester, works } from './net.js';
export const fresh = () => ({ br: { main: true, rcd: true, light: true, socket: true, ac: true, stove: true }, sw: { room: false, hall: true, kitchen: false, bed: false, bath: false }, doors: { door: false, kitchen: false, bed: false, bath: false }, tv: false, lid: false });
/** كهرباء بيت سعد: دوائره وأحماله. الشبكة في net.js هي التي تقرر ما يعمل. */
export const HOME = { circuits: [['light', 10], ['socket', 16], ['ac', 20], ['stove', 32]].map(([id, n]) => ({ id, in: n })), loads: [...['room', 'hall', 'kitchen', 'bed', 'bath'].map(id => ({ id, on: 'light', sw: id, w: 9 })), { id: 'tv', on: 'socket', sw: 'tv', w: 90 }, { id: 'ac', on: 'ac', w: 1200 }] };
let last = '', net = null, seen = null;
/** شبكة الشقة لهذه الحالة. لا تُحل من جديد إلا إن تغيّر شيء. */
export const grid = (s, faults = s.faults || []) => { const k = JSON.stringify([s.br, s.sw, s.tv, faults]); if (k !== last) { last = k; net = house(HOME, { br: s.br, sw: { ...s.sw, tv: s.tv } }, faults); drop(net, s.br); seen = Object.fromEntries(HOME.loads.map(d => [d.id, works(net, d.id)])); } return net; };
/** هل تصل الكهرباء إلى ما بعد القاطع؟ */
export const fed = (s, id) => tester(grid(s), id === 'main' ? 'L1' : id === 'rcd' ? 'L2' : 'B:' + id);
export const on = s => { grid(s); return { ...seen }; };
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
