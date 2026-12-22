// محرّك الاختبارات. الأنواع: mc اختيار، tf صح وخطأ، num رقم، order ترتيب.
import { $, $$, esc, make, rich } from './ui.js';

const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const digits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,،]/g, '.').trim();

/** سؤال واحد. onDone(صحيح؟) تُستدعى مرة واحدة. */
export function question(q, onDone) {
  const el = make(`<div class="q"><h3>${rich(q.q)}</h3><div class="body"></div><div class="why" role="status"></div></div>`);
  const body = $('.body', el), why = $('.why', el);
  const finish = (ok, html) => {
    el.classList.add('answered');
    why.className = 'why ' + (ok ? 'ok' : 'no');
    why.innerHTML = `<b>${ok ? 'إجابة صحيحة' : 'إجابة غير صحيحة'}</b>${html}`;
    $$('button, input', body).forEach(b => { b.disabled = true; });
    onDone?.(ok);
  };
  if (q.type === 'mc' || q.type === 'tf') {
    const opts = q.type === 'tf' ? [['صحيح', true], ['خطأ', false]].map(([t, v]) => ({ t, ok: v === q.a, why: q.why }))
      : shuffle(q.options.map(([t, w], i) => ({ t, ok: i === q.a, why: w })));
    const right = opts.find(o => o.ok);
    body.className = 'body opts' + (q.type === 'tf' ? ' two' : '');
    for (const o of opts) {
      const b = make(`<button type="button">${rich(o.t)}</button>`);
      b.addEventListener('click', () => {
        b.classList.add(o.ok ? 'right' : 'wrong'); $$('button', body)[opts.indexOf(right)].classList.add('right');
        finish(o.ok, `<p>${rich(o.why.replace(/^صحيح: /, ''))}</p>` + (!o.ok && q.type === 'mc' ? `<p>الإجابة الصحيحة: ${rich(right.t)}. ${rich(right.why.replace(/^صحيح: /, ''))}</p>` : ''));
      });
      body.append(b);
    }
  } else if (q.type === 'num') {
    const f = make(`<form class="num"><input type="text" inputmode="decimal" aria-label="إجابتك بوحدة ${esc(q.unit)}" autocomplete="off" dir="ltr"><span dir="ltr">${esc(q.unit)}</span><button class="btn" type="submit">تحقق</button><em role="alert"></em></form>`);
    f.addEventListener('submit', e => {
      e.preventDefault();
      const s = digits($('input', f).value), v = Number(s);
      if (!s || !isFinite(v)) { $('em', f).textContent = 'اكتب رقمًا فقط.'; return; }
      $('em', f).textContent = '';
      finish(Math.abs(v - q.a) <= q.tol, `<p>${rich(q.why)}</p>`);
    });
    body.append(f);
  } else {
    let left = shuffle(q.items); while (left.length > 1 && left.every((x, i) => x === q.items[i])) left = shuffle(left);
    const picked = [], ol = make('<ol class="picked"></ol>'), pool = make('<div class="opts"></div>'), act = make('<div class="row"><button class="btn" type="button">تحقق</button><button class="btn quiet" type="button">تراجع</button></div>');
    const [check, undo] = $$('button', act);
    const paint = () => {
      ol.innerHTML = picked.map(x => `<li>${rich(x)}</li>`).join('') || '<li class="hint">اضغط الخطوات بالترتيب</li>';
      pool.replaceChildren(...left.filter(x => !picked.includes(x)).map(x => { const b = make(`<button type="button">${rich(x)}</button>`); b.addEventListener('click', () => { picked.push(x); paint(); ($('button', pool) || check).focus(); }); return b; }));
      check.disabled = picked.length < left.length; undo.disabled = !picked.length;
    };
    undo.addEventListener('click', () => { picked.pop(); paint(); });
    check.addEventListener('click', () => {
      const ok = picked.every((x, i) => x === q.items[i]);
      $$('li', ol).forEach((li, i) => li.classList.add(picked[i] === q.items[i] ? 'right' : 'wrong'));
      finish(ok, (ok ? '' : `<p>الترتيب الصحيح:</p><ol>${q.items.map(x => `<li>${rich(x)}</li>`).join('')}</ol>`) + `<p>${rich(q.why)}</p>`);
    });
    body.append(ol, pool, act); paint();
  }
  return el;
}

/** اختبار كامل، سؤال بعد سؤال. */
export function quiz(list, { onFinish, again } = {}) {
  const el = make('<div class="quiz"></div>');
  const start = () => {
    let i = 0, score = 0; const marks = [];
    const show = () => {
      const q = list[i];
      const head = make(`<div class="qhead"><span>السؤال ${i + 1} من ${list.length}</span><div class="bar" aria-hidden="true">${list.map((_, k) => `<i class="${k < i ? (marks[k] ? 'ok' : 'no') : k === i ? 'now' : ''}"></i>`).join('')}</div></div>`);
      const next = make(`<button class="btn" type="button" hidden>${i + 1 < list.length ? 'السؤال التالي' : 'عرض النتيجة'}</button>`);
      next.addEventListener('click', () => { i++; i < list.length ? show() : end(); el.scrollIntoView({ block: 'nearest' }); });
      el.replaceChildren(head, question(q, ok => { marks[i] = ok; score += ok; next.hidden = false; next.focus({ preventScroll: true }); }), next);
    };
    const end = () => {
      const s = score / list.length;
      onFinish?.(s);
      const r = make(`<div class="result"><strong dir="ltr">${score} / ${list.length}</strong><p>${s === 1 ? 'إجابات كاملة. فهمت الفكرة وليس الحفظ فقط.' : s >= 0.6 ? 'نتيجة جيدة. راجع الأسئلة التي أخطأت فيها.' : 'ارجع إلى الرسم المتحرك وجرّب الخطوات مرة أخرى، ثم أعد الاختبار.'}</p><button class="btn" type="button">${again ? 'أسئلة جديدة' : 'إعادة الاختبار'}</button></div>`);
      $('button', r).addEventListener('click', again || start);
      el.replaceChildren(r);
    };
    show();
  };
  start();
  return el;
}
export { shuffle };
