// سير مهمة أم ليلى: مكالمة، ثم حقيبة، ثم مشي، ثم حوار وتحقيق وإصلاح وتسليم. المنطق الكهربائي كله في layla.js، والشاشة والحركة في pages/day.js.
import { sfx, speak, warm } from './audio.js';
import { CAUSES, Mission } from './layla.js';
import { esc } from '../ui.js';
/** ما يقال: ‏[المتكلم، النص، المقطع المسجل]. السطر بلا مقطع يُعرض نصًا، والقائمة داخل القائمة صيغ للمعنى نفسه يُختار منها واحدة كل مرة. */
const LINES = {
  ring: [[['سعد', 'ألو، السلام عليكم. معك سعد الكهربائي.', 'saad_call_a'], ['سعد', 'يا هلا، معك سعد. تفضّل.', 'saad_call_b'], ['سعد', 'هلا والله. سعد معك، كيف أقدر أخدمك؟', 'saad_call_c']], ['أم ليلى', 'ألو، مرحبا. إنت سعد الكهربجي؟', 'layla_call_1'], ['أم ليلى', 'لمبة الصالون ما عم تضوي. فيك تجي لعندي؟', 'layla_call_2'], ['سعد', 'ولا يهمك، بسيطة إن شاء الله.', 'saad_calm_f'], ['أم ليلى', 'يسلمو. بيتي قريب، ع الطريق الرئيسي.', 'layla_call_3']],
  hello: [[['سعد', 'السلام عليكم! أنا سعد الكهربائي. وش المشكلة؟', 'saad_01'], ['سعد', 'السلام عليكم. جيت أشوف مشكلة الكهربا.', 'saad_hello_b'], ['سعد', 'مساء الخير. أنا سعد، كلمتيني قبل شوي.', 'saad_hello_f']], ['أم ليلى', 'أهلًا وسهلًا، تفضّل. لمبة الصالون ما عم تضوي من مبارح.', 'layla_01']],
  ask: [['سعد', 'طيب، كيف طفت؟', 'saad_02'], ['سعد', 'صار شي قبل ما تطفي؟', 'saad_before_f']],
  how: { layla_02a: 'سمعت طقّة خفيفة، وبعدا طفت.', layla_02b: 'كانت ترفرف كل ما إكبس المفتاح، وبعدين وقّفت.', layla_02c: 'طفت لمبات البيت كلا سوا! بس التلفزيون شغّال.' },
  touched: [['سعد', 'حاولتي تصلّحينها؟', 'saad_03'], ['أم ليلى', 'لأ، ما قرّبت على شي. بخاف من الكهربا.', 'layla_03'], [['سعد', 'لا تخافين. أنا بشوفها لك.', 'saad_04'], ['سعد', 'ولا يهمك، بسيطة إن شاء الله.', 'saad_calm_f']]],
  end: [['سعد', 'شفتي؟ رجعت مثل أول.', 'saad_back_f'], ['أم ليلى', 'ضوّت! يسلمو إيديك، ريّحتني.', 'layla_04'], [['سعد', 'العفو، هذا واجبنا. مع السلامة.', 'saad_15'], ['سعد', 'الله يسعدك. مع السلامة.', 'saad_bye_f2'], ['سعد', 'في أمان الله. وأي شي، دقّي علي.', 'saad_bye_f3']]],
};
const THINK = { saad_live: 'لا لا، لسى حي.', saad_lit: 'الفاحص ضوّى. انتبه يا سعد.', saad_here: 'هنا فيه كهربا.', saad_safe: 'آمن الحين.', saad_start: 'الفاحص ما ضوّى. نقدر نبدا.', saad_dead: 'تمام، ما فيه كهربا.', saad_oops: 'غلطتي. خلني أرجع أفحص.', saad_next: 'طيب، هذا سليم. نشوف غيره.', saad_nothere: 'لا، مو من هنا.', saad_works: 'اشتغلت، الحمد لله!', saad_yalla: 'يلا، بسم الله.', saad_firm: 'ثبّتناه زين. خلنا نجرّب.', saad_walk: 'الجو اليوم حلو للمشي.', saad_05: 'أول شي السلامة. بنزّل قاطع الإنارة.', saad_06: 'بجرّب الفاحص على مقبس شغّال، عشان أتأكد إنه سليم.', saad_07: 'ما فيه كهربا. الحين أقدر أشتغل.', saad_08: 'أوه! السلك فيه كهربا. نسيت أنزّل القاطع.', saad_09: 'خلني أفكر. الكهربا توصل للمفتاح ولا لا؟', saad_10: 'بجرّب لمبة سليمة.', saad_11: 'بشوف ورا المفتاح. يمكن السلك راخي.', saad_12: 'لا، مو هذا السبب. براجع اللي قسته.', saad_13: 'لقيته! هذا هو العطل.', saad_14: 'برفع القاطع، ونجرّب.' };
const WHY = { lamp: 'انقطع فتيل اللمبة، فلم تعد الكهرباء تكمل طريقها. لذلك كانت الكهرباء تصل إلى حاملها واللمبة مطفأة.', wire: 'انفلت السلك الذاهب إلى اللمبة من المفتاح. لذلك كانت الكهرباء تدخل المفتاح ولا تصل إلى حامل اللمبة.', breaker: 'كان قاطع الإنارة مفصولًا، فانطفأت لمبات البيت كلها، وبقي التلفزيون لأن للمقابس قاطعًا آخر.' };
const any = l => Array.isArray(l[0]) ? l[Math.floor(Math.random() * l.length)] : l, clipsOf = l => l.flat(2).filter(x => /^(saad|layla)_/.test(x));
const wait = ms => new Promise(f => setTimeout(f, ms));

