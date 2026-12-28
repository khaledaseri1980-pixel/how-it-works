// سير مهمة أم ليلى: مكالمة، ثم حقيبة، ثم مشي، ثم حوار وتحقيق وإصلاح وتسليم. المنطق الكهربائي كله في layla.js، والشاشة والحركة في pages/day.js.
import { GATES, across } from './gate.js';
import { sfx, speak, warm } from './audio.js';
import { CAUSES, Mission } from './layla.js';
import { esc } from '../ui.js';
/** ما يقال: ‏[المتكلم، النص، المقطع المسجل]. السطر بلا مقطع يُعرض نصًا، والقائمة داخل القائمة صيغ للمعنى نفسه يُختار منها واحدة كل مرة. */
const LINES = {
  ring: [[['سعد', 'ألو، السلام عليكم. معك سعد الكهربائي.', 'saad_call_a'], ['سعد', 'يا هلا، معك سعد. تفضّل.', 'saad_call_b'], ['سعد', 'هلا والله. سعد معك، كيف أقدر أخدمك؟', 'saad_call_c']], ['أم ليلى', 'ألو، مرحبا. إنت سعد الكهربجي؟', 'layla_call_1'], ['أم ليلى', 'لمبة الصالون ما عم تضوي. فيك تجي لعندي؟', 'layla_call_2'], ['سعد', 'ولا يهمك، بسيطة إن شاء الله.', 'saad_calm_f'], ['أم ليلى', 'يسلمو. بيتي قريب، ع الطريق الرئيسي.', 'layla_call_3']],
  /* عند الباب، ثم تقودك إلى الصالون */
  door: [[['سعد', 'صباح الخير. أنا سعد الكهربائي.', 'saad_01'], ['سعد', 'صباح الخير. جيت أشوف مشكلة الكهربا.', 'saad_hello_b'], ['سعد', 'صباح الخير. أنا سعد، كلمتيني قبل شوي.', 'saad_hello_f']], ['أم ليلى', 'أهلًا وسهلًا يا سعد! تفضّل، فوت.', 'layla_door']],
  follow: ['أم ليلى', 'اللمبة بالصالون. تعال معي.', 'layla_follow'],
  hello: [['سعد', 'وش المشكلة بالضبط؟', 'saad_what'], ['أم ليلى', 'هي اللمبة. ما عم تضوي من مبارح.', 'layla_01']],
  /* إن طال العمل: تسأل، فتطمئنها */
  worry: [['أم ليلى', 'كيف الشغل معك؟ في شي بيخوّف؟', 'layla_worry_1'], ['أم ليلى', 'طوّلت شوي يا سعد. كل شي منيح؟', 'layla_worry_2'], ['أم ليلى', 'دير بالك على حالك من الكهربا.', 'layla_worry_3']],
  calm: { look: ['سعد', 'لا تشيلين هم. لسى أفحص، وبلقى السبب.', 'saad_calm_look'], safe: ['سعد', 'اطمّني، فصلت الكهربا والشغل آمن.', 'saad_calm_safe'], near: ['سعد', 'أبشري، ما بقى إلا شوي.', 'saad_calm_near'] },
  relief: [['أم ليلى', 'الله يعطيك العافية. خود وقتك.', 'layla_relief_1'], ['أم ليلى', 'الحمد لله، طمّنتني.', 'layla_relief_2']],
  shock: [['أم ليلى', 'يا ويلي! إنت منيح؟', 'layla_shock'], ['سعد', 'أنا بخير. بنتبه أكثر من الحين.', 'saad_fine']],
  bye: ['أم ليلى', 'الله معك يا سعد. يسلمو كتير.', 'layla_bye'],
  ask: [['سعد', 'طيب، كيف طفت؟', 'saad_02'], ['سعد', 'صار شي قبل ما تطفي؟', 'saad_before_f']],
  how: { layla_02a: 'سمعت طقّة خفيفة، وبعدا طفت.', layla_02b: 'كانت ترفرف كل ما إكبس المفتاح، وبعدين وقّفت.', layla_02c: 'طفت لمبات البيت كلا سوا! بس التلفزيون شغّال.' },
  touched: [['سعد', 'حاولتي تصلّحينها؟', 'saad_03'], ['أم ليلى', 'لأ، ما قرّبت على شي. بخاف من الكهربا.', 'layla_03'], [['سعد', 'لا تخافين. أنا بشوفها لك.', 'saad_04'], ['سعد', 'ولا يهمك، بسيطة إن شاء الله.', 'saad_calm_f']]],
  end: [['سعد', 'شفتي؟ رجعت مثل أول.', 'saad_back_f'], ['أم ليلى', 'ضوّت! يسلمو إيديك، ريّحتني.', 'layla_04'], [['سعد', 'العفو، هذا واجبنا. مع السلامة.', 'saad_15'], ['سعد', 'الله يسعدك. مع السلامة.', 'saad_bye_f2'], ['سعد', 'في أمان الله. وأي شي، دقّي علي.', 'saad_bye_f3']]],
};
const THINK = { saad_live: 'لا لا، لسى حي.', saad_lit: 'الفاحص ضوّى. انتبه يا سعد.', saad_here: 'هنا فيه كهربا.', saad_safe: 'آمن الحين.', saad_start: 'الفاحص ما ضوّى. نقدر نبدا.', saad_dead: 'تمام، ما فيه كهربا.', saad_oops: 'غلطتي. خلني أرجع أفحص.', saad_next: 'طيب، هذا سليم. نشوف غيره.', saad_nothere: 'لا، مو من هنا.', saad_works: 'اشتغلت، الحمد لله!', saad_yalla: 'يلا، بسم الله.', saad_firm: 'ثبّتناه زين. خلنا نجرّب.', saad_walk: 'الجو اليوم حلو للمشي.', saad_05: 'أول شي السلامة. بنزّل قاطع الإنارة.', saad_06: 'بجرّب الفاحص على مقبس شغّال، عشان أتأكد إنه سليم.', saad_07: 'ما فيه كهربا. الحين أقدر أشتغل.', saad_08: 'أوه! السلك فيه كهربا. نسيت أنزّل القاطع.', saad_09: 'خلني أفكر. الكهربا توصل للمفتاح ولا لا؟', saad_10: 'بجرّب لمبة سليمة.', saad_11: 'بشوف ورا المفتاح. يمكن السلك راخي.', saad_12: 'لا، مو هذا السبب. براجع اللي قسته.', saad_13: 'لقيته! هذا هو العطل.', saad_14: 'برفع القاطع، ونجرّب.' };
const WHY = { lamp: 'انقطع فتيل اللمبة، فلم تعد الكهرباء تكمل طريقها. لذلك كانت الكهرباء تصل إلى حاملها واللمبة مطفأة.', wire: 'انفلت السلك الذاهب إلى اللمبة من المفتاح. لذلك كانت الكهرباء تدخل المفتاح ولا تصل إلى حامل اللمبة.', breaker: 'أنزل أحدٌ في البيت قاطع الإنارة بالخطأ، فانطفأت اللمبات كلها، وبقي التلفزيون لأن للمقابس قاطعًا آخر. تذكّر: القاطع الذي ينزل من نفسه ينبّهك إلى عطل. إن رفعته فنزل مرة أخرى، فلا ترفعه، وابحث عن العطل.' };
const any = l => Array.isArray(l[0]) ? l[Math.floor(Math.random() * l.length)] : l, clipsOf = l => l.flat(9).filter(x => /^(saad|layla)_/.test(x));
const wait = ms => new Promise(f => setTimeout(f, ms));

