import { L, T, scene } from './scene9.js';

const S = [
  ['coil', 'الملف', 'اللفات × التيار تدفع الفيض.'],
  ['core', 'القلب', 'طريق سهل للفيض.'],
  ['flux', 'الفيض', 'يقابل التيار.'],
  ['gap', 'الثغرة', 'هواء قليل ومقاومة كبيرة.'],
  ['sat', 'التشبع', 'امتلأ الحديد فلا يحمل أكثر.'],
];
const art = {
  coil: `${L('M148 140h64l-64 16', 'stroke="var(--or)" stroke-width="7"')}${L('M148 160h64l-64 16', 'stroke="var(--or)" stroke-width="7"')}${L('M148 180h64l-64 16', 'stroke="var(--or)" stroke-width="7"')}${L('M148 200h64l-64 16', 'stroke="var(--or)" stroke-width="7"')}${L('M148 220h64l-64 16', 'stroke="var(--or)" stroke-width="7"')}${L('M148 240h64l-64 16', 'stroke="var(--or)" stroke-width="7"')}${L('M148 260h64l-64 16', 'stroke="var(--or)" stroke-width="7"')}${L('M148 140H90M148 276H90', 'stroke="var(--or)"')}${T(80,130,'الملف N')}${T(80,310,'I')}`,
  core: `${L('M180 80H460V330H180z', 'stroke="var(--steel)" stroke-width="46" stroke-dasharray="605 40" stroke-dashoffset="-345"')}${T(320,40,'القلب الحديدي')}`,
  flux: `${L('M192 92H448V318H192z', 'stroke="var(--blue)" stroke-width="4" stroke-dasharray="14 10"')}${L('M300 80l20 12l-20 12', 'stroke="var(--blue)"')}${T(320,135,'الفيض Φ')}`,
  gap: `${L('M434 195h52M434 235h52', 'stroke="var(--bad)"')}${L('M500 195v40', 'stroke="var(--bad)"')}${T(560,222,'الثغرة')}`,
  sat: `${L('M250 290V180M250 290H390')}${L('M250 290q30 -90 60 -96t80 -6', 'stroke="var(--bad)" stroke-width="6"')}${T(330,170,'يتشبع')}`,
};
export default () => scene('دائرة مغناطيسية بملف وقلب وثغرة', S, art);
