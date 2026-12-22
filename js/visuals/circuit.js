// يجعل دائرة من circuits.json رسمًا رئيسيًا لموضوع: "visual": "circuit:اسم_الدائرة".
// أجزاؤها هي أسماء العناصر، وset يغيّر خصائصها: {"S1":{"on":true}} أو {"S1":{"pressed":true}}، أو قائمة مراحل متتابعة.
import { $$ } from '../ui.js';
import { loadCircuits } from '../content.js';
import { CircuitView } from '../engine/view.js';

export default async function (id) {
  const view = new CircuitView((await loadCircuits())[id], { external: true });
  view.el.classList.add('visual');
  $$('.part', view.el).forEach(g => { g.dataset.part = g.dataset.id; });
  return {
    el: view.el, controls: [],
    set(o) {
      for (const stage of [o].flat()) {
        for (const [k, props] of Object.entries(stage)) {
          const p = view.c.part(k), { pressed, ...rest } = props;
          Object.assign(p, rest); if (pressed != null) p.s.pressed = pressed;
        }
        view.c.run(0.1);
      }
      view.paint(0);
    },
    frame: dt => view.frame(dt),
  };
}
