// يجعل دائرة من circuits.json رسمًا رئيسيًا لموضوع: "visual": "circuit:اسم_الدائرة".
// أجزاؤها هي أسماء العناصر، وset يغيّر خصائصها: {"S1":{"on":true}} أو {"S1":{"pressed":true}}، أو قائمة مراحل متتابعة.
import { $$, make } from '../ui.js';
import { scope } from '../engine/scope.js';
import { loadCircuits } from '../content.js';
import { CircuitView } from '../engine/view.js';

export default async function (id) {
  const view = new CircuitView((await loadCircuits())[id], { external: true });
  view.el.classList.add('visual');
  $$('.part', view.el).forEach(g => { g.dataset.part = g.dataset.id; });
  // دائرة لها راسم إشارة: يُعرض تحتها
  const def = (await loadCircuits())[id], sc = def.scope && scope(def.scope, view.c); let el = view.el;
  if (sc) { view.onStep = sc.push; view.el.classList.remove('visual'); el = make('<div class="visual"></div>'); el.append(view.el, sc.el); }
  return {
    el, controls: [],
    set(o) {
      for (const stage of [o].flat()) {
        for (const [k, props] of Object.entries(stage)) {
          const p = view.c.part(k), { pressed, blown, ...rest } = props;
          Object.assign(p, rest); if (pressed != null) p.s.pressed = pressed; if (blown != null) Object.assign(p.s, { blown, heat: 0 });
        }
        view.c.run(0.1);
      }
      view.paint(0);
    },
    frame: dt => { view.frame(dt); sc?.draw(); },
  };
}
