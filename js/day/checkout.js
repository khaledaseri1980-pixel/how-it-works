// الشراء من محل الأدوات: تأخذ الأداة من طاولة العرض، ثم تدفع ثمنها عند المحاسب. ولا تخرج بها دون دفع.
import { buy, GOALS, has, nextGoal } from './shop.js';
import { AT, SPOT, world } from './store.js';
/* المحاسب يحييك كلما دخلت المحل بعد غياب. */
/** g أدوات اللعبة، doors قطع المعروضات، clerk المحاسب (قد يتأخر تحميله). */
export function counter(g, doors, me) {
  let basket = null, was = false, greeted = -1e9;
  const L = GOALS.filter(x => x.at === 'shop'), shown = () => { for (const x of L) for (const m of doors['item_' + x.id] || []) m.visible = !has(g.set, x.id) && basket !== x; };
  const inside = () => me.z > AT.z + 0.1 && Math.abs(me.x - AT.x) < AT.w / 2;
  const take = x => { const next = nextGoal(g.set); if (x !== next) { g.tell(`«${x.name}» ${x.he ? 'تحتاجه' : 'تحتاجها'} بعد أن تنجز هذا: ${next.buy}.`, 5); return; } basket = x; g.sfx('lid'); shown(); g.tell(`حملتَ ${x.name}. ${x.he ? 'ثمنه' : 'ثمنها'} ${x.cost} عملة. اذهب إلى المحاسب لتدفع.`, 5); };
  const pay = () => {
    if (!basket) { g.tell('المحاسب: أهلًا! خذ ما تحتاجه من طاولة العرض، ثم أحضره إليّ.', 5); return; }
    const x = basket, c = +g.set.coins || 0; basket = null;
    if (c < x.cost) { shown(); g.tell(`المحاسب: ينقصك ${x.cost - c} عملة. سأعيدها إلى الطاولة.`, 5); return; }
    buy(g, x); shown();
  };
  const at = (k, y) => { const [a, b] = world(SPOT[k]); return [a, y, b]; };
  const things = Object.fromEntries(L.map(x => ['item_' + x.id, { f: [0, -1], big: 0.5, get mute() { return has(g.set, x.id) || !!basket; }, at: () => at(x.id, 1.05), text: () => `خذ ${x.name} (${x.cost} عملة)`, go: () => take(x) }]));
  things.till = { f: [0, -1], big: 0.7, at: () => at('till', 1.3), text: () => basket ? `ادفع ${basket.cost} عملة` : 'كلّم المحاسب', go: pay };
  things.shop = { f: [0, -1], big: 0.8, get mute() { return inside(); }, at: () => { const x = nextGoal(g.set); return inside() && x?.at === 'shop' ? at(basket ? 'till' : x.id, 1.1) : [AT.x, 1.4, AT.z - 0.4]; }, text: () => 'محل الأدوات الكهربائية', go: () => g.tell('ادخل من الباب، خذ الأداة من طاولة العرض، ثم ادفع عند المحاسب.', 5) };
  return { things, shown, /** هل خرج بشيء لم يدفع ثمنه؟ */ tick() { const now = inside(), t = performance.now(); if (now && !was && t - greeted > 45000) { greeted = t; g.speak('clerk_hi'); g.tell('المحاسب: أهلًا وسهلًا! خذ ما تحتاجه من طاولة العرض، ثم أحضره إليّ.', 5); } was = now; if (basket && me.z < AT.z - 0.3) { g.tell(`المحاسب: لم تدفع بعد! أعدتُ ${basket.name} إلى الطاولة.`, 5); basket = null; shown(); } shown(); } };
}
