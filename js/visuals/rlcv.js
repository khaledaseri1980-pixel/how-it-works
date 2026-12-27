import { cards } from './cards.js';

export default () => cards('دوائر RLC والممانعة', [
  ['res', 'R', 'جهد وتيار معًا.'],
  ['ind', 'XL', 'التيار يتأخر.'],
  ['cap', 'XC', 'التيار يتقدم.'],
  ['zed', 'Z', 'تجمع كالأضلاع لا كالأعداد.'],
  ['fres', 'الرنين', 'XL = XC.'],
]);