export function story(G) {
  const m = new Mission(any([Object.keys(CAUSES).filter(k => k !== G.set.cause).map(k => [k])].flat())[0]), box = G.el.querySelector('.dytalk'); let at = 'ring', dead = false, turn = 0, talk = null, voice = null, clock = 0, ringT = 0, hold = 0, bag = null, plate = 0, tv = true, clean = false, met = false, told = false, knocking = false, worry = 0, rest = 70; const said = new Set();
  /** يعرض سطرًا وينتظر نهايته أو ضغطة. bg: يسمعه اللاعب وهو يعمل. */
  async function line([who, text, clip], bg) {
    const me = ++turn; voice?.stop(); voice = null; box.innerHTML = `<b>${esc(who)}</b><p>${esc(text)}</p>${bg ? '' : '<small>المس للمتابعة</small>'}`; box.classList.toggle('bg', !!bg); G.el.classList.toggle('dysub', !!bg); box.hidden = false; let next; const pressed = new Promise(f => { next = f; }); if (!bg) talk = next;
    const w = G.world('layla'), spot = who === 'أم ليلى' && w && at !== 'call' ? G.here === 'layla' ? w.mover.at() : G.gate === 'layla' ? across(GATES.layla, w.mover.at(), 1) : null : null, v = clip ? await speak(clip, spot).catch(() => null) : null; if (dead || me !== turn) { v?.stop(); return; }
    voice = v && Object.assign(v, { who }); await Promise.race([v ? v.end.then(() => wait(350)) : wait((bg ? 1400 : 2200) + text.length * 65), pressed]); if (me !== turn) return; voice?.stop(); voice = null; talk = null; box.hidden = true;
  }
  /** فكرة بصوت سعد، مرة واحدة لكل معنى. البقية صيغ أخرى له. */
  let idea = Promise.resolve(); const think = (key, ...more) => { if (said.has(key) || dead) return; said.add(key); const clip = any([[key], ...more.map(k => [k])])[0]; idea = line(['سعد', THINK[clip], clip], true); };
  async function scene(list) { G.busy = true; for (const l of list) { await line(any(l)); if (dead) return false; } G.busy = false; return true; }
  function pick(list) { box.classList.remove('bg'); turn++; box.innerHTML = '<b>سعد</b><div></div>'; const d = box.lastElementChild; G.busy = true; return new Promise(f => { for (const [t, v] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', e => { e.stopPropagation(); box.hidden = true; G.busy = false; f(v); }); d.append(b); } box.hidden = false; d.firstElementChild.focus({ preventScroll: true }); }); }
  const onBox = () => { if (talk) talk(); }; box.addEventListener('click', onBox);

  async function answer() { sfx('lid'); at = 'call'; G.set.calls = [{ who: 'أم ليلى', at: Date.now() }, ...G.set.calls || []].slice(0, 8); G.keep(); if (!await scene(LINES.ring)) return; at = 'bag'; G.show(); }
  async function chat() {
    const her = G.world('layla').mover; const spot = G.world('layla').P.HOST; if (her.moving || (!met && at === 'in' && Math.hypot(her.x - spot.x, her.z - spot.z) > 1)) { G.tell('الحق بأم ليلى إلى الصالون.'); return; } G.aim(her.at()); her.turn(Math.atan2(G.me.x - her.x, G.me.z - her.z)); worry = 0; rest = 90;
    if (!met) { if (!await scene(LINES.hello)) return; met = true; }
    if (m.stage === 'done') { if (!m.lit()) m.flip('salon'); if (!m.lit()) { m.flip('salon'); m.test(); G.tell('اللمبة مطفأة الآن. أعد الكهرباء من اللوحة أولًا.', 4); return; } finish(); return; }
    for (;;) { const L = [!m.asked.includes('how') && ['اسألها: كيف انطفأت؟', 'how'], !m.asked.includes('touched') && ['اسألها: هل حاولت إصلاحها؟', 'touched'], [m.asked.length ? 'ابدأ الفحص' : 'انظر بنفسك أولًا', '']].filter(Boolean); if (L.length === 1) { if (told) G.tell('أم ليلى تنتظر. أكمل عملك.'); told = true; break; } const q = await pick(L); if (dead || !q) break; const c = m.ask(q); if (!await scene(q === 'how' ? [LINES.ask, ['أم ليلى', LINES.how[c], c]] : LINES.touched)) return; }
    G.show(); G.tools(); if (m.asked.includes('how')) think('saad_09');
  }
  /** إن طال العمل تأتي إليك وتسأل، ويظهر زر لتطمئنها. */
  function ask() {
    worry = 22; rest = 110; const w = G.world('layla'), her = w.mover, dx = her.x - G.me.x, dz = her.z - G.me.z, d = Math.hypot(dx, dz) || 1, [x, z] = d > 1.9 ? w.K.push(G.me.x + dx / d * 1.5, G.me.z + dz / d * 1.5, w.K.walls({}), 0.32) : [her.x, her.z];
    const say = () => { if (dead || at !== 'in' || worry <= 0) return; her.turn(Math.atan2(G.me.x - her.x, G.me.z - her.z)); idea = line(any(LINES.worry), true); G.tools(); }; worry = 40; if (d > 1.9) her.go(x, z, Math.atan2(-dx, -dz), say); else say();
  }
  async function calm() { if (worry <= 0) return; worry = 0; G.tools(); const k = m.stage === 'done' || m.stage === 'restore' ? 'near' : m.stage === 'work' && m.locked && m.iso === 3 ? 'safe' : 'look'; idea = (async () => { await line(LINES.calm[k], true); if (!dead) await line(any(LINES.relief), true); })(); await idea; if (!dead) back(); }
  const back = () => { const w = G.world('layla'), h = w.P.HOST; if (at === 'in' && Math.hypot(w.mover.x - h.x, w.mover.z - h.z) > 0.3) w.mover.go(h.x, h.z, h.yaw); };
  /** اختيار السبب بعد الفحص. */
  function choose() {
    G.leaveUp(); G.open('<h2>ما سبب العطل؟</h2><p>اختر ما دلّك عليه كلام أم ليلى وما قسته.</p>', [...Object.entries(CAUSES).map(([k, c]) => [c.name, () => { G.shut(); const ok = m.diagnose(k); G.show(); G.tools(); if (ok === null) return; if (k === 'breaker') { m.br.light ? think('saad_12', 'saad_oops', 'saad_next', 'saad_nothere') : think('saad_14', 'saad_yalla'); return; } if (!said.has('steps')) { said.add('steps'); G.open(`<h2>قبل أن تلمس أي سلك</h2><ul><li>افصل قاطع الإنارة.</li><li>ضع عليه القفل، حتى لا يرفعه أحد.</li><li>جرّب الفاحص على مقبس فيه كهرباء: يجب أن يضيء.</li><li>افحص مكان العمل: يجب ألا يضيء.</li><li>أعد تجربته على المقبس، لتتأكد أنه لم يتعطل.</li></ul>`, [['فهمت', () => { G.shut(); think('saad_05'); }]]); } }]), ['أفحص أكثر', () => G.shut()]]);
  }
  /** الفاحص على نقطة، مع شرح ما يعنيه الضوء. */
  function probe(spot, name) {
    G.hand(0); const was = m.iso, on = m.probe(spot), kit = G.world('layla').kit; kit.touch(spot, on); hold = 2.6; sfx(on ? 'beep' : 'dull'); const t = m.iso !== was ? { 1: 'أضاء: الفاحص سليم.', 2: `${name}: لا كهرباء هنا.`, 3: 'أضاء من جديد: الفاحص ما زال سليمًا، والعمل آمن.' }[m.iso] : `${name}: ${on ? 'فيه كهرباء.' : 'لا كهرباء فيه.'}`; G.tell(t, 3.4); if (m.iso === 2 && was < 2) think('saad_dead'); else if (m.iso === 3 && was < 3) think('saad_safe', 'saad_07'); else if (on && spot !== 'socket') { if (m.stage === 'work') { said.delete('saad_live'); think('saad_live'); } else think('saad_here', 'saad_lit'); }
  }
  async function repair(job) {
    const r = m.work(job), kit = G.world('layla').kit; if (r === 'guess') return;
    if (r === 'shock') { sfx('zap'); G.hit(); G.leaveUp(); if (!said.has('ouch')) { said.add('ouch'); idea = idea.then(async () => { for (const l of LINES.shock) { if (dead) return; await line(l, true); } }); } else { said.delete('saad_08'); think('saad_08'); } G.tell('لمستَ سلكًا فيه كهرباء. خسرتَ نجمة السلامة. افصل القاطع وتأكد بالفاحص قبل اللمس.', 6); return; }
    kit.touch(null); G.hand(job === 'lamp' ? 3 : 1); G.busy = true; sfx('screw'); if (job === 'lamp') { const y = kit.bulb.position.y; G.tween('bulb', 1, 0.5, k => { kit.bulb.position.y = y - k * 0.22; }); await wait(700); if (dead) return; sfx('screw'); G.tween('bulb', 0, 0.5, k => { kit.bulb.position.y = y - k * 0.22; }); await wait(600); } else await wait(800); if (dead) return; G.busy = false;
    G.tell(r === 'fixed' ? (job === 'lamp' ? 'ركّبت لمبة جديدة. أزل القفل وارفع القاطع لتجربها.' : 'ثبّتَّ السلك في مكانه. أعد الغطاء، ثم أزل القفل وارفع القاطع.') : job === 'lamp' ? 'ركّبت لمبة جديدة. ارفع القاطع وجرّب.' : 'السلك كان مشدودًا أصلًا. ارفع القاطع وجرّب.', 5); if (r === 'fixed') idea.then(() => { if (job === 'wire') think('saad_13', 'saad_firm'); else think('saad_13'); }); G.show(); G.tools();
  }
  const canLook = () => m.asked.includes('how') || (G.tell('اسأل أم ليلى أولًا: كيف انطفأت؟'), false);
  function cover(off) { const { kit } = G.world('layla'); if ((plate > 0) === off) return; plate = +off; G.hand(1); sfx('screw'); kit.plate.visible = true; G.tween('plate', off ? 1 : 0, 0.45, k => { kit.plate.position.set(0.05 * Math.sin(k * Math.PI) + 0.004 * k, -0.17 * k, 0.06 * k); kit.plate.rotation.x = 0.12 * k; }); }
  function press() { m.flip('salon'); sfx('rocker', [0, 1.2, 4]); if (m.stage === 'done') m.test(); else if (m.stage === 'restore' && !m.locked && !m.fed()) G.tell(m.next()[0]); else if (m.stage === 'restore' && !m.sw.salon) G.tell('المفتاح على وضع الإطفاء. اضغطه مرة أخرى.'); else if (m.stage === 'restore' && m.fed()) { if (m.test()) { sfx('done'); think('saad_works'); G.tell('اللمبة تعمل، والمفتاح يطفئها ويشعلها.', 4); } else { think('saad_12', 'saad_oops', 'saad_next', 'saad_nothere'); G.tell('ما زالت مطفأة. هذا ليس السبب.', 4); said.delete('saad_12'); } } G.show(); G.tools(); }
  function openSwitch() {
    if (!canLook()) return; const x = 0.02 + G.half(0.26); const put = () => G.setSpots(plate ? [{ id: 'swIn', name: 'السلك القادم من القاطع', at: [0.02, 1.2185, 4.012], point: 1, hot: () => need('swIn'), go: () => probe('swIn', 'السلك القادم من القاطع') }, { id: 'swOut', name: 'السلك الذاهب إلى اللمبة', at: [0.02, 1.1815, 3.988], point: 1, hot: () => need('swOut'), go: () => probe('swOut', 'السلك الذاهب إلى اللمبة') }] : [{ id: 'press', name: 'مفتاح الصالون', at: [0.03, 1.2, 4.0], point: 1, on: () => m.sw.salon, hot: () => m.stage === 'restore' && m.br.light, go: press }]);
    G.closeUp({ x: Math.min(0.5, x), y: 1.2, z: 4.0, yaw: Math.PI / 2, pitch: 0, zone: 1 }, { end: () => { G.world('layla').kit.touch(null); }, acts: () => [plate ? ['أعد الغطاء', () => { cover(false); put(); }, m.stage === 'restore' || m.guess.at(-1) === 'breaker'] : ['انزع الغطاء', () => { cover(true); put(); think('saad_11'); }, m.stage === 'work' && m.guess.at(-1) === 'wire'], plate && m.stage === 'work' && m.guess.at(-1) === 'wire' && ['ثبّت السلك', () => { if (m.proved('wire')) think('saad_start'); repair('wire'); }, m.proved('wire')], ...diag()].filter(Boolean) }); put();
  }
  const need = k => m.stage === 'work' && m.locked && m.iso > 0 && m.iso < 3 && !m.dead.has(k), diag = () => m.stage === 'look' && m.checks.size && m.asked.includes('how') ? [['اختر السبب', choose, true]] : [];
  /** يرفع غطاء اللمبة على سلكها ليظهر الحامل. موضعه الأصلي محفوظ معه. */
  const shade = up => { const d = G.world('layla').W.dyn.shade; if (!d) return; const y = d.position.y, y1 = (d.userData.y ??= y) + (up ? 0.17 : 0); G.tween('shade', 1, 0.45, k => { d.position.y = y + (y1 - y) * k; }); };
  function openLamp() { if (!canLook()) return; shade(true); const [x, y, z] = G.world('layla').kit.spots.holder; G.closeUp({ x: x - 0.02, y: y - 0.03, z: z + Math.max(0.24, Math.min(0.42, G.half(0.24))), yaw: 0, pitch: -0.03, zone: 1 }, { end: () => { shade(false); G.world('layla').kit.touch(null); }, acts: () => [m.stage === 'work' && m.guess.at(-1) === 'lamp' && ['ركّب لمبة جديدة', () => { if (m.proved('lamp')) think('saad_10', 'saad_start'); repair('lamp'); }, m.proved('lamp')], ...diag()].filter(Boolean) }); G.setSpots([{ id: 'holder', name: 'سلك الكهرباء في حامل اللمبة', at: [x, y, z], point: 1, hot: () => need('holder'), go: () => probe('holder', 'حامل اللمبة') }]); }
  function openSocket() { if (!canLook()) return; think('saad_06'); G.closeUp({ x: 0.02 + Math.min(0.45, G.half(0.24)), y: 0.32, z: 4.0, yaw: Math.PI / 2, pitch: -0.04, zone: 1 }, { end: () => { G.world('layla').kit.touch(null); }, acts: diag }); G.setSpots([{ id: 'socket', name: 'فتحة الكهرباء في المقبس', at: G.world('layla').kit.spots.socket, point: 1, hot: () => m.stage === 'work' && m.locked && (m.iso === 0 || m.iso === 2), go: () => probe('socket', 'المقبس') }]); }
  function openBoard() { if (!canLook()) return; G.boardView({ br: () => m.br, set(id, v) { if (m.locked && id === 'light' && v) { sfx('locked'); G.tell('القفل يمنع رفع القاطع. أزله أولًا.'); return false; } m.breaker(id, v); G.show(); G.tools(); return true; }, acts: () => [m.locked ? ['أزل القفل', () => { m.lock(false); sfx('lid'); }, m.stage === 'restore'] : !m.br.light && m.stage === 'work' && m.guess.at(-1) !== 'breaker' && ['ضع القفل', () => { m.lock(true); G.hand(2); sfx('lid'); G.tell('وضعت القفل. لن يرفع أحد القاطع وأنت تعمل.'); }, true], ...diag()].filter(Boolean), opened: () => { m.look(); if (m.stage === 'work' && m.br.light) think('saad_05'); } }); }

  async function finish() {
    if (!await scene(LINES.end)) return; if (!m.lit()) m.flip('salon'); m.test(); const r = m.finish({ clean, onTime: clock < 300 }); if (!r) return; at = 'back'; worry = 0; G.show(); G.tools(); G.set.cause = m.cause; const old = G.set.layla || { n: 0, stars: 0 }, k = [1, 0.5, 0][Math.min(2, old.n)], got = Math.max(0, Math.round(r.coins * k)); G.set.layla = { n: old.n + 1, stars: Math.max(old.stars, r.count) }; G.earn(got, 'إصلاح لمبة أم ليلى'); sfx('done'); setTimeout(() => sfx('coin'), 500);
    const star = (ok, t, why) => `<div><dt>${t}</dt><dd>${ok ? '★' : `☆ <small>${why}</small>`}</dd></div>`;
    G.open(`<h2>أصلحتَ لمبة أم ليلى</h2><p>${WHY[m.cause]}</p><dl class="dystars">${star(true, 'الإصلاح')}${star(r.stars.safe, 'السلامة', m.shocks ? 'لمستَ سلكًا فيه كهرباء' : 'لمستَ السلك قبل إكمال خطوات الأمان')}${star(r.stars.craft, 'الإتقان', !r.stars.safe ? 'تُحسب مع نجمة السلامة' : 'لم تعرف السبب من أول مرة')}<div><dt>الأجر${k < 1 ? (k ? ' (نصفه عند الإعادة)' : ' (الإعادة للنجوم فقط)') : ''}</dt><dd>${G.coins(Math.round(r.pay * k))}</dd></div><div><dt>المكافأة</dt><dd>${G.coins(Math.round(r.bonus * k))}</dd></div>${r.lost ? `<div><dt>قطع أتلفتها</dt><dd>-${Math.round(r.lost * k)}</dd></div>` : ''}<div><dt>رصيدك</dt><dd>${G.coins(G.set.coins)}</dd></div></dl>`, [['ارجع إلى بيتك', () => { G.shut(); G.show(); const Q = G.world('layla').P.GREET; G.world('layla').mover.go(Q.x, Q.z, Q.yaw); }], ['أعد المهمة بعطل آخر', () => { G.shut(); G.again(); }]]);
  }
  return {
    m, get at() { return at; }, get talking() { return !box.hidden; },
    async start() { G.warmWorld('street').then(() => dead || G.warmWorld('layla')); bag = (await import('./kit.js')).toolbag(-2.58, 4.0); if (dead) return; G.homeScene.add(bag); G.homeThings.bag = { z: 0, f: [1, 0], big: 0.35, at: () => [-2.58, 0.22, 4.0], text: () => 'خذ حقيبة العدة', go() { if (at !== 'bag') { G.tell('ردّ على الجوال أولًا.'); return; } sfx('lid'); bag.visible = false; delete G.homeThings.bag; at = 'go'; G.tell('في الحقيبة: فاحص كهرباء، ومفكات، وقفل للقاطع، ولمبة جديدة.', 5); G.show(); } }; warm(clipsOf([...LINES.ring])); },
    stop() { dead = true; turn++; voice?.stop(); talk?.(); box.removeEventListener('click', onBox); box.hidden = true; if (bag) G.homeScene.remove(bag); delete G.homeThings.bag; const w = G.world('layla'); if (w) { w.kit.plate.position.set(0, 0, 0); w.kit.plate.rotation.x = 0; w.kit.bulb.position.y = 0; w.kit.touch(null); w.mover.put(w.P.HOST.x, w.P.HOST.z, w.P.HOST.yaw); } G.el.classList.remove('dysub'); },
    skip() { talk?.(); },
    get packed() { return !['ring', 'call', 'bag', 'end'].includes(at); }, ringing: () => at === 'ring', answer: () => answer(), lampsLeft: () => m.used ? 0 : 1,
    title: 'لمبة أم ليلى',
    /** خطوات المهمة في لوحتها: ‏[النص، تمت؟]. خطوات العزل لا تظهر إلا بعد أن يختار اللاعب سببًا يحتاجها. */
    steps() {
      const past = k => ['ring', 'call', 'bag', 'go', 'in', 'back', 'end'].indexOf(at) > ['ring', 'call', 'bag', 'go', 'in', 'back', 'end'].indexOf(k), g = m.guess.at(-1), chose = !!g && !(m.stage === 'look' && m.failed), after = ['restore', 'done'].includes(m.stage), off = past('in');
      return [['رد على الجوال', past('call')], ['خذ حقيبة العدة', past('bag')], ['اذهب إلى أم ليلى', past('go')], ['اعرف منها ما حدث', off || m.asked.includes('how')], ['افحص وحدد السبب', off || chose], chose && g !== 'breaker' && ['افصل القاطع وتأكد من انعدام الكهرباء', off || after || m.proved(g)], ['أصلح العطل', off || (chose && after)], ['جرّب اللمبة', off || m.stage === 'done'], ['نظّف المكان وسلّم العمل', off], ['ارجع إلى بيتك', at === 'end']].filter(Boolean);
    },
    /** ‏[نص الهدف، الشيء، المكان]. */
    quest() { if (at === 'ring') return ['جوالك يرن. اضغط «رد على الجوال».']; if (at === 'call') return null; if (at === 'bag') return ['خذ حقيبة العدة.', 'bag', 'home']; if (at === 'go') return ['اذهب إلى بيت أم ليلى.', 'layla', 'street'].map((v, i) => i && G.here === 'home' ? ['', 'exit', 'home'][i] : v); if (at === 'back') return ['ارجع إلى بيتك.', 'home', 'street'].map((v, i) => i && G.here === 'layla' ? ['', 'exit', 'layla'][i] : v); if (at === 'end') return ['انتهى يومك. تجوّل في بيتك كما تحب.']; if (!met) return ['سلّم على أم ليلى.', 'host', 'layla']; if (plate && (m.stage === 'restore' || (m.stage === 'work' && m.guess.at(-1) === 'breaker'))) return ['أعد غطاء المفتاح.', 'swSalon', 'layla']; const n = m.next(); return m.stage === 'done' && !clean ? ['نظّف مكان العمل، ثم أخبر أم ليلى.', 'host', 'layla'] : [n[0], n[1], 'layla']; },
    acts() { if (at === 'ring') return [['رد على الجوال', answer, true]]; if (at !== 'in' || (G.focus && !G.focus.out)) return []; if (worry > 0) return [['طمّن أم ليلى', calm, true], ...diag()]; if (m.stage === 'done' && !clean) return [['نظّف مكان العمل', () => { clean = true; sfx('swing'); G.tell('جمعت عدتك ونظّفت المكان.'); G.show(); }, true]]; return diag(); },
    hot: id => { const n = m.next(); const need = m.stage === 'work' && m.br.light && m.guess.at(-1) !== 'breaker' ? 'light' : { 'الرئيسي': 'main', 'التسرب': 'rcd', 'المقابس': 'socket', 'الإنارة': 'light' }[(n[0].match(/الرئيسي|التسرب|المقابس|الإنارة/) || [])[0]]; return n[1] === 'board' && !m.locked && id === need; },
    leave() { if (at === 'in' && G.here === 'layla') { G.tell('لم تنتهِ المهمة بعد.'); return false; } if (at === 'ring' || at === 'call') { G.tell('جوالك يرن. ردّ عليه أولًا.'); return false; } if (at === 'bag') { G.tell('خذ حقيبة العدة أولًا.'); return false; } return true; },
    /** طرق باب أم ليلى: تفتح لك، وتدخل بنفسك. */
    knock() { if (at === 'back' || at === 'end') { G.tell('انتهى عملك هنا.'); return; } if (at === 'in') { G.openGate('layla'); return; } if (knocking) return; knocking = true; sfx('bell'); warm(clipsOf([LINES.door, [LINES.follow]])); (async () => {
      await Promise.all([wait(900), G.warmWorld('layla')]); if (dead) return; const w = G.world('layla'); if (!w) { knocking = false; await G.openGate('layla'); return; }
      /* تسمع خطواتها تقترب، ثم تفتح لك */
      w.mover.put(w.P.GREET.x, w.P.GREET.z, w.P.GREET.yaw); for (let i = 0; i < 4; i++) { sfx('tile', [122, 0.4, -13.2 - (3 - i) * 1.1]); await wait(420); if (dead) return; } await G.openGate('layla'); knocking = false; if (dead) return; await wait(700); for (const l of LINES.door) { if (dead || G.here !== 'street') break; await line(any(l), true); } })(); },
    /** بعد عبور العتبة. here: المكان الذي صرت فيه. */
    crossed(here) {
      if (here === 'layla' && at === 'go') { at = 'in'; warm(Object.keys(THINK).concat(CAUSES[m.cause].say, clipsOf([LINES.hello, LINES.worry, LINES.relief, LINES.shock, Object.values(LINES.calm), [LINES.bye], LINES.ask, ...LINES.touched, ...LINES.end]))); G.levers(m.br, true); const w = G.world('layla'), h = w.P.HOST; if (knocking || Math.hypot(w.mover.x - h.x, w.mover.z - h.z) > 1) setTimeout(() => { if (dead) return; idea = line(LINES.follow, true); w.mover.go(h.x, h.z, h.yaw); }, 500); }
      if (here === 'home' && at === 'back') { at = 'end'; setTimeout(() => { if (!dead) G.open(`<h2>انتهى يومك</h2><p>رصيدك ${G.coins(+G.set.coins || 0)}. بقية مهمات الحي قادمة.</p>`, [['أعد المهمة بعطل آخر', () => { G.shut(); G.again(); }], ['تجوّل في البيت', () => G.shut()]]); }, 2200); } G.show();
    },
    /** ما يُلمس في بيت أم ليلى. */
    inside: Q => ({
      host: { f: [-1, 0], big: 0.6, at: () => G.world('layla')?.mover.at() || Q.POINTS.host, text: () => m.stage === 'done' ? 'أخبر أم ليلى' : met ? 'تحدّث مع أم ليلى' : 'سلّم على أم ليلى', go: () => { if (!m.done) chat(); } },
      swSalon: { f: [1, 0], at: () => Q.POINTS.swSalon, text: () => 'مفتاح الصالون', go: openSwitch }, socket: { f: [1, 0], at: () => Q.POINTS.socket, text: () => 'المقبس', go: openSocket },
      lamp: { f: [0, 1], big: 0.3, at: () => Q.POINTS.lamp, text: () => 'اصعد وافحص اللمبة', go: openLamp }, board: { f: [1, 0], at: () => Q.POINTS.board, text: () => 'افتح لوحة الكهرباء', go: openBoard },
      swHall: { f: [0, -1], at: () => Q.POINTS.swHall, text: () => `${m.sw.hall ? 'أطفئ' : 'أشعل'} لمبة المدخل`, go() { m.flip('hall'); sfx('rocker', Q.POINTS.swHall); const g = G.world('layla').W.dyn.swHall; if (g) g.rotation.x = m.sw.hall ? -0.12 : 0.12; if (m.sw.hall && !m.lit('hall')) G.tell('لا تعمل أيضًا.'); } },
      tv: { f: [1, 0], big: 0.5, at: () => Q.POINTS.tv, text: () => tv && m.lit('tv') ? 'أطفئ التلفزيون' : 'شغّل التلفزيون', go() { tv = !(tv && m.lit('tv')); sfx('lid', Q.POINTS.tv); if (tv && !m.lit('tv')) G.tell('لا كهرباء في المقابس.'); } },
      exit: { f: [0, -1], big: 0.4, gate: 'layla', at: () => Q.POINTS.exit, text: () => 'افتح الباب', go() { if (at === 'in') { G.tell('لم تنتهِ المهمة بعد.'); return; } if (at === 'back' && !said.has('bye')) { said.add('bye'); idea = line(LINES.bye, true); } G.openGate('layla'); } },
    }),
    lamps: () => ({ hall: +m.lit('hall'), salon: +m.lit('salon'), tv: +(tv && m.lit('tv')) }),
    tick(dt) {
      if (at === 'ring' && (ringT -= dt) < 0) { ringT = 2.6; sfx('ring'); } if (at === 'go') { clock += dt; if (G.here === 'street' && Math.hypot(G.me.x, G.me.z + 7) > 14) think('saad_walk'); }
      const w = G.world('layla'); if (!w || (G.here !== 'layla' && G.gate !== 'layla')) return; const { host, kit, mover } = w, me = G.here === 'layla' ? [G.me.x, 0, G.me.z] : across(GATES.layla, [G.me.x, 0, G.me.z], -1), near = Math.hypot(me[0] - mover.x, me[2] - mover.z) < 3.4;
      mover.tick(dt, G.here === 'layla' ? [me[0], me[2]] : null);
      if (at === 'in' && met && !m.done && G.here === 'layla' && !G.busy && !G.hop) { if (worry > 0) { if ((worry -= dt) <= 0) { G.tools(); back(); } } else if (box.hidden && !mover.moving && (rest -= dt) <= 0) ask(); } host.tick(dt, voice?.who === 'أم ليلى' ? voice.level() : 0, near && (!G.focus || worry > 0) ? [me[0], 1.5, me[2]] : null); if (hold > 0 && (hold -= dt) <= 0) kit.touch(null);
    },
  };
}
