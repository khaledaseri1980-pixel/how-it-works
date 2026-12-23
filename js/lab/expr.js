// قارئ صيغ صغير: يحوّل "V^2/R" إلى شجرة تُحسب وتُعرض. لا يستعمل eval.
import { n } from './examples.js';
const FN = { sqrt: Math.sqrt, ln: Math.log, log: Math.log10, exp: Math.exp, tan: Math.tan, acos: Math.acos };
const cache = new Map();

export function parse(src) {
  if (cache.has(src)) return cache.get(src);
  const tok = src.match(/\d+(?:\.\d+)?|[A-Za-z]\w*|[-+*/^()]/g); let i = 0;
  const eat = t => { if (tok[i] !== t) throw new Error(`صيغة خاطئة: ${src}`); i++; };
  const bin = (next, ops) => () => { let a = next(); while (ops.includes(tok[i])) { const op = tok[i++]; a = { op, a, b: next() }; } return a; };
  const atom = () => {
    const t = tok[i++];
    if (t === '(') { const e = sum(); eat(')'); return e; }
    if (/^\d/.test(t)) return { num: +t };
    if (tok[i] === '(' && FN[t]) { i++; const a = sum(); eat(')'); return { fn: t, a }; }
    if (t === 'PI') return { num: Math.PI, pi: true };
    if (!/^[A-Za-z]/.test(t || '')) throw new Error(`صيغة خاطئة: ${src}`);
    return { id: t };
  };
  const pow = () => { const a = atom(); if (tok[i] === '^') { i++; return { op: '^', a, b: pow() }; } return a; };
  const neg = () => { if (tok[i] === '-') { i++; return { op: 'neg', a: neg() }; } return pow(); };
  const prod = bin(neg, '*/'), sum = bin(prod, '+-');
  const tree = sum(); if (i !== tok.length) throw new Error(`صيغة خاطئة: ${src}`);
  cache.set(src, tree); return tree;
}
export const ids = e => e.id ? [e.id] : [e.a, e.b].filter(Boolean).flatMap(ids);

/** قيمة undefined تعني خانة اختيارية تُركت فارغة، فيسقط حدّها من الجمع. */
const gone = (e, v) => e.id ? v[e.id] === undefined : e.op === '/' ? gone(e.b, v) : false;
export function calc(e, v) {
  if (e.num !== undefined) return e.num;
  if (e.id) return v[e.id];
  if (e.fn) return FN[e.fn](calc(e.a, v));
  if (e.op === 'neg') return -calc(e.a, v);
  if (e.op === '+' || e.op === '-') { if (gone(e.b, v)) return calc(e.a, v); }
  const a = calc(e.a, v), b = calc(e.b, v);
  return { '+': () => a + b, '-': () => a - b, '*': () => a * b, '/': () => a / b, '^': () => a ** b }[e.op]();
}

const P = { '+': 1, '-': 1, neg: 1, '*': 2, '/': 4, '^': 3 }, prec = e => e.op ? P[e.op] : 5;
/** name(id) يعيد نص المتغير: رمزه أو قيمته. times علامة الضرب. */
export function html(e, name, v = null, times = '·') {
  const go = x => html(x, name, v, times), wrap = (x, min) => prec(x) < min ? `(${go(x)})` : go(x);
  if (e.pi) return 'π';
  if (e.num !== undefined) return n(e.num);
  if (e.id) return name(e.id);
  if (e.fn === 'sqrt') return `<span class="rad">√<span>${go(e.a)}</span></span>`;
  if (e.fn === 'exp') return `e<sup>${go(e.a)}</sup>`;
  if (e.fn) return `${{ acos: 'cos⁻¹' }[e.fn] || e.fn}(${go(e.a)})`;
  if (e.op === 'neg') return `−${wrap(e.a, 2)}`;
  if (e.op === '/') return `<span class="frac"><span>${go(e.a)}</span><span>${go(e.b)}</span></span>`;
  if (e.op === '^') return `${e.a.op || e.a.fn ? `(${go(e.a)})` : go(e.a)}<sup>${go(e.b)}</sup>`;
  if (v && (e.op === '+' || e.op === '-') && gone(e.b, v)) return go(e.a);
  if (e.op === '*') return `${wrap(e.a, 2)} ${times} ${wrap(e.b, 2)}`;
  return `${go(e.a)} ${e.op === '-' ? '−' : '+'} ${wrap(e.b, e.op === '-' ? 2 : 1)}`;
}
