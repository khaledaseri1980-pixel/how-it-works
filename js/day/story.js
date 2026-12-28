// سير مهمة أم ليلى: مكالمة، ثم حقيبة، ثم مشي، ثم حوار وتحقيق وإصلاح وتسليم. المنطق الكهربائي كله في layla.js، والشاشة والحركة في pages/day.js.
import { litter, pair, screwer } from './manual.js';
import { GATES, across } from './gate.js';
import { sfx, warm } from './audio.js';
import { CAUSES, Mission } from './layla.js';
import { any, clipsOf, reward, talker, wait } from './talk.js';
/** ما يقال: ‏[المتكلم، النص، المقطع المسجل]. السطر بلا مقطع يُعرض نصًا، والقائمة داخل القائمة صيغ للمعنى نفسه يُختار منها واحدة كل مرة. */
const LINES = {
  ring: [[['سعد', 'مرحبًا، السلام عليكم. معك سعد الكهربائي.', 'saad_call_a'], ['سعد', 'أهلًا، معك سعد. تفضّل.', 'saad_call_b'], ['سعد', 'أهلًا وسهلًا. معك سعد، كيف أخدمك؟', 'saad_call_c']], ['أم ليلى', 'مرحبًا. هل أنت سعد الكهربائي؟', 'layla_call_1'], ['أم ليلى', 'لمبة الصالون لا تضيء. هل يمكنك أن تأتي إلينا؟', 'layla_call_2'], ['سعد', 'لا تقلقي، الأمر بسيط إن شاء الله.', 'saad_calm_f'], ['أم ليلى', 'شكرًا لك. بيتي قريب، على الطريق الرئيسي.', 'layla_call_3']],
  /* عند الباب، ثم تقودك إلى الصالون */
  door: [[['سعد', 'صباح الخير. أنا سعد الكهربائي.', 'saad_01'], ['سعد', 'صباح الخير. جئت لأرى مشكلة الكهرباء.', 'saad_hello_b'], ['سعد', 'صباح الخير. أنا سعد، اتصلتِ بي قبل قليل.', 'saad_hello_f']], ['أم ليلى', 'أهلًا وسهلًا يا سعد! تفضّل بالدخول.', 'layla_door']],
  follow: ['أم ليلى', 'اللمبة في الصالون. تعال معي.', 'layla_follow'],
  hello: [['سعد', 'ما المشكلة بالضبط؟', 'saad_what'], ['أم ليلى', 'إنها اللمبة. لا تضيء منذ أمس.', 'layla_01']],
  /* إن طال العمل: تسأل، فتطمئنها */
  worry: [['أم ليلى', 'كيف يسير العمل؟ هل هناك ما يخيف؟', 'layla_worry_1'], ['أم ليلى', 'تأخرت قليلًا يا سعد. هل كل شيء بخير؟', 'layla_worry_2'], ['أم ليلى', 'احذر من الكهرباء يا سعد.', 'layla_worry_3']],
  calm: { look: ['سعد', 'لا تقلقي. ما زلت أفحص، وسأجد السبب.', 'saad_calm_look'], safe: ['سعد', 'اطمئني، فصلت الكهرباء والعمل آمن.', 'saad_calm_safe'], near: ['سعد', 'أبشري، لم يبق إلا القليل.', 'saad_calm_near'] },
  relief: [['أم ليلى', 'أعانك الله. خذ وقتك.', 'layla_relief_1'], ['أم ليلى', 'الحمد لله، طمأنتني.', 'layla_relief_2']],
  shock: [['أم ليلى', 'يا إلهي! هل أنت بخير؟', 'layla_shock'], ['سعد', 'أنا بخير. سأنتبه أكثر من الآن.', 'saad_fine']],
  bye: ['أم ليلى', 'في أمان الله يا سعد. شكرًا جزيلًا.', 'layla_bye'],
  ask: [['سعد', 'حسنًا، كيف انطفأت؟', 'saad_02'], ['سعد', 'هل حدث شيء قبل أن تنطفئ؟', 'saad_before_f']],
  how: { layla_02a: 'سمعت طقّة خفيفة، ثم انطفأت.', layla_02b: 'كانت تومض كلما ضغطت المفتاح، ثم توقفت.', layla_02c: 'انطفأت لمبات البيت كلها معًا! لكن التلفزيون يعمل.' },
  touched: [['سعد', 'هل حاولتِ إصلاحها؟', 'saad_03'], ['أم ليلى', 'لا، لم ألمس شيئًا. أنا أخاف من الكهرباء.', 'layla_03'], [['سعد', 'لا تخافي. سأفحصها لك.', 'saad_04'], ['سعد', 'لا تقلقي، الأمر بسيط إن شاء الله.', 'saad_calm_f']]],
  end: [['سعد', 'أرأيتِ؟ عادت كما كانت.', 'saad_back_f'], ['أم ليلى', 'أضاءت! سلمت يداك، لقد أرحتني.', 'layla_04'], [['سعد', 'العفو، هذا واجبنا. مع السلامة.', 'saad_15'], ['سعد', 'أسعدك الله. مع السلامة.', 'saad_bye_f2'], ['سعد', 'في أمان الله. وإن احتجتِ إلى شيء فاتصلي بي.', 'saad_bye_f3']]],
};
const THINK = { saad_live: 'لا، ما زالت فيه كهرباء.', saad_lit: 'أضاء الفاحص. انتبه يا سعد.', saad_here: 'هنا توجد كهرباء.', saad_safe: 'المكان آمن الآن.', saad_start: 'لم يضئ الفاحص. يمكنني أن أبدأ.', saad_dead: 'حسنًا، لا كهرباء هنا.', saad_oops: 'هذا خطئي. سأعود وأفحص من جديد.', saad_next: 'حسنًا، هذا سليم. لننظر إلى غيره.', saad_nothere: 'لا، ليس من هنا.', saad_works: 'اشتغلت، الحمد لله!', saad_yalla: 'هيا، بسم الله.', saad_firm: 'ثبّتناه جيدًا. لنجرّب.', saad_05: 'السلامة أولًا. سأنزل قاطع الإنارة.', saad_06: 'سأجرّب الفاحص على مقبس يعمل، لأتأكد أنه سليم.', saad_07: 'لا كهرباء هنا. أستطيع أن أعمل الآن.', saad_08: 'أوه! في السلك كهرباء. نسيت أن أنزل القاطع.', saad_09: 'لأفكر. هل تصل الكهرباء إلى المفتاح أم لا؟', saad_10: 'سأجرّب لمبة سليمة.', saad_11: 'سأنظر خلف المفتاح. ربما ارتخى السلك.', saad_12: 'لا، ليس هذا هو السبب. سأراجع ما قسته.', saad_13: 'وجدته! هذا هو العطل.', saad_14: 'سأرفع القاطع، ثم أجرّب.' };
const WHY = { lamp: 'انقطع فتيل اللمبة، فلم تعد الكهرباء تكمل طريقها. لذلك كانت الكهرباء تصل إلى حاملها واللمبة مطفأة.', wire: 'انفلت السلك الذاهب إلى اللمبة من المفتاح. لذلك كانت الكهرباء تدخل المفتاح ولا تصل إلى حامل اللمبة.', breaker: 'أنزل أحدٌ في البيت قاطع الإنارة بالخطأ، فانطفأت اللمبات كلها، وبقي التلفزيون لأن للمقابس قاطعًا آخر. تذكّر: القاطع الذي ينزل من نفسه ينبّهك إلى عطل. إن رفعته فنزل مرة أخرى، فلا ترفعه، وابحث عن العطل.' };
/** ما كان سيحدث لو تُرك العطل. */
const LEFT = { lamp: 'لمبة محترقة لا تؤذي أحدًا، لكن البيت يبقى مظلمًا فيتعثر أهله ليلًا.', wire: 'السلك المرتخي يلمس ويبتعد، فيسخن وقد يحترق المفتاح من الداخل.', breaker: 'تبقى لمبات البيت كلها مطفأة. ولو كان القاطع نزل من نفسه، فوراءه عطل يحتاج إلى فحص.' };

