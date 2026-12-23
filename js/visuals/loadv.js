// من قائمة أجهزة إلى محول: عامل الطلب ثم kVA ثم المقاس التالي. ثم توزيع الأحمال على الأطوار.
import { $, choice, slider } from '../ui.js';
import { board, put, text } from './kit.js';

const TR = [100, 160, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600], LD = [['تكييف', 300], ['مضخات', 80], ['مقابس', 120], ['إنارة', 60]], BAL = { bad: [90, 40, 20], good: [52, 50, 48] };
export default function () {
  const s = { m: 'size', d: 70, p: 0.9, g: 20, b: 'bad' }; let t = 0; const y = [0, 0, 0];
  const el = board('حساب حمل المبنى واختيار المحول وتوزيع الأطوار', `
    <g class="v-z"><g data-part="list">${LD.map(([n, k], i) => `<text class="mid" x="112" y="${66 + i * 50}" text-anchor="end">${n}</text><rect x="126" y="${48 + i * 50}" width="${k * 0.62}" height="26" rx="4" fill="var(--steel)" stroke="var(--draw)" stroke-width="2"/><rect class="u${i}" x="126" y="${48 + i * 50}" height="26" rx="4" fill="var(--or)"/><text x="${134 + k * 0.62}" y="${66 + i * 50}">${k} kW</text>`).join('')}</g><g data-part="tr"><rect x="450" y="60" width="140" height="150" rx="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><rect class="fi" x="455" width="130" fill="var(--or)" opacity=".55"/><path d="M480 60V40M520 60V40M560 60V40" stroke="var(--draw)" stroke-width="6"/><text class="big kv" x="520" y="142" text-anchor="middle"></text><text class="mid pc" x="520" y="176" text-anchor="middle"></text></g></g>
    <g class="v-b"><g data-part="ph">${[0, 1, 2].map(i => `<rect class="b${i}" x="${70 + i * 110}" width="70" stroke="var(--draw)" stroke-width="3" fill="${['var(--bad)', '#f2b632', 'var(--blue)'][i]}"/><text class="mid a${i}" x="${105 + i * 110}" y="256" text-anchor="middle"></text>`).join('')}</g><g data-part="neu"><rect class="bn" x="470" width="70" stroke="var(--draw)" stroke-width="3" fill="var(--steel)"/><text class="mid an" x="505" y="256" text-anchor="middle"></text><text class="mid" x="505" y="40" text-anchor="middle">النيوترال</text></g></g>
    <text class="big m1" x="320" y="318" text-anchor="middle"></text><text class="mid m2" x="320" y="358" text-anchor="middle"></text><text class="mid m3" x="320" y="394" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); }, cm = choice('الخطوة', [['size', 'اختيار المحول'], ['bal', 'توزيع الأطوار']], s.m, v => { s.m = v; }), cd = slider('عامل الطلب', '%', 40, 100, 5, s.d, v => { s.d = +v; go('size'); }), cp = slider('معامل القدرة', '', 0.7, 1, 0.05, s.p, v => { s.p = +v; go('size'); }), cg = slider('احتياط التوسع', '%', 0, 30, 5, s.g, v => { s.g = +v; go('size'); }), cb = choice('التوزيع', [['bad', 'عشوائي'], ['good', 'موزع']], s.b, v => { s.b = v; go('bal'); });
  return {
    el, controls: [cm, cd, cp, cg, cb],
    set(o) { Object.assign(s, o); cm.set(s.m); cd.set(s.d); cp.set(s.p); cg.set(s.g); cb.set(s.b); },
    frame(dt) {
      t += dt; const z = s.m === 'size'; $('.v-z', el).style.display = z ? '' : 'none'; $('.v-b', el).style.display = z ? 'none' : '';
      if (z) {
        const kw = 560 * s.d / 100, k = kw / s.p, q = k * (1 + s.g / 100), T = TR.find(x => x >= q - 0.01), f = k / T; LD.forEach(([, p], i) => put(el, '.u' + i, { width: p * 0.62 * s.d / 100 })); put(el, '.fi', { y: 206 - 142 * f, height: 142 * f });
        text(el, { '.kv': `${T} kVA`, '.pc': `حمله ${(f * 100).toFixed(0)}%`, '.m1': `${kw.toFixed(0)} kW ÷ ${s.p} = ${k.toFixed(0)} kVA`, '.m2': `مع الاحتياط ${q.toFixed(0)} kVA، والمقاس التالي ${T}`, '.m3': `تيار المحول الكامل نحو ${(T * 1000 / 400 / Math.sqrt(3)).toFixed(0)} A عند 400 V` }); $('.m1', el).style.fill = '';
      } else {
        const A = BAL[s.b], [a, b, c] = A, n = Math.sqrt(a * a + b * b + c * c - a * b - b * c - a * c); A.forEach((v, i) => { y[i] += (v - y[i]) * Math.min(1, dt * 3); put(el, '.b' + i, { y: 232 - y[i] * 2, height: y[i] * 2 }); text(el, { ['.a' + i]: `${y[i].toFixed(0)} A` }); }); put(el, '.bn', { y: 232 - n * 2, height: n * 2 }); const bad = n > 20; $('.m1', el).style.fill = bad ? 'var(--bad)' : '';
        text(el, { '.an': `${n.toFixed(0)} A`, '.m1': bad ? 'طور مخنوق وطوران فارغان' : 'الأطوار متقاربة', '.m2': 'مجموع الحمل واحد في الحالتين: 150 A', '.m3': bad ? 'قاطع الطور الأول يفصل، والمحول لم يمتلئ' : 'النيوترال شبه فارغ، والمحول يعطي كل قدرته' });
      }
    },
  };
}
