// مشهد الرئيسية: رحلة الكهرباء من المحطة إلى البيت، من اليمين إلى اليسار. كل جزء رابط إلى درسه.
import { make } from '../ui.js';

const w = d => `<path class="jw" d="${d}"/>`;
const PART = [
  ['#topic-generators', 'محطة تولّد', `<path class="ju" d="M112 118q12-32 4-66h40q-8 34 4 66z"/><path class="js" d="M124 44q-10-8 2-16 2-14 16-10 14-6 16 8 12 6 2 18z"/><path class="ju" d="M34 118V74l24-14v14l24-14v14l24-14v58z"/><path class="jl" d="M42 90h14v12H42zM66 90h14v12H66zM90 88h12v14H90z"/>${w('M58 66V44Q28 48 0 40')}`],
  ['#topic-power-grid', 'أبراج تنقل', `<path class="jp" d="M74 118L90 14l16 104M66 30h48M70 46h40M80 80l22 18M100 80L78 98M86 40l12 22M94 40L82 62"/>${w('M180 40Q140 62 114 32M66 32Q36 58 0 40')}<path class="jw b" d="M180 52Q144 74 110 48M70 48Q36 72 0 52"/>`],
  ['#topic-transformers', 'محول يخفض', `<path class="jp" d="M90 118V26M66 34h48"/><rect class="ju" x="64" y="52" width="52" height="42" rx="6"/><path class="jp" d="M74 52v-9M90 52v-9M106 52v-9M76 60v26M90 60v26M104 60v26"/>${w('M180 40Q140 58 106 43M74 43Q30 84 0 70')}`],
  ['#house', 'بيت يضيء', `<path class="ju" d="M34 118V66h96v52z"/><path class="jr" d="M22 70L82 26l60 44z"/><path class="jl" d="M46 78h22v18H46zM96 78h22v18H96z"/><path class="ju" d="M74 118V90h16v28z"/><circle class="jg" cx="57" cy="87" r="20"/><circle class="jg" cx="107" cy="87" r="20"/>${w('M180 70Q160 76 130 62')}`],
];
export const scene = () => make(`<nav class="jour" aria-label="رحلة الكهرباء من المحطة إلى بيتك">${PART.map(([h, t, s]) => `<a href="${h}"><svg viewBox="0 0 180 122" aria-hidden="true"><path class="jp gr" d="M0 118H180"/>${s}</svg><b>${t}</b></a>`).join('')}</nav>`);