export function story(G) {
  const mess = litter(G), unscrew = screwer(G);
  const m = new Mission(any([Object.keys(CAUSES).filter(k => k !== G.set.cause).map(k => [k])].flat())[0]), V = talker(G, { house: 'layla', who: 'أم ليلى', calling: () => at === 'call', THINK }), { box, said, line, think, scene, pick } = V; let at = 'ring', clock = 0, ringT = 0, rings = 0, hold = 0, bag = null, plate = 0, tv = true, held = false, met = false, told = false, knocking = false, worry = 0, rest = 70;

  async function answer() { sfx('lid'); at = 'call'; G.set.calls = [{ who: 'أم ليلى', at: Date.now() }, ...G.set.calls || []].slice(0, 8); G.keep(); if (!await scene(LINES.ring)) return; at = 'bag'; G.show(); }
  async function chat() {
    const her = G.world('layla').mover; const spot = G.world('layla').P.HOST; if (her.moving || (!met && at === 'in' && Math.hypot(her.x - spot.x, her.z - spot.z) > 1)) { G.tell('الحق بأم ليلى إلى الصالون.'); return; } G.aim(her.at()); her.turn(Math.atan2(G.me.x - her.x, G.me.z - her.z)); worry = 0; rest = 90;
    if (!met) { if (!await scene(LINES.hello)) return; met = true; }
    if (m.stage === 'done') { if (!m.lit()) m.flip('salon'); if (!m.lit()) { m.flip('salon'); m.test(); G.tell('اللمبة مطفأة الآن. أعد الكهرباء من اللوحة أولًا.', 4); return; } finish(); return; }
    for (;;) { const L = [!m.asked.includes('how') && ['اسألها: كيف انطفأت؟', 'how'], !m.asked.includes('touched') && ['اسألها: هل حاولت إصلاحها؟', 'touched'], [m.asked.length ? 'ابدأ الفحص' : 'انظر بنفسك أولًا', '']].filter(Boolean); if (L.length === 1) { if (told) G.tell('أم ليلى تنتظر. أكمل عملك.'); told = true; break; } const q = await pick(L); if (V.dead || !q) break; const c = m.ask(q); if (!await scene(q === 'how' ? [LINES.ask, ['أم ليلى', LINES.how[c], c]] : LINES.touched)) return; }
    G.show(); G.tools(); if (m.asked.includes('how')) think('saad_09');
  }
  /** إن طال العمل تأتي إليك وتسأل، ويظهر زر لتطمئنها. */
  function ask() {
    worry = 22; rest = 110; const w = G.world('layla'), her = w.mover, dx = her.x - G.me.x, dz = her.z - G.me.z, d = Math.hypot(dx, dz) || 1, [x, z] = d > 1.9 ? w.K.push(G.me.x + dx / d * 1.5, G.me.z + dz / d * 1.5, w.K.walls({}), 0.32) : [her.x, her.z];
    const say = () => { if (V.dead || at !== 'in' || worry <= 0) return; her.turn(Math.atan2(G.me.x - her.x, G.me.z - her.z)); V.idea = line(any(LINES.worry), true); G.tools(); }; worry = 40; if (d > 1.9) her.go(x, z, Math.atan2(-dx, -dz), say); else say();
  }
  async function calm() { if (worry <= 0) return; worry = 0; G.tools(); const k = m.stage === 'done' || m.stage === 'restore' ? 'near' : m.stage === 'work' && m.locked && m.iso === 3 ? 'safe' : 'look'; V.idea = (async () => { await line(LINES.calm[k], true); if (!V.dead) await line(any(LINES.relief), true); })(); await V.idea; if (!V.dead) back(); }
  const back = () => { const w = G.world('layla'), h = w.P.HOST; if (at === 'in' && Math.hypot(w.mover.x - h.x, w.mover.z - h.z) > 0.3) w.mover.go(h.x, h.z, h.yaw); };
  /** اختيار السبب بعد الفحص. */
  function choose() {
    G.leaveUp(); G.open('<h2>ما سبب العطل؟</h2><p>اختر ما دلّك عليه كلام أم ليلى وما قسته.</p>', [...Object.entries(CAUSES).map(([k, c]) => [c.name, () => { G.shut(); const ok = m.diagnose(k); G.show(); G.tools(); if (ok === null) return; if (k === 'breaker') { m.br.light ? think('saad_12', 'saad_oops', 'saad_next', 'saad_nothere') : think('saad_14', 'saad_yalla'); return; } if (!said.has('steps')) { said.add('steps'); G.open(`<h2>قبل أن تلمس أي سلك</h2><ul><li>افصل قاطع الإنارة.</li><li>ضع عليه القفل، حتى لا يرفعه أحد.</li><li>جرّب الفاحص على مقبس فيه كهرباء: يجب أن يضيء.</li><li>افحص مكان العمل: يجب ألا يضيء.</li><li>أعد تجربته على المقبس، لتتأكد أنه لم يتعطل.</li></ul>`, [['فهمت', () => { G.shut(); think('saad_05'); }]]); } }]), ['أفحص أكثر', () => G.shut()]]);
  }
  /** الفاحص على نقطة، مع شرح ما يعنيه الضوء. */
  function probe(spot, name) {
    G.hand(0); const was = m.iso, on = m.probe(spot), kit = G.world('layla').kit; kit.touch(spot, on); hold = 2.6; sfx(on ? 'beep' : 'dull'); const t = m.iso !== was ? { 1: 'أضاء: الفاحص سليم.', 2: `${name}: لا كهرباء هنا، لا في الطور ولا المحايد.`, 3: 'أضاء من جديد: الفاحص ما زال سليمًا، والعمل آمن.' }[m.iso] : `${name}: ${on ? 'فيه كهرباء.' : 'لا كهرباء فيه.'}`; G.tell(t, 3.4); if (m.iso === 2 && was < 2) think('saad_dead'); else if (m.iso === 3 && was < 3) think('saad_safe', 'saad_07'); else if (on && spot !== 'socket') { if (m.stage === 'work') { said.delete('saad_live'); think('saad_live'); } else think('saad_here', 'saad_lit'); }
  }
  async function repair(job) {
    const r = m.work(job), kit = G.world('layla').kit; if (r === 'guess') return;
    if (r === 'shock') { sfx('zap'); G.hit(); G.leaveUp(); if (!said.has('ouch')) { said.add('ouch'); V.idea = V.idea.then(async () => { for (const l of LINES.shock) { if (V.dead) return; await line(l, true); } }); } else { said.delete('saad_08'); think('saad_08'); } G.tell('لمستَ سلكًا فيه كهرباء. خسرتَ نجمة السلامة. افصل القاطع وتأكد بالفاحص قبل اللمس.', 6); return; }
    kit.touch(null); G.hand(job === 'lamp' ? 3 : 1); G.work(kit.spots[job === 'lamp' ? 'holder' : 'swOut'], job === 'lamp' ? 1.2 : 0.8); G.busy = true; sfx('screw'); if (job === 'lamp') { const y = kit.bulb.position.y; G.tween('bulb', 1, 0.5, k => { kit.bulb.position.y = y - k * 0.22; }); await wait(700); if (V.dead) return; sfx('screw'); G.tween('bulb', 0, 0.5, k => { kit.bulb.position.y = y - k * 0.22; }); await wait(600); } else await wait(800); if (V.dead) return; G.busy = false;
    G.tell(r === 'fixed' ? (job === 'lamp' ? 'ركّبت لمبة جديدة. أزل القفل وارفع القاطع لتجربها.' : 'ثبّتَّ السلك في مكانه. أعد الغطاء، ثم أزل القفل وارفع القاطع.') : job === 'lamp' ? 'ركّبت لمبة جديدة. ارفع القاطع وجرّب.' : 'السلك كان مشدودًا أصلًا. ارفع القاطع وجرّب.', 5); if (r === 'fixed') V.idea.then(() => { if (job === 'wire') think('saad_13', 'saad_firm'); else think('saad_13'); }); G.show(); G.tools();
  }
  const canLook = () => m.asked.includes('how') || (G.tell('اسأل أم ليلى أولًا: كيف انطفأت؟'), false);
  function cover(off) { const { kit } = G.world('layla'); if ((plate > 0) === off) return; plate = +off; G.hand(1); G.work([0.026, 1.2, 4.0], 0.45); sfx('screw'); kit.plate.visible = true; G.tween('plate', off ? 1 : 0, 0.45, k => { kit.plate.position.set(0.05 * Math.sin(k * Math.PI) + 0.004 * k, -0.17 * k, 0.06 * k); kit.plate.rotation.x = 0.12 * k; }); }
  function press() { m.flip('salon'); sfx('rocker', [0, 1.2, 4]); if (m.stage === 'done') m.test(); else if (m.stage === 'restore' && !m.locked && !m.fed()) G.tell(m.next()[0]); else if (m.stage === 'restore' && !m.sw.salon) G.tell('المفتاح على وضع الإطفاء. اضغطه مرة أخرى.'); else if (m.stage === 'restore' && m.fed()) { if (m.test()) { sfx('done'); think('saad_works'); G.tell('اللمبة تعمل، والمفتاح يطفئها ويشعلها.', 4); } else { think('saad_12', 'saad_oops', 'saad_next', 'saad_nothere'); G.tell('ما زالت مطفأة. هذا ليس السبب.', 4); said.delete('saad_12'); } } G.show(); G.tools(); }
  function openSwitch() {
    if (!canLook()) return; held = false; const x = 0.02 + G.half(0.26), fixing = () => plate && m.stage === 'work' && m.guess.at(-1) === 'wire';
    const put = () => {
      const screws = unscrew('plate' + plate, pair([0.03, 1.2, 4.0], [1, 0]), put, () => { if (plate) cover(false); else { cover(true); think('saad_11'); G.tell('انتزعتَ الغطاء.'); } put(); G.tools(); });
      const place = () => { if (G.busy) return; if (m.proved('wire')) think('saad_start'); held = false; repair('wire').then(() => { if (!V.dead && G.focus) put(); }); };
      G.setSpots([...screws, ...plate ? [{ id: 'swIn', name: 'السلك القادم من القاطع', at: [0.02, 1.2185, 4.012], point: 1, hot: () => need('swIn'), go: () => probe('swIn', 'السلك القادم من القاطع') }, held ? { id: 'term', name: 'برغي السلك: ضعه هنا', at: [0.02, 1.1815, 3.988], point: 1, hot: () => true, go: place } : { id: 'swOut', name: 'السلك الذاهب إلى اللمبة', at: [0.02, 1.1815, 3.988], point: 1, hot: () => need('swOut'), go: () => probe('swOut', 'السلك الذاهب إلى اللمبة') }, ...fixing() && !held ? [{ id: 'loose', name: 'طرف السلك', at: [0.03, 1.148, 3.962], point: 1, hot: () => m.proved('wire'), go: () => { held = true; G.hand(1); sfx('screw'); G.tell('أمسكتَ طرف السلك. ضعه في برغيه.', 5); put(); } }] : []] : [{ id: 'press', name: 'مفتاح الصالون', at: [0.03, 1.2, 4.0], point: 1, on: () => m.sw.salon, hot: () => m.stage === 'restore' && m.br.light, go: press }]]);
    };
    G.closeUp({ x: Math.min(0.5, x), y: 1.2, z: 4.0, yaw: Math.PI / 2, pitch: 0, zone: 1 }, { end: () => { held = false; G.world('layla').kit.touch(null); }, acts: diag }); put();
  }
  const need = k => m.stage === 'work' && m.locked && m.iso > 0 && m.iso < 3 && !m.dead.has(k), diag = () => m.stage === 'look' && m.checks.size && m.asked.includes('how') ? [['اختر السبب', choose, true]] : [];
  /** يرفع غطاء اللمبة على سلكها ليظهر الحامل. موضعه الأصلي محفوظ معه. */
  const shade = up => { const d = G.world('layla').W.dyn.shade; if (!d) return; const y = d.position.y, y1 = (d.userData.y ??= y) + (up ? 0.17 : 0); G.tween('shade', 1, 0.45, k => { d.position.y = y + (y1 - y) * k; }); };
  function openLamp() { if (!canLook()) return; shade(true); const [x, y, z] = G.world('layla').kit.spots.holder; G.closeUp({ x: x - 0.02, y: y - 0.03, z: z + Math.max(0.24, Math.min(0.42, G.half(0.24))), yaw: 0, pitch: -0.03, zone: 1 }, { end: () => { shade(false); G.world('layla').kit.touch(null); }, acts: diag }); G.setSpots([{ id: 'holder', name: 'سلك الكهرباء في حامل اللمبة', at: [x, y, z], point: 1, hot: () => need('holder'), go: () => probe('holder', 'حامل اللمبة') }, ...m.stage === 'work' && m.guess.at(-1) === 'lamp' ? [{ id: 'bulb', name: 'اللمبة: لفّها لتبدلها', at: [x - 0.0245, y - 0.085, z], point: 1, hot: () => m.proved('lamp'), go: () => { if (G.busy || m.stage !== 'work') return; if (m.proved('lamp')) think('saad_10', 'saad_start'); repair('lamp'); } }] : []]); }
  function openSocket() { if (!canLook()) return; think('saad_06'); G.closeUp({ x: 0.02 + Math.min(0.45, G.half(0.24)), y: 0.32, z: 4.0, yaw: Math.PI / 2, pitch: -0.04, zone: 1 }, { end: () => { G.world('layla').kit.touch(null); }, acts: diag }); G.setSpots([{ id: 'socket', name: 'فتحة الكهرباء في المقبس', at: G.world('layla').kit.spots.socket, point: 1, hot: () => m.stage === 'work' && m.locked && (m.iso === 0 || m.iso === 2), go: () => probe('socket', 'المقبس') }]); }
  function openBoard() { if (!canLook()) return; G.boardView({ br: () => m.br, set(id, v) { if (m.locked && id === 'light' && v) { sfx('locked'); G.tell('القفل يمنع رفع القاطع. أزله أولًا.'); return false; } m.breaker(id, v); if (id === 'main' && !v && m.br.light && m.stage === 'work') G.tell('فصل الرئيسي يطفئ البيت كله، فلا يبقى مقبس تجرّب عليه الفاحص. ارفعه، وافصل قاطع الإنارة وحده ثم أقفله.', 7); G.show(); G.tools(); return true; }, acts: () => [m.locked ? ['أزل القفل', () => { m.lock(false); sfx('lid'); }, m.stage === 'restore'] : !m.br.light && m.stage === 'work' && m.guess.at(-1) !== 'breaker' && ['ضع القفل', () => { m.lock(true); G.hand(2); sfx('lid'); G.tell('وضعت القفل. لن يرفع أحد القاطع وأنت تعمل.'); }, true], ...diag()].filter(Boolean), opened: () => { m.look(); if (m.stage === 'work' && m.br.light) think('saad_05'); } }); }

  async function finish() {
    if (!await scene(LINES.end)) return; if (!m.lit()) m.flip('salon'); m.test(); const r = m.finish({ clean: mess.dropped && !mess.left(), onTime: clock < 300 }); if (!r) return; at = 'back'; worry = 0; G.show(); G.tools(); G.set.cause = m.cause; sfx('done'); setTimeout(() => sfx('coin'), 500);
    reward(G, { id: 'layla', title: 'أصلحتَ لمبة أم ليلى', r, why: WHY[m.cause], left: LEFT[m.cause], safe: m.shocks ? 'لمستَ سلكًا فيه كهرباء' : 'لمستَ السلك قبل إكمال خطوات الأمان', craft: 'لم تعرف السبب من أول مرة', log: 'إصلاح لمبة أم ليلى', home: () => { G.shut(); G.show(); const Q = G.world('layla').P.GREET; G.world('layla').mover.go(Q.x, Q.z, Q.yaw); }, again: () => { G.shut(); G.again(); } });
  }
  return {
    m, house: 'layla', who: 'أم ليلى', get at() { return at; }, get talking() { return !box.hidden; },
    async start() { G.warmWorld('street').then(() => V.dead || G.warmWorld('layla')); bag = (await import('./kit.js')).toolbag(-2.58, 4.0); if (V.dead) return; G.homeScene.add(bag); G.homeThings.bag = { z: 0, f: [1, 0], big: 0.35, at: () => [-2.58, 0.22, 4.0], text: () => 'خذ حقيبة العدة', go() { if (at !== 'bag') { G.tell('ردّ على الجوال أولًا.'); return; } sfx('lid'); bag.visible = false; delete G.homeThings.bag; at = 'go'; G.tell('في الحقيبة: فاحص كهرباء، ومفكات، وقفل للقاطع، ولمبة جديدة.', 5); G.show(); } }; warm(clipsOf([...LINES.ring])); },
    stop() { V.stop(); mess.remove(); if (bag) G.homeScene.remove(bag); delete G.homeThings.bag; const w = G.world('layla'); if (w) { w.kit.plate.position.set(0, 0, 0); w.kit.plate.rotation.x = 0; w.kit.bulb.position.y = 0; w.kit.touch(null); w.mover.put(w.P.HOST.x, w.P.HOST.z, w.P.HOST.yaw); } },
    skip: V.skip,
    get packed() { return !['ring', 'call', 'bag', 'end'].includes(at); }, ringing: () => at === 'ring', answer: () => answer(), lampsLeft: () => m.used ? 0 : 1,
    title: 'لمبة أم ليلى',
    /** خطوات المهمة في لوحتها: ‏[النص، تمت؟]. خطوات العزل لا تظهر إلا بعد أن يختار اللاعب سببًا يحتاجها. */
    steps() {
      const past = k => ['ring', 'call', 'bag', 'go', 'in', 'back', 'end'].indexOf(at) > ['ring', 'call', 'bag', 'go', 'in', 'back', 'end'].indexOf(k), g = m.guess.at(-1), chose = !!g && !(m.stage === 'look' && m.failed), after = ['restore', 'done'].includes(m.stage), off = past('in');
      return [['رد على الجوال', past('call')], ['خذ حقيبة العدة', past('bag')], ['اذهب إلى أم ليلى', past('go')], ['اعرف منها ما حدث', off || m.asked.includes('how')], ['افحص وحدد السبب', off || chose], chose && g !== 'breaker' && ['افصل القاطع وتأكد من انعدام الكهرباء', off || after || m.proved(g)], ['أصلح العطل', off || (chose && after)], ['جرّب اللمبة', off || m.stage === 'done'], ['التقط القطع المتناثرة', off || (mess.dropped && !mess.left())], ['سلّم العمل', off], ['ارجع إلى بيتك', at === 'end']].filter(Boolean);
    },
    /** ‏[نص الهدف، الشيء، المكان]. */
    quest() { if (at === 'ring') return ['جوالك يرن. اضغط «رد على الجوال».']; if (at === 'call') return null; if (at === 'bag') return ['خذ حقيبة العدة.', 'bag', 'home']; if (at === 'go') return ['اذهب إلى بيت أم ليلى.', 'layla', 'street'].map((v, i) => i && G.here === 'home' ? ['', 'exit', 'home'][i] : v); if (at === 'back') return ['ارجع إلى بيتك.', 'home', 'street'].map((v, i) => i && G.here === 'layla' ? ['', 'exit', 'layla'][i] : v); if (at === 'end') return ['انتهى يومك. نم حتى الصباح، أو تجوّل كما تحب.']; if (!met) return ['سلّم على أم ليلى.', 'host', 'layla']; if (plate && (m.stage === 'restore' || (m.stage === 'work' && m.guess.at(-1) === 'breaker'))) return ['أعد غطاء المفتاح.', 'swSalon', 'layla']; const n = m.next(); return m.stage === 'done' && mess.left() ? ['التقط القطع المتناثرة على الأرض، ثم أخبر أم ليلى.', mess.first(), 'layla'] : [n[0], n[1], 'layla']; },
    acts() { if (at === 'ring') return [['رد على الجوال', answer, true], ['ارفض المكالمة', G.decline]]; if (at === 'end' && !(G.focus && !G.focus.out)) return [['نم حتى الصباح', G.sleep]]; if (at !== 'in' || (G.focus && !G.focus.out)) return []; if (worry > 0) return [['طمّن أم ليلى', calm, true], ...diag()]; return diag(); },
    hot: id => { const n = m.next(); const need = m.stage === 'work' && m.br.light && m.guess.at(-1) !== 'breaker' ? 'light' : { 'الرئيسي': 'main', 'التسرب': 'rcd', 'المقابس': 'socket', 'الإنارة': 'light' }[(n[0].match(/الرئيسي|التسرب|المقابس|الإنارة/) || [])[0]]; return n[1] === 'board' && !m.locked && id === need; },
    leave() { if (at === 'in' && G.here === 'layla') { G.tell('لم تنتهِ المهمة بعد.'); return false; } if (at === 'ring' || at === 'call') { G.tell('جوالك يرن. ردّ عليه أولًا.'); return false; } if (at === 'bag') { G.tell('خذ حقيبة العدة أولًا.'); return false; } return true; },
    /** طرق باب أم ليلى: تفتح لك، وتدخل بنفسك. */
    knock() { if (at === 'back' || at === 'end') { G.tell('انتهى عملك هنا.'); return; } if (at === 'in') { G.openGate('layla'); return; } if (knocking) return; knocking = true; sfx('bell'); warm(clipsOf([LINES.door, [LINES.follow]])); (async () => {
      await Promise.all([wait(900), G.warmWorld('layla')]); if (V.dead) return; const w = G.world('layla'); if (!w) { knocking = false; await G.openGate('layla'); return; }
      /* تسمع خطواتها تقترب، ثم تفتح لك */
      w.mover.put(w.P.GREET.x, w.P.GREET.z, w.P.GREET.yaw); for (let i = 0; i < 4; i++) { sfx('tile', [122, 0.4, -13.2 - (3 - i) * 1.1]); await wait(420); if (V.dead) return; } await G.openGate('layla'); knocking = false; if (V.dead) return; await wait(700); for (const l of LINES.door) { if (V.dead || G.here !== 'street') break; await line(any(l), true); } })(); },
    /** بعد عبور العتبة. here: المكان الذي صرت فيه. */
    crossed(here) {
      if (here === 'layla' && at === 'go') { at = 'in'; warm(Object.keys(THINK).concat(CAUSES[m.cause].say, clipsOf([LINES.hello, LINES.worry, LINES.relief, LINES.shock, Object.values(LINES.calm), [LINES.bye], LINES.ask, ...LINES.touched, ...LINES.end]))); G.levers(m.br, true); const w = G.world('layla'), h = w.P.HOST; if (knocking || Math.hypot(w.mover.x - h.x, w.mover.z - h.z) > 1) setTimeout(() => { if (V.dead) return; V.idea = line(LINES.follow, true); w.mover.go(h.x, h.z, h.yaw); }, 500); }
      if (here === 'home' && at === 'back') { at = 'end'; setTimeout(() => { if (!V.dead) G.open(`<h2>انتهى يومك</h2><p>رصيدك ${G.coins(+G.set.coins || 0)}. </p>`, [['نم حتى الصباح', G.sleep], ['تجوّل في البيت', () => G.shut()]]); }, 2200); } G.show();
    },
    /** ما يُلمس في بيت أم ليلى. */
    inside: Q => ({
      ...mess.things(Q.zoneAt),
      host: { f: [-1, 0], big: 0.6, at: () => G.world('layla')?.mover.at() || Q.POINTS.host, text: () => m.stage === 'done' ? 'أخبر أم ليلى' : met ? 'تحدّث مع أم ليلى' : 'سلّم على أم ليلى', go: () => { if (!m.done) chat(); } },
      swSalon: { f: [1, 0], at: () => Q.POINTS.swSalon, text: () => 'مفتاح الصالون', go: openSwitch }, socket: { f: [1, 0], at: () => Q.POINTS.socket, text: () => 'المقبس', go: openSocket },
      lamp: { f: [0, 1], big: 0.3, at: () => Q.POINTS.lamp, text: () => 'اصعد وافحص اللمبة', go: openLamp }, board: { f: [1, 0], at: () => Q.POINTS.board, text: () => 'افتح لوحة الكهرباء', go: openBoard },
      swHall: { f: [0, -1], at: () => Q.POINTS.swHall, text: () => `${m.sw.hall ? 'أطفئ' : 'أشعل'} لمبة المدخل`, go() { m.flip('hall'); sfx('rocker', Q.POINTS.swHall); const g = G.world('layla').W.dyn.swHall; if (g) g.rotation.x = m.sw.hall ? -0.12 : 0.12; if (m.sw.hall && !m.lit('hall')) G.tell('لا تعمل أيضًا.'); } },
      tv: { f: [1, 0], big: 0.5, at: () => Q.POINTS.tv, text: () => tv && m.lit('tv') ? 'أطفئ التلفزيون' : 'شغّل التلفزيون', go() { tv = !(tv && m.lit('tv')); sfx('lid', Q.POINTS.tv); if (tv && !m.lit('tv')) G.tell('لا كهرباء في المقابس.'); } },
      exit: { f: [0, -1], big: 0.4, gate: 'layla', at: () => Q.POINTS.exit, text: () => 'افتح الباب', go() { if (at === 'in') { G.tell('لم تنتهِ المهمة بعد.'); return; } if (at === 'back' && !said.has('bye')) { said.add('bye'); V.idea = line(LINES.bye, true); } G.openGate('layla'); } },
    }),
    lamps: () => ({ hall: +m.lit('hall'), room: +m.lit('salon'), tv: +(tv && m.lit('tv')) }),
    tick(dt) {
      if (at === 'ring' && (ringT -= dt) < 0) { /* لم يرد أحد: يتوقف الرنين وتصير مكالمة فائتة */ if (++rings > 11) { G.decline(true); return; } ringT = 2.6; sfx('ring'); } if (at === 'go') { clock += dt; } V.murmur(dt, G.here === 'street' ? at === 'back' ? 'back' : at === 'go' ? 'walk' : '' : G.here === 'home' && at === 'end' ? 'home' : '');
      const w = G.world('layla'); if (!w || (G.here !== 'layla' && G.gate !== 'layla')) return; const { host, kit, mover } = w, me = G.here === 'layla' ? [G.me.x, 0, G.me.z] : across(GATES.layla, [G.me.x, 0, G.me.z], -1), near = Math.hypot(me[0] - mover.x, me[2] - mover.z) < 3.4;
      mover.tick(dt, G.here === 'layla' ? [me[0], me[2]] : null);
      if (at === 'in' && met && !m.done && G.here === 'layla' && !G.busy && !G.hop) { if (worry > 0) { if ((worry -= dt) <= 0) { G.tools(); back(); } } else if (box.hidden && !mover.moving && (rest -= dt) <= 0) ask(); } if (at === 'in' && m.stage === 'done' && !mess.dropped && G.here === 'layla' && !G.focus) { mess.drop(G.world('layla')); G.tell('تناثرت قطع أسلاك من عملك. التقطها قبل أن تسلّم.', 5); G.show(); G.tools(); } host.tick(dt, V.level, near && (!G.focus || worry > 0) ? [me[0], 1.6, me[2]] : null); if (hold > 0 && (hold -= dt) <= 0) kit.touch(null);
    },
  };
}