export function story(G) {
  const m = new Mission(), box = G.el.querySelector('.dytalk'); let at = 'ring', dead = false, turn = 0, talk = null, voice = null, clock = 0, ringT = 0, bird = 2, hold = 0, bag = null, plate = 0, tv = true, clean = false, met = false, told = false; const said = new Set();
  /** يعرض سطرًا وينتظر نهايته أو ضغطة. bg: يسمعه اللاعب وهو يعمل. */
  async function line([who, text, clip], bg) {
    const me = ++turn; voice?.stop(); voice = null; box.innerHTML = `<b>${esc(who)}</b><p>${esc(text)}</p>${bg ? '' : '<small>المس للمتابعة</small>'}`; box.classList.toggle('bg', !!bg); box.hidden = false; let next; const pressed = new Promise(f => { next = f; }); if (!bg) talk = next;
    const spot = who === 'أم ليلى' && G.here === 'layla' ? G.world('layla').P.POINTS.host : null, v = clip ? await speak(clip, spot).catch(() => null) : null; if (dead || me !== turn) { v?.stop(); return; }
    voice = v && Object.assign(v, { who }); await Promise.race([v ? v.end.then(() => wait(350)) : wait((bg ? 1400 : 2200) + text.length * 65), pressed]); if (me !== turn) return; voice?.stop(); voice = null; talk = null; box.hidden = true;
  }
  /** فكرة بصوت سعد، مرة واحدة لكل معنى. البقية صيغ أخرى له. */
  let idea = Promise.resolve(); const think = (key, ...more) => { if (said.has(key) || dead) return; said.add(key); const clip = any([[key], ...more.map(k => [k])])[0]; idea = line(['سعد', THINK[clip], clip], true); };
  async function scene(list) { G.busy = true; for (const l of list) { await line(any(l)); if (dead) return false; } G.busy = false; return true; }
  function pick(list) { box.classList.remove('bg'); turn++; box.innerHTML = '<b>سعد</b><div></div>'; const d = box.lastElementChild; G.busy = true; return new Promise(f => { for (const [t, v] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', e => { e.stopPropagation(); box.hidden = true; G.busy = false; f(v); }); d.append(b); } box.hidden = false; d.firstElementChild.focus({ preventScroll: true }); }); }
  const onBox = () => { if (talk) talk(); }; box.addEventListener('click', onBox);

  async function answer() { sfx('lid'); at = 'call'; if (!await scene(LINES.ring)) return; at = 'bag'; G.warmWorld('street'); G.show(); }
  async function chat() {
    G.aim(G.world('layla').P.POINTS.host);
    if (!met) { if (!await scene(LINES.hello)) return; met = true; }
    if (m.stage === 'done') { finish(); return; }
    for (;;) { const L = [!m.asked.includes('how') && ['اسألها: كيف انطفأت؟', 'how'], !m.asked.includes('touched') && ['اسألها: هل حاولت إصلاحها؟', 'touched'], [m.asked.length ? 'ابدأ الفحص' : 'انظر بنفسك أولًا', '']].filter(Boolean); if (L.length === 1) { if (told) G.tell('أم ليلى تنتظر. أكمل عملك.'); told = true; break; } const q = await pick(L); if (dead || !q) break; const c = m.ask(q); if (!await scene(q === 'how' ? [LINES.ask, ['أم ليلى', LINES.how[c], c]] : LINES.touched)) return; }
    G.show(); G.tools(); if (m.asked.includes('how')) think('saad_09');
  }
  /** اختيار السبب بعد الفحص. */
  function choose() {
    G.leaveUp(); G.open('<h2>ما سبب العطل؟</h2><p>اختر ما دلّك عليه كلام أم ليلى وما قسته.</p>', [...Object.entries(CAUSES).map(([k, c]) => [c.name, () => { G.shut(); const ok = m.diagnose(k); G.show(); G.tools(); if (ok === null) return; if (k === 'breaker') { m.br.light ? think('saad_12', 'saad_oops', 'saad_next', 'saad_nothere') : think('saad_14', 'saad_yalla'); return; } if (!said.has('steps')) { said.add('steps'); G.open(`<h2>قبل أن تلمس أي سلك</h2><ul><li>افصل قاطع الإنارة.</li><li>ضع عليه القفل، حتى لا يرفعه أحد.</li><li>جرّب الفاحص على مقبس فيه كهرباء: يجب أن يضيء.</li><li>افحص مكان العمل: يجب ألا يضيء.</li><li>أعد تجربته على المقبس، لتتأكد أنه لم يتعطل.</li></ul>`, [['فهمت', () => { G.shut(); think('saad_05'); }]]); } }]), ['أفحص أكثر', () => G.shut()]]);
  }
  /** الفاحص على نقطة، مع شرح ما يعنيه الضوء. */
  function probe(spot, name) {
    const was = m.iso, on = m.probe(spot), kit = G.world('layla').kit; kit.touch(spot, on); hold = 2.6; sfx(on ? 'beep' : 'dull'); const t = m.iso !== was ? { 1: 'أضاء: الفاحص سليم.', 2: `${name}: لا كهرباء هنا.`, 3: 'أضاء من جديد: الفاحص ما زال سليمًا، والعمل آمن.' }[m.iso] : `${name}: ${on ? 'فيه كهرباء.' : 'لا كهرباء فيه.'}`; G.tell(t, 3.4); if (m.iso === 2 && was < 2) think('saad_dead'); else if (m.iso === 3 && was < 3) think('saad_safe', 'saad_07'); else if (on && spot !== 'socket') { if (m.stage === 'work') { said.delete('saad_live'); think('saad_live'); } else think('saad_here', 'saad_lit'); }
  }
  async function repair(job) {
    const r = m.work(job), kit = G.world('layla').kit; if (r === 'guess') return;
    if (r === 'shock') { sfx('zap'); G.hit(); G.leaveUp(); said.delete('saad_08'); think('saad_08'); G.tell('لمستَ سلكًا فيه كهرباء. خسرتَ نجمة السلامة. افصل القاطع وتأكد بالفاحص قبل اللمس.', 6); return; }
    kit.touch(null); G.busy = true; sfx('screw'); if (job === 'lamp') { const y = kit.bulb.position.y; G.tween('bulb', 1, 0.5, k => { kit.bulb.position.y = y - k * 0.22; }); await wait(700); if (dead) return; sfx('screw'); G.tween('bulb', 0, 0.5, k => { kit.bulb.position.y = y - k * 0.22; }); await wait(600); } else await wait(800); if (dead) return; G.busy = false;
    G.tell(r === 'fixed' ? (job === 'lamp' ? 'ركّبت لمبة جديدة. أزل القفل وارفع القاطع لتجربها.' : 'ثبّتَّ السلك في مكانه. أعد الغطاء، ثم أزل القفل وارفع القاطع.') : job === 'lamp' ? 'ركّبت لمبة جديدة. ارفع القاطع وجرّب.' : 'السلك كان مشدودًا أصلًا. ارفع القاطع وجرّب.', 5); if (r === 'fixed') idea.then(() => { if (job === 'wire') think('saad_13', 'saad_firm'); else think('saad_13'); }); G.show(); G.tools();
  }
  const canLook = () => m.asked.includes('how') || (G.tell('اسأل أم ليلى أولًا: كيف انطفأت؟'), false);
  function cover(off) { const { kit } = G.world('layla'); if ((plate > 0) === off) return; plate = +off; sfx('screw'); kit.plate.visible = true; G.tween('plate', off ? 1 : 0, 0.45, k => { kit.plate.position.set(0.05 * Math.sin(k * Math.PI) + 0.004 * k, -0.17 * k, 0.06 * k); kit.plate.rotation.x = 0.12 * k; }); }
  function press() { m.flip('salon'); sfx('rocker', [0, 1.2, 4]); if (m.stage === 'done') m.test(); else if (m.stage === 'restore' && m.br.light && m.sw.salon) { if (m.test()) { sfx('done'); think('saad_works'); G.tell('اللمبة تعمل، والمفتاح يطفئها ويشعلها.', 4); } else { think('saad_12', 'saad_oops', 'saad_next', 'saad_nothere'); G.tell('ما زالت مطفأة. هذا ليس السبب.', 4); said.delete('saad_12'); } } G.show(); G.tools(); }
  function openSwitch() {
    if (!canLook()) return; const x = 0.02 + G.half(0.26); const put = () => G.setSpots(plate ? [{ id: 'swIn', name: 'السلك القادم من القاطع', at: [0.02, 1.2185, 4.012], point: 1, hot: () => need('swIn'), go: () => probe('swIn', 'السلك القادم من القاطع') }, { id: 'swOut', name: 'السلك الذاهب إلى اللمبة', at: [0.02, 1.1815, 3.988], point: 1, hot: () => need('swOut'), go: () => probe('swOut', 'السلك الذاهب إلى اللمبة') }] : [{ id: 'press', name: 'مفتاح الصالون', at: [0.03, 1.2, 4.0], point: 1, on: () => m.sw.salon, hot: () => m.stage === 'restore' && m.br.light, go: press }]);
    G.closeUp({ x: Math.min(0.5, x), y: 1.2, z: 4.0, yaw: Math.PI / 2, pitch: 0, zone: 1 }, { end: () => { G.world('layla').kit.touch(null); }, acts: () => [plate ? ['أعد الغطاء', () => { cover(false); put(); }, m.stage === 'restore' || m.guess.at(-1) === 'breaker'] : ['انزع الغطاء', () => { cover(true); put(); think('saad_11'); }, m.stage === 'work' && m.guess.at(-1) === 'wire'], plate && m.stage === 'work' && m.guess.at(-1) === 'wire' && ['ثبّت السلك', () => { if (m.proved('wire')) think('saad_start'); repair('wire'); }, m.proved('wire')], ...diag()].filter(Boolean) }); put();
  }
  const need = k => m.stage === 'work' && m.locked && m.iso > 0 && m.iso < 3 && !m.dead.has(k), diag = () => m.stage === 'look' && m.checks.size && m.asked.includes('how') ? [['اختر السبب', choose, true]] : [];
  /** يرفع غطاء اللمبة على سلكها ليظهر الحامل. */
  const shade = up => { const d = G.world('layla').W.dyn.shade; if (!d) return; const y = d.position.y, y1 = (shade.y ??= y) + (up ? 0.17 : 0); G.tween('shade', 1, 0.45, k => { d.position.y = y + (y1 - y) * k; }); };
  function openLamp() { if (!canLook()) return; shade(true); const [x, y, z] = G.world('layla').kit.spots.holder; G.closeUp({ x: x - 0.02, y: y - 0.03, z: z + Math.max(0.24, Math.min(0.42, G.half(0.24))), yaw: 0, pitch: -0.03, zone: 1 }, { end: () => { shade(false); G.world('layla').kit.touch(null); }, acts: () => [m.stage === 'work' && m.guess.at(-1) === 'lamp' && ['ركّب لمبة جديدة', () => { if (m.proved('lamp')) think('saad_10', 'saad_start'); repair('lamp'); }, m.proved('lamp')], ...diag()].filter(Boolean) }); G.setSpots([{ id: 'holder', name: 'سلك الكهرباء في حامل اللمبة', at: [x, y, z], point: 1, hot: () => need('holder'), go: () => probe('holder', 'حامل اللمبة') }]); }
  function openSocket() { if (!canLook()) return; think('saad_06'); G.closeUp({ x: 0.02 + Math.min(0.45, G.half(0.24)), y: 0.32, z: 4.0, yaw: Math.PI / 2, pitch: -0.04, zone: 1 }, { end: () => { G.world('layla').kit.touch(null); }, acts: diag }); G.setSpots([{ id: 'socket', name: 'فتحة الكهرباء في المقبس', at: G.world('layla').kit.spots.socket, point: 1, hot: () => m.stage === 'work' && m.locked && (m.iso === 0 || m.iso === 2), go: () => probe('socket', 'المقبس') }]); }
  function openBoard() { if (!canLook()) return; G.boardView({ br: () => m.br, set(id, v) { if (m.locked && id === 'light' && v) { sfx('locked'); G.tell('القفل يمنع رفع القاطع. أزله أولًا.'); return false; } m.breaker(id, v); G.show(); G.tools(); return true; }, acts: () => [m.locked ? ['أزل القفل', () => { m.lock(false); sfx('lid'); }, m.stage === 'restore'] : !m.br.light && m.stage === 'work' && m.guess.at(-1) !== 'breaker' && ['ضع القفل', () => { m.lock(true); sfx('lid'); G.tell('وضعت القفل. لن يرفع أحد القاطع وأنت تعمل.'); }, true], ...diag()].filter(Boolean), opened: () => { m.look(); if (m.stage === 'work' && m.br.light) think('saad_05'); } }); }

  async function finish() {
    if (!await scene(LINES.end)) return; if (!m.lit()) m.flip('salon'); m.test(); const r = m.finish({ clean, onTime: clock < 300 }); if (!r) return; const old = G.set.layla || { n: 0, stars: 0 }, k = [1, 0.5, 0][Math.min(2, old.n)], got = Math.max(0, Math.round(r.coins * k)); G.set.layla = { n: old.n + 1, stars: Math.max(old.stars, r.count) }; G.set.coins = (+G.set.coins || 0) + got; G.keep(); sfx('done'); setTimeout(() => sfx('coin'), 500);
    const star = (ok, t, why) => `<div><dt>${t}</dt><dd>${ok ? '★' : `☆ <small>${why}</small>`}</dd></div>`;
    G.open(`<h2>أصلحتَ لمبة أم ليلى</h2><p>${WHY[m.cause]}</p><dl class="dystars">${star(true, 'الإصلاح')}${star(r.stars.safe, 'السلامة', m.shocks ? 'لمستَ سلكًا فيه كهرباء' : 'لمستَ السلك قبل إكمال خطوات الأمان')}${star(r.stars.craft, 'الإتقان', !r.stars.safe ? 'تُحسب مع نجمة السلامة' : 'لم تعرف السبب من أول مرة')}<div><dt>الأجر${k < 1 ? (k ? ' (نصفه عند الإعادة)' : ' (الإعادة للنجوم فقط)') : ''}</dt><dd>${Math.round(r.pay * k)}</dd></div><div><dt>المكافأة</dt><dd>${Math.round(r.bonus * k)}</dd></div>${r.lost ? `<div><dt>قطع أتلفتها</dt><dd>-${Math.round(r.lost * k)}</dd></div>` : ''}<div><dt>رصيدك</dt><dd>${G.set.coins} عملة</dd></div></dl>`, [['ارجع إلى بيتك', () => { G.shut(); at = 'back'; G.show(); }], ['أعد المهمة بعطل آخر', () => { G.shut(); G.again(); }]]);
  }
  return {
    m, get at() { return at; }, get talking() { return !box.hidden; },
    async start() { bag = (await import('./kit.js')).toolbag(-1.7, 4.12); if (dead) return; G.homeScene.add(bag); G.homeThings.bag = { z: 0, f: [1, 0], big: 0.35, at: () => [-1.7, 0.22, 4.12], text: () => 'خذ حقيبة العدة', go() { if (at !== 'bag') { G.tell('ردّ على الجوال أولًا.'); return; } sfx('lid'); bag.visible = false; delete G.homeThings.bag; at = 'go'; G.tell('في الحقيبة: فاحص كهرباء، ومفكات، وقفل للقاطع، ولمبة جديدة.', 5); G.show(); } }; warm(clipsOf([...LINES.ring, ...LINES.hello])); },
    stop() { dead = true; turn++; voice?.stop(); talk?.(); box.removeEventListener('click', onBox); box.hidden = true; if (bag) G.homeScene.remove(bag); delete G.homeThings.bag; const w = G.world('layla'); if (w) { w.kit.plate.position.set(0, 0, 0); w.kit.plate.rotation.x = 0; w.kit.bulb.position.y = 0; w.kit.touch(null); } },
    skip() { talk?.(); },
    /** ‏[نص الهدف، الشيء، المكان]. */
    quest() { if (at === 'ring') return ['جوالك يرن. اضغط «رد على الجوال».']; if (at === 'call') return null; if (at === 'bag') return ['خذ حقيبة العدة.', 'bag', 'home']; if (at === 'go') return ['اذهب إلى بيت أم ليلى.', 'layla', 'street'].map((v, i) => i && G.here === 'home' ? ['', 'exit', 'home'][i] : v); if (at === 'back') return ['ارجع إلى بيتك.', 'home', 'street'].map((v, i) => i && G.here === 'layla' ? ['', 'exit', 'layla'][i] : v); if (at === 'end') return ['انتهى يومك. تجوّل في بيتك كما تحب.']; if (!met) return ['سلّم على أم ليلى.', 'host', 'layla']; if (plate && (m.stage === 'restore' || (m.stage === 'work' && m.guess.at(-1) === 'breaker'))) return ['أعد غطاء المفتاح.', 'swSalon', 'layla']; const n = m.next(); return m.stage === 'done' && !clean ? ['نظّف مكان العمل، ثم أخبر أم ليلى.', 'host', 'layla'] : [n[0], n[1], 'layla']; },
    acts() { if (at === 'ring') return [['رد على الجوال', answer, true]]; if (at !== 'in' || (G.focus && !G.focus.out)) return []; if (m.stage === 'done' && !clean) return [['نظّف مكان العمل', () => { clean = true; sfx('swing'); G.tell('جمعت عدتك ونظّفت المكان.'); G.show(); }, true]]; return diag(); },
    hot: id => { const n = m.next(); return id === 'light' && n[1] === 'board' && !m.locked; },
    async leave() { if (at === 'ring' || at === 'call') { G.tell('جوالك يرن. ردّ عليه أولًا.'); return; } if (at === 'bag') { G.tell('خذ حقيبة العدة أولًا.'); return; } sfx('handle'); await G.go('street', null, 'إلى الشارع…'); G.warmWorld('layla'); },
    async enter(name) {
      if (name === 'layla') { if (at === 'back' || at === 'end') { G.tell('انتهى عملك هنا.'); return; } sfx('bell'); await G.go('layla', null, 'أم ليلى تفتح لك الباب…'); if (dead) return; at = 'in'; warm(Object.keys(THINK).concat(CAUSES[m.cause].say, clipsOf([LINES.ask, ...LINES.touched, ...LINES.end]))); G.levers(m.br, true); G.show(); return; }
      if (at === 'go') { G.tell('أم ليلى تنتظرك. اذهب إليها أولًا.'); return; } sfx('handle'); await G.go('home', { x: -1.05, z: 3.95, yaw: 0, pitch: -0.03 }, 'بيت سعد'); if (dead) return; at = 'end'; G.show(); setTimeout(() => { if (!dead) G.open(`<h2>انتهى يومك</h2><p>رصيدك ${+G.set.coins || 0} عملة. بقية مهمات الحي قادمة.</p>`, [['أعد المهمة بعطل آخر', () => { G.shut(); G.again(); }], ['تجوّل في البيت', () => G.shut()]]); }, 1200);
    },
    /** ما يُلمس في بيت أم ليلى. */
    inside: Q => ({
      host: { f: [-1, 0], big: 0.6, at: () => Q.POINTS.host, text: () => m.stage === 'done' ? 'أخبر أم ليلى' : met ? 'تحدّث مع أم ليلى' : 'سلّم على أم ليلى', go: () => { if (!m.done) chat(); } },
      swSalon: { f: [1, 0], at: () => Q.POINTS.swSalon, text: () => 'مفتاح الصالون', go: openSwitch }, socket: { f: [1, 0], at: () => Q.POINTS.socket, text: () => 'المقبس', go: openSocket },
      lamp: { f: [0, 1], big: 0.3, at: () => Q.POINTS.lamp, text: () => 'اصعد وافحص اللمبة', go: openLamp }, board: { f: [1, 0], at: () => Q.POINTS.board, text: () => 'افتح لوحة الكهرباء', go: openBoard },
      swHall: { f: [0, -1], at: () => Q.POINTS.swHall, text: () => `${m.sw.hall ? 'أطفئ' : 'أشعل'} لمبة المدخل`, go() { m.flip('hall'); sfx('rocker', Q.POINTS.swHall); const g = G.world('layla').W.dyn.swHall; if (g) g.rotation.x = m.sw.hall ? -0.12 : 0.12; if (m.sw.hall && !m.lit('hall')) G.tell('لا تعمل أيضًا.'); } },
      tv: { f: [1, 0], big: 0.5, at: () => Q.POINTS.tv, text: () => tv && m.lit('tv') ? 'أطفئ التلفزيون' : 'شغّل التلفزيون', go() { tv = !(tv && m.lit('tv')); sfx('lid', Q.POINTS.tv); if (tv && !m.lit('tv')) G.tell('لا كهرباء في المقابس.'); } },
      exit: { f: [0, -1], big: 0.4, at: () => Q.POINTS.exit, text: () => 'اخرج إلى الشارع', async go() { if (at !== 'back') { sfx('locked', Q.POINTS.exit); G.tell('لم تنتهِ المهمة بعد.'); return; } sfx('handle'); await G.go('street', { x: 122, z: -9.9, yaw: Math.PI, pitch: -0.02 }, 'إلى الشارع…'); } },
    }),
    lamps: () => ({ hall: +m.lit('hall'), salon: +m.lit('salon'), tv: +(tv && m.lit('tv')) }),
    tick(dt) {
      if (at === 'ring' && (ringT -= dt) < 0) { ringT = 2.6; sfx('ring'); } if (at === 'go') { clock += dt; if (G.here === 'street' && Math.hypot(G.me.x, G.me.z + 7) > 14) think('saad_walk'); } if (G.here === 'street' && (bird -= dt) < 0) { bird = 2 + Math.random() * 6; sfx('bird', [G.me.x + Math.random() * 16 - 8, 5, G.me.z + Math.random() * 16 - 8]); }
      if (G.here !== 'layla') return; const { host, kit } = G.world('layla'), near = Math.hypot(G.me.x - host.G.position.x, G.me.z - host.G.position.z) < 3.4; host.tick(dt, voice?.who === 'أم ليلى' ? voice.level() : 0, near && !G.focus ? [G.me.x, 1.5, G.me.z] : null); if (hold > 0 && (hold -= dt) <= 0) kit.touch(null);
    },
  };
}
