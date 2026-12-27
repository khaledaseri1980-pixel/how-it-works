import { L, T, scene } from './scene9.js';

const S = [
  ['res', 'R', 'جهد وتيار معًا.'],
  ['ind', 'XL', 'التيار يتأخر.'],
  ['cap', 'XC', 'التيار يتقدم.'],
  ['zed', 'Z', 'تجمع كالأضلاع لا كالأعداد.'],
  ['fres', 'الرنين', 'XL = XC.'],
];
const art = {
  res: `${L('M200 270H430M430 270l-18 -9M430 270l-18 9', 'stroke="var(--ok,#1f9d61)" stroke-width="7"')}${T(315,300,'R = 30')}`,
  ind: `${L('M200 270V60M200 60l-9 18M200 60l9 18', 'stroke="var(--blue)" stroke-width="7"')}${T(130,90,'XL = 60')}`,
  cap: `${L('M200 270V340M200 340l-9 -18M200 340l9 -18', 'stroke="var(--or)" stroke-width="7"')}${T(130,340,'XC = 20')}`,
  zed: `${L('M200 270L430 110', 'stroke="var(--bad)" stroke-width="7"')}${L('M430 270V110M200 110h230', 'stroke-dasharray="8 8"')}${T(320,160,'Z = 50')}${T(500,200,'XL - XC = 40')}`,
  fres: `${L('M450 370V300M450 370H600')}${L('M455 368q50 -4 70 -66q20 62 70 66', 'stroke="var(--or)"')}${T(525,392,'الرنين')}`,
};
export default () => scene('متجهات المقاومة والمفاعلة والممانعة', S, art);
