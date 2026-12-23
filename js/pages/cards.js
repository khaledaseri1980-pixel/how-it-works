// بطاقات مراجعة من القاموس: الاسم، ثم المعنى حين تقلبها، وتقرر أنت هل تعرفه. داخل المسار التعليمي وحده.
import { $, $$, esc, make, rich } from '../ui.js';
import { loadLibrary } from '../content.js';
import { store } from '../store.js';
import { mix } from './quiz.js';
import { pageHead } from './parts.js';

const key = x => 'card:' + x.en;
/** عشر بطاقات: ما لم تعرفه أولًا، ثم مراجعة ما عرفته. */
export const pick = (items, known, n = 10) => { const l = mix(items); return [...l.filter(x => !known(x)), ...l.filter(known)].slice(0, n); };

export default async function () {
  const { items } = await loadLibrary('terms'), cats = [...new Set(items.map(x => x.cat))], known = x => store.isDone(key(x));
  const el = make(`<div>${pageHead({ path: [['#path', 'المسار التعليمي']], title: 'بطاقات المراجعة', desc: 'اقرأ الكلمة، وقل معناها في نفسك، ثم اقلب البطاقة.' })}<section><div class="wrap quizx" tabindex="-1"></div></section></div>`), box = $('.quizx', el);
  const menu = () => {
    box.innerHTML = `<h2>ماذا تراجع؟</h2><div class="cgrid">${['', ...cats].map(c => {
      const l = c ? items.filter(x => x.cat === c) : items;
      return `<button type="button" data-c="${esc(c)}"><b>${esc(c || 'كل المصطلحات')}</b><small>تعرف ${l.filter(known).length} من ${l.length}</small></button>`;
    }).join('')}</div>`;
    $$('button', box).forEach(b => b.addEventListener('click', () => run(b.dataset.c)));
  };
  const run = c => {
    const queue = pick(c ? items.filter(x => x.cat === c) : items, known), all = queue.length;
    let ok = 0;
    const done = () => {
      box.innerHTML = '<div class="qend"><h2>أنهيت هذه المجموعة</h2><button type="button" class="btn hot next1">بطاقات أخرى</button><button type="button" class="btn quiet back1">اختر موضوعًا آخر</button></div>';
      $('.next1', box).addEventListener('click', () => run(c)); $('.back1', box).addEventListener('click', menu);
    };
    const show = () => {
      const x = queue[0]; if (!x) return done();
      box.innerHTML = `<span>عرفت ${ok} من ${all}</span><span class="pbar"><i style="width:${ok / all * 100}%"></i></span><button type="button" class="flip"><b>${esc(x.name)}</b><span dir="ltr">${esc(x.en)}</span><small>اضغط لترى المعنى</small></button><div class="mean" role="status"></div>`;
      const f = $('.flip', box), mean = $('.mean', box);
      f.addEventListener('click', () => {
        f.disabled = true; $('small', f).textContent = 'المعنى:';
        mean.innerHTML = `<p>${rich(x.g)}</p>${x.i ? `<p class="keep">${rich(x.i)}</p>` : ''}<div class="row"><button type="button" class="btn hot y">أعرفها</button><button type="button" class="btn quiet n">أعدها عليّ</button></div>`;
        const go = yes => { store.setDone(key(x), yes); queue.shift(); if (yes) ok++; else queue.push(x); show(); box.focus({ preventScroll: true }); };
        $('.y', mean).addEventListener('click', () => go(true)); $('.n', mean).addEventListener('click', () => go(false));
        $('.y', mean).focus({ preventScroll: true }); mean.scrollIntoView({ block: 'nearest' });
      });
    };
    show();
  };
  menu();
  return { el, title: 'بطاقات المراجعة' };
}
