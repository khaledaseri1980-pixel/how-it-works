// الجولة القصيرة لأول زيارة.
import { $, $$, make } from '../ui.js';
import { store } from '../store.js';

const CARDS = [
  ['washer', 'كل جهاز له صفحة', 'تعريف بسيط، ثم صورة تتحرك، ثم خطوات عمله وأعطاله. وتفككه قطعة قطعة.', 'device', 'اختر جهازًا'],
  ['bulb', 'ابدأ من لمبة واحدة', 'أضف مفتاحًا ثم فيوزًا ثم محركًا، وشاهد ما يتغير في كل مرة. لا تحتاج خلفية سابقة.', 'learn', 'شاهد المراحل'],
  ['multimeter', 'واسأل متى شئت', 'العدسة في أعلى كل صفحة تبحث في الأجهزة والقوانين والمصطلحات والرموز معًا.', 'ref', 'ابحث عن معلومة'],
];
/** جولة اختيارية من ثلاث بطاقات. done يستلم الباب الذي اختاره الزائر، أو لا شيء. */
export function tour(done) {
  let i = 0;
  const d = make('<dialog class="tour" aria-label="جولة قصيرة"><div class="card"></div><div class="tnav"><button type="button" class="btn quiet skipit">تخطَّ</button><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><button type="button" class="btn hot nxt"></button></div></dialog>');
  const paint = () => { const [m, t, p, , go] = CARDS[i]; $('.card', d).innerHTML = `<div class="sheet"><img src="img/3d/${m}.webp" alt=""></div><h2>${t}</h2><p>${p}</p><button type="button" class="link">${go}</button>`;
    $$('.dots i', d).forEach((x, k) => x.classList.toggle('on', k === i)); $('.nxt', d).textContent = i < 2 ? 'التالي' : 'ابدأ'; $('.link', d).onclick = () => end(CARDS[i][3]); };
  const end = k => { store.setToured(); d.close(); d.remove(); done(k); };
  $('.nxt', d).onclick = () => { if (i < 2) { i++; paint(); } else end(); };
  $('.skipit', d).onclick = () => end(); d.addEventListener('cancel', e => { e.preventDefault(); end(); });
  document.body.append(d); paint(); d.showModal(); $('.nxt', d).focus();
}
