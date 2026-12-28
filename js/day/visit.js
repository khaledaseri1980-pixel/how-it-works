// زيارة جار: الجوال يرن، فتأخذ الحقيبة وتمشي إليه، ويفتح لك، ثم تعمل وتعود. هذا مشترك بين المهمات، وما يخص كل عطل يأتي من ملف مهمته.
import { litter } from './manual.js';
import { GATES, across } from './gate.js';
import { sfx, warm } from './audio.js';
import { any, clipsOf, reward, talker, wait } from './talk.js';
const WAY = ['ring', 'call', 'bag', 'go', 'in', 'back', 'end'];
/** o: ‏{ id, who, title, m, LINES, THINK, packed نص الحقيبة, voices مقاطع تُحمّل عند الدخول }. make(v): ما يخص المهمة: ‏{ chat, calm, steps, acts, hot, inside, lamps, tick, tidy }. */
export function visit(G, { id, who, names, title, m, LINES, THINK, packed, order, lampsLeft = () => 1 }, make) {
  /* اسمه كما يقع في الجملة: «أخبر أبا ناصر»، «سلّم على أبي ناصر» */
  const { acc, gen, home } = { acc: who, gen: who, home: `بيت ${who}`, ...names };
  const v = { at: 'ring', clock: 0, met: false, hold: 0, worry: 0, rest: 70, world: () => G.world(id) }, V = v.V = talker(G, { house: id, who, calling: () => v.at === 'call', THINK }), { said, line, scene } = V;
  let ringT = 0, rings = 0, bag = null, knocking = false, mine = null; const mess = litter(G), tidied = () => mess.dropped && !mess.left(); const past = k => WAY.indexOf(v.at) > WAY.indexOf(k);
  const face = () => { const her = v.world().mover; her.turn(Math.atan2(G.me.x - her.x, G.me.z - her.z)); return her; };
  async function answer() { sfx('lid'); v.at = 'call'; G.set.calls = [{ who, at: Date.now() }, ...G.set.calls || []].slice(0, 8); G.keep(); if (!await scene(LINES.ring)) return; v.at = 'bag'; G.show(); }
  async function chat() { const h = v.world().P.HOST, her = v.world().mover; if (her.moving || (!v.met && Math.hypot(her.x - h.x, her.z - h.z) > 1)) { G.tell(`الحق بـ${gen}.`); return; } G.aim(her.at()); face(); v.worry = 0; v.rest = 90; if (!v.met) { if (!await scene(LINES.hello)) return; v.met = true; } await mine.chat(); }
  /** إن طال العمل يأتيك صاحب البيت ويسأل، ويظهر زر لتطمئنه. */
  function ask() {
    v.worry = 40; v.rest = 110; const w = v.world(), her = w.mover, dx = her.x - G.me.x, dz = her.z - G.me.z, d = Math.hypot(dx, dz) || 1;
    const say = () => { if (V.dead || v.at !== 'in' || v.worry <= 0) return; face(); V.idea = line(any(LINES.worry), true); G.tools(); }; if (d < 1.9) { say(); return; } const [x, z] = w.K.push(G.me.x + dx / d * 1.5, G.me.z + dz / d * 1.5, w.K.walls({}), 0.32); her.go(x, z, Math.atan2(-dx, -dz), say);
  }
  const back = () => { const w = v.world(), h = w.P.HOST; if (v.at === 'in' && Math.hypot(w.mover.x - h.x, w.mover.z - h.z) > 0.3) w.mover.go(h.x, h.z, h.yaw); };
  async function calm() { if (v.worry <= 0) return; v.worry = 0; G.tools(); V.idea = (async () => { await line(LINES.calm[mine.calm()], true); if (!V.dead) await line(any(LINES.relief), true); })(); await V.idea; if (!V.dead) back(); }
  /** لمس سلك حي: ومضة، وتفقد نجمة السلامة. */
  v.shock = () => { sfx('zap'); G.hit(); G.leaveUp(); if (!said.has('ouch')) { said.add('ouch'); V.idea = V.idea.then(async () => { for (const l of LINES.shock) { if (V.dead) return; await line(l, true); } }); } else { said.delete('saad_08'); V.think('saad_08'); } G.tell('لمستَ سلكًا فيه كهرباء. خسرتَ نجمة السلامة. افصل القاطع وتأكد بالفاحص قبل اللمس.', 6); };
  /** تسليم العمل. text: ‏{ title, why, left, safe, craft, log }. */
  v.finish = async text => { if (!await scene(LINES.end)) return; const r = m.finish({ clean: tidied(), onTime: v.clock < 300 }); if (!r) return; v.at = 'back'; v.worry = 0; G.show(); G.tools(); G.set.last = { ...G.set.last, [id]: m.cause }; sfx('done'); setTimeout(() => sfx('coin'), 500); reward(G, { id, r, ...text, home: () => { G.shut(); G.show(); const w = v.world(), Q = w.P.GREET; w.mover.go(Q.x, Q.z, Q.yaw); }, again: () => { G.shut(); G.again(); } }); };
  /** لوحة الكهرباء. check(id, v) يرجع نص المنع، وacts أزرار المهمة. */
  v.board = ({ check, acts, opened, extra }) => G.boardView({ extra, br: () => m.br, set(b, on) { const no = check(b, on); if (no) { sfx('locked'); G.tell(no); return false; } if (m.breaker(b, on) === false) return false; G.show(); G.tools(); return true; }, acts, opened });
  mine = make(v);
  return {
    m, house: id, who, he: !!names, title, get at() { return v.at; }, get talking() { return !V.box.hidden; }, skip: V.skip, lampsLeft, ringing: () => v.at === 'ring', answer, get packed() { return !['ring', 'call', 'bag', 'end'].includes(v.at); },
    async start() { G.warmWorld('street').then(() => V.dead || G.warmWorld(id)); bag = (await import('./kit.js')).toolbag(-2.58, 4.0); if (V.dead) return; G.homeScene.add(bag); G.homeThings.bag = { z: 0, f: [1, 0], big: 0.35, at: () => [-2.58, 0.22, 4.0], text: () => 'خذ حقيبة العدة', go() { if (v.at !== 'bag') { G.tell('ردّ على الجوال أولًا.'); return; } sfx('lid'); bag.visible = false; delete G.homeThings.bag; v.at = 'go'; G.tell(packed, 5); G.show(); } }; warm(clipsOf(LINES.ring)); },
    stop() { V.stop(); mess.remove(); if (bag) G.homeScene.remove(bag); delete G.homeThings.bag; const w = v.world(); if (w) { mine.tidy(w); const h = w.P.HOST; w.mover.put(h.x, h.z, h.yaw); } },
    steps: () => [['رد على الجوال', past('call')], ['خذ حقيبة العدة', past('bag')], [`اذهب إلى ${gen}`, past('go')], ...mine.steps(past('in')), ['التقط القطع المتناثرة', past('in') || tidied()], ['سلّم العمل', past('in')], ['ارجع إلى بيتك', v.at === 'end']],
    quest() {
      const { at } = v, here = G.here; if (at === 'ring') return ['جوالك يرن. اضغط «رد على الجوال».']; if (at === 'call') return null; if (at === 'bag') return ['خذ حقيبة العدة.', 'bag', 'home']; if (at === 'go') return [`اذهب إلى ${home}.`, ...(here === 'home' ? ['exit', 'home'] : [id, 'street'])]; if (at === 'back') return ['ارجع إلى بيتك.', ...(here === id ? ['exit', id] : ['home', 'street'])]; if (at === 'end') return ['انتهى يومك. نم حتى الصباح، أو تجوّل كما تحب.'];
      if (!v.met) return [`سلّم على ${gen}.`, 'host', id]; if (m.stage === 'done' && mess.left()) return [`التقط القطع المتناثرة على الأرض، ثم أخبر ${acc}.`, mess.first(), id]; const n = mine.next?.() || m.next(); return [n[0], n[1], id];
    },
    acts() { if (v.at === 'ring') return [['رد على الجوال', answer, true], ['ارفض المكالمة', G.decline]]; if (v.at === 'end' && !(G.focus && !G.focus.out)) return [['نم حتى الصباح', G.sleep]]; if (v.at !== 'in' || (G.focus && !G.focus.out)) return []; if (v.worry > 0) return [[`طمّن ${acc}`, calm, true]]; return mine.acts?.() || []; },
    hot: b => mine.hot(b),
    leave() { const { at } = v; if (at === 'in' && G.here === id) { G.tell('لم تنتهِ المهمة بعد.'); return false; } if (at === 'ring' || at === 'call') { G.tell('جوالك يرن. ردّ عليه أولًا.'); return false; } if (at === 'bag') { G.tell('خذ حقيبة العدة أولًا.'); return false; } return true; },
    /** تطرق الباب، فتسمع الخطوات، ثم يُفتح لك وتدخل بنفسك. */
    knock() { if (v.at === 'back' || v.at === 'end') { G.tell('انتهى عملك هنا.'); return; } if (v.at === 'in') { G.openGate(id); return; } if (knocking) return; knocking = true; sfx('bell'); warm(clipsOf([LINES.door, LINES.follow])); (async () => {
      await Promise.all([wait(900), G.warmWorld(id)]); if (V.dead) return; const w = v.world(); if (!w) { knocking = false; await G.openGate(id); return; } const [bx, bz] = GATES[id].b;
      w.mover.put(w.P.GREET.x, w.P.GREET.z, w.P.GREET.yaw); for (let i = 0; i < 4; i++) { sfx('tile', [bx, 0.4, bz - 0.3 - (3 - i) * 1.1]); await wait(order?.step || 420); if (V.dead) return; } await G.openGate(id); knocking = false; if (V.dead) return; await wait(700); for (const l of LINES.door) { if (V.dead || G.here !== 'street') break; await line(any(l), true); } })(); },
    crossed(here) {
      if (here === id && v.at === 'go') { v.at = 'in'; warm(Object.keys(THINK).concat(clipsOf(Object.values(LINES)))); G.levers(m.br, true); const w = v.world(), h = w.P.HOST; if (knocking || Math.hypot(w.mover.x - h.x, w.mover.z - h.z) > 1) setTimeout(() => { if (V.dead) return; V.idea = line(LINES.follow, true); w.mover.go(h.x, h.z, h.yaw); }, 500); }
      if (here === 'home' && v.at === 'back') { v.at = 'end'; setTimeout(() => { if (!V.dead) G.open(`<h2>انتهى يومك</h2><p>رصيدك ${G.coins(+G.set.coins || 0)}.</p>`, [['نم حتى الصباح', G.sleep], ['تجوّل في البيت', () => G.shut()]]); }, 2200); } G.show();
    },
    inside: Q => ({
      host: { get mute() { return m.done; }, f: [-1, 0], big: 0.6, at: () => v.world()?.mover.at() || Q.POINTS.host, text: () => m.stage === 'done' ? `أخبر ${acc}` : v.met ? `تحدّث مع ${gen}` : `سلّم على ${gen}`, go: () => { if (!m.done) chat(); } },
      exit: { f: [0, -1], big: 0.4, gate: id, at: () => Q.POINTS.exit, text: () => 'افتح الباب', go() { if (v.at === 'in') { G.tell('لم تنتهِ المهمة بعد.'); return; } if (v.at === 'back' && !said.has('bye')) { said.add('bye'); V.idea = line(LINES.bye, true); } G.openGate(id); } },
      ...mine.inside(Q), ...mess.things(Q.zoneAt),
    }),
    lamps: () => mine.lamps(),
    tick(dt) {
      if (v.at === 'ring' && (ringT -= dt) < 0) { /* لم يرد أحد: يتوقف الرنين وتصير مكالمة فائتة */ if (++rings > 11) { G.decline(true); return; } ringT = 2.6; sfx('ring'); } if (v.at === 'go') { v.clock += dt; } V.murmur(dt, G.here === 'street' ? v.at === 'back' ? 'back' : v.at === 'go' ? 'walk' : '' : G.here === 'home' && v.at === 'end' ? 'home' : '');
      const w = v.world(); if (!w || (G.here !== id && G.gate !== id)) return; const { host, mover } = w, me = G.here === id ? [G.me.x, 0, G.me.z] : across(GATES[id], [G.me.x, 0, G.me.z], -1), near = Math.hypot(me[0] - mover.x, me[2] - mover.z) < 3.4; mover.tick(dt, G.here === id ? [me[0], me[2]] : null);
      if (v.at === 'in' && v.met && !m.done && G.here === id && !G.busy && !G.hop) { if (v.worry > 0) { if ((v.worry -= dt) <= 0) { G.tools(); back(); } } else if (V.box.hidden && !mover.moving && (v.rest -= dt) <= 0) ask(); }
      host.tick(dt, V.level, near && (!G.focus || v.worry > 0) ? [me[0], 1.6, me[2]] : null); mine.tick?.(dt, w); if (v.at === 'in' && m.stage === 'done' && !mess.dropped && G.here === id && !G.focus) { mess.drop(w); G.tell('تناثرت قطع أسلاك من عملك. التقطها قبل أن تسلّم.', 5); G.show(); G.tools(); }
    },
  };
}
