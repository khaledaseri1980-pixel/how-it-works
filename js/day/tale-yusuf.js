// سير مهمة أم يوسف: الثلاجة لا تعمل، والمقابس سلسلة. تتتبعها بلمبة التجربة، ثم تعزل وتفتح المقبس الذي انفلت سلكه. المنطق في yusuf.js.
import { pair, screwer } from './manual.js';
import { sfx } from './audio.js';
import { any, wait } from './talk.js';
import { visit } from './visit.js';
import { CHAIN, Mission, NAMES } from './yusuf.js';
import { SOCKETS } from './nest.js';
const LINES = {
  ring: [[['سعد', 'مرحبًا، السلام عليكم. معك سعد الكهربائي.', 'saad_call_a'], ['سعد', 'أهلًا وسهلًا. معك سعد، كيف أخدمك؟', 'saad_call_c']], ['أم يوسف', 'مرحبًا سعد؟ انطفأت الثلاجة، وسيفسد الحليب!', 'yusuf_call_1'], ['أم يوسف', 'أعطتني أم ليلى رقمك. هل يمكنك أن تأتي الآن؟', 'yusuf_call_2'], ['سعد', 'لا تقلقي، الأمر بسيط إن شاء الله.', 'saad_calm_f'], ['أم يوسف', 'أسرع من فضلك. بيتنا على الشارع نفسه، وبابه أصفر.', 'yusuf_call_3']],
  door: [['سعد', 'صباح الخير. أنا سعد، اتصلتِ بي قبل قليل.', 'saad_hello_f'], ['أم يوسف', 'أهلًا سعد. ادخل، فأنا مستعجلة.', 'yusuf_door']],
  follow: ['أم يوسف', 'الثلاجة هنا في المطبخ.', 'yusuf_follow'],
  hello: [['سعد', 'ما المشكلة بالضبط؟', 'saad_what'], ['أم يوسف', 'سكتت الثلاجة فجأة، والحليب كله داخلها.', 'yusuf_01']],
  ask: ['سعد', 'حسنًا، كيف انطفأت؟', 'saad_02'],
  how: { shoe: ['أم يوسف', 'توقف كل شيء! التلفزيون والخلاط والثلاجة. لكن اللمبات تعمل.', 'yusuf_02c'], tv: ['أم يوسف', 'توقفت الثلاجة، والخلاط أيضًا. لكن التلفزيون يعمل.', 'yusuf_02b'], counter: ['أم يوسف', 'الثلاجة وحدها. الخلاط اشتغل قبل قليل.', 'yusuf_02a'] },
  touched: [['سعد', 'هل لمس أحد المقابس قبل أن تنطفئ؟', 'saad_y_touch'], ['أم يوسف', 'شدّ يوسف سلك الشاحن أمس بقوة. لا أدري هل لذلك علاقة.', 'yusuf_03'], ['سعد', 'ربما. الشدّ يرخي السلك من الخلف.', 'saad_y_loose']],
  worry: [['أم يوسف', 'هل انتهيت يا سعد؟ لدي موعد بعد قليل.', 'yusuf_worry_1'], ['أم يوسف', 'كم بقي؟ سيفسد الحليب.', 'yusuf_worry_2'], ['أم يوسف', 'سيعود يوسف من المدرسة بعد قليل. هل انتهيت؟', 'yusuf_worry_3']],
  calm: { look: ['سعد', 'لا تقلقي. ما زلت أفحص، وسأجد السبب.', 'saad_calm_look'], safe: ['سعد', 'اطمئني، فصلت الكهرباء والعمل آمن.', 'saad_calm_safe'], near: ['سعد', 'أبشري، لم يبق إلا القليل.', 'saad_calm_near'] },
  relief: [['أم يوسف', 'حسنًا، لكن أسرع من فضلك.', 'yusuf_relief_1'], ['أم يوسف', 'جيد. السلامة هي الأهم.', 'yusuf_relief_2']],
  shock: [['أم يوسف', 'يا إلهي! هل أصابك شيء؟', 'yusuf_shock'], ['سعد', 'أنا بخير. سأنتبه أكثر من الآن.', 'saad_fine']],
  bye: ['أم يوسف', 'مع السلامة يا سعد. سأخبر الجارات عنك.', 'yusuf_bye'],
  end: [['سعد', 'أرأيتِ؟ عادت كما كانت.', 'saad_back_f'], ['أم يوسف', 'اشتغلت! شكرًا لك، لقد أنقذت الحليب.', 'yusuf_04'], [['سعد', 'العفو، هذا واجبنا. مع السلامة.', 'saad_15'], ['سعد', 'في أمان الله. وإن احتجتِ إلى شيء فاتصلي بي.', 'saad_bye_f3']]],
};
const THINK = { saad_y_dead: 'هذا المقبس لا يعمل. لنعد إلى الذي قبله.', saad_y_edge: 'العطل بين هذا وذاك.', saad_y_tight: 'الأسلاك هنا مشدودة.', saad_y_off: 'السلامة أولًا. سأنزل قاطع المقابس.', saad_06: 'سأجرّب الفاحص على مقبس يعمل، لأتأكد أنه سليم.', saad_07: 'لا كهرباء هنا. أستطيع أن أعمل الآن.', saad_08: 'أوه! في السلك كهرباء. نسيت أن أنزل القاطع.', saad_13: 'وجدته! هذا هو العطل.', saad_dead: 'حسنًا، لا كهرباء هنا.', saad_safe: 'المكان آمن الآن.', saad_firm: 'ثبّتناه جيدًا. لنجرّب.', saad_works: 'اشتغلت، الحمد لله!', saad_live: 'لا، ما زالت فيه كهرباء.' };
const AC = 'ac', FAULTS = CHAIN.slice(0, 3).flatMap(a => [false, true].map(n => [a, n, a + (n ? '-n' : '')]));

export function story(G) {
  const last = G.set.last?.yusuf, [a, n] = any(FAULTS.filter(f => f[2] !== last && f[2].replace('-n', '') !== last?.replace('-n', ''))), m = new Mission(a, n);
  return visit(G, { id: 'yusuf', who: 'أم يوسف', title: 'المقبس الميت', m, LINES, THINK, packed: 'في الحقيبة: لمبة التجربة، وفاحص كهرباء، ومفكات، وقفل للقاطع.', order: { step: 300 } }, v => {
    const { V } = v, { said, think } = V, kit = () => v.world().kit, busy = f => async (...a2) => { if (G.busy) return; G.busy = true; await f(...a2); if (!V.dead) G.busy = false; }; let on = true, away = null, open = null, told = false, loose = false; const unscrew = screwer(G);
    /* كيف تتتبع العطل، قبل أن تبدأ */
    const guide = () => { if (said.has('guide')) return; said.add('guide'); G.open('<h2>كيف تتتبع العطل؟</h2><p>المقابس هنا موصولة واحدًا بعد الآخر: كل مقبس يأخذ الكهرباء من الذي قبله، ويعطي الذي بعده.</p><ul><li>ضع لمبة التجربة في مقبس الثلاجة. إن بقيت مطفأة فهو ميت.</li><li>ارجع إلى المقبس الذي قبله، وجرّبه.</li><li>حين تجد مقبسًا يعمل وبعده مقبس ميت، فالعطل بينهما.</li></ul>', [['فهمت', () => G.shut()]]); };
    const isolate = () => { if (said.has('steps') || !m.edge) return; said.add('steps'); const [p, q] = m.edge; G.leaveUp(); think('saad_y_edge'); G.open(`<h2>حصرت العطل</h2><p>${NAMES[p]} يعمل، و${NAMES[q]} لا يعمل. فالسلك انفلت خلف أحدهما.</p><p><b>قبل أن تفتح أي مقبس:</b></p><ul><li>افصل قاطع المقابس، وضع عليه القفل.</li><li>جرّب الفاحص على مقبس المكيف: يجب أن يضيء، لأن له قاطعًا وحده.</li><li>افحص المقبس الذي ستفتحه: يجب ألا يضيء.</li><li>أعد تجربته على مقبس المكيف، لتتأكد أنه لم يتعطل.</li></ul>`, [['فهمت', () => { G.shut(); think('saad_y_off'); }]]); };
    const asked = () => m.asked.includes('how') || (G.tell('اسأل أم يوسف أولًا: كيف انطفأت الثلاجة؟'), false);
    async function chat() {
      if (m.stage === 'done') { await v.finish({ title: 'أصلحتَ مقبس أم يوسف', why: `المقابس سلسلة، وكل مقبس يغذي الذي بعده. انفلت ${m.neutral ? 'سلك النيوترال' : 'السلك الذي فيه الكهرباء'} من خلف ${NAMES[m.at]}، فانقطع التيار عن كل ما بعده. مقبس الثلاجة نفسه سليم.${m.neutral ? ' ولهذا قد يضيء الفاحص في مقبس لا يعمل: الكهرباء تصل إليه، لكن طريق رجوعها مقطوع.' : ''}`, left: 'السلك المرتخي يسخن كلما عمل جهاز، وقد يذيب المقبس أو يشعل حريقًا خلفه.', safe: m.shocks ? 'لمستَ سلكًا فيه كهرباء' : 'فتحتَ مقبسًا قبل إكمال خطوات الأمان', craft: 'فتحتَ مقبسًا بعيدًا عن العطل', log: 'إصلاح مقبس أم يوسف' }); return; }
      for (;;) { const L = [!m.asked.includes('how') && ['اسألها: كيف انطفأت الثلاجة؟', 'how'], !m.asked.includes('touched') && ['اسألها: هل لمس أحد المقابس؟', 'touched'], [m.asked.length ? 'ابدأ الفحص' : 'انظر بنفسك أولًا', '']].filter(Boolean); if (L.length === 1) { if (told) G.tell('أم يوسف مستعجلة. أكمل عملك.'); told = true; break; } const q = await V.pick(L); if (V.dead || !q) break; m.ask(q); if (!await V.scene(q === 'how' ? [LINES.ask, LINES.how[m.at]] : LINES.touched)) return; }
      G.show(); G.tools(); if (m.asked.includes('how') && !m.fixed) guide();
    }
    /** موضع العين أمام المقبس، وأوسع إن خرج من الجدار. */
    const view = (id, out) => { const [[x, y, z], [p, q]] = SOCKETS[id], d = Math.min(0.62, Math.max(0.3, G.half(out ? 0.3 : 0.24))), s = out ? 0.062 : 0; return { x: x + p * d + q * s, y: y - (innerWidth < innerHeight ? d * 0.09 : 0.005), z: z + q * d - p * s, yaw: Math.atan2(p, q), pitch: 0, zone: id === 'shoe' ? 0 : 1 }; };
    const glide = out => { const f = G.focus; if (!f) return; const a2 = { x: f.x, y: f.y, z: f.z }, b = view(open, out); G.tween('glide', 1, 0.6, k => { for (const c of ['x', 'y', 'z']) f[c] = a2[c] + (b[c] - a2[c]) * k; }); };
    const spots = () => {
      const id = open, f = SOCKETS[id][1], out = m.out === id, c = SOCKETS[id][0];
      if (!out) { G.setSpots([{ id: 'hole', name: 'فتحة الكهرباء: الفاحص', at: kit().spot(id, 'live'), point: 1, hot: () => { const x = m.next(); return m.locked && x[1] === id && /الفاحص/.test(x[0]); }, go: () => probe(id) }, ...id !== AC && !m.fixed && !m.out ? unscrew('o' + id, pair(c, f, 0.068), spots, () => pull(id)) : []]); return; }
      if (id !== m.at || m.fixed) { G.setSpots([]); return; }
      const t = kit().spot(id, 'out'); G.setSpots([loose ? { id: 'term', name: 'برغي السلك: ضعه هنا', at: t, point: 1, hot: () => true, go: () => { if (G.busy) return; loose = false; G.setSpots([]); fix(); } } : { id: 'loose', name: 'السلك المنفلت: أمسكه', at: [t[0], t[1] - 0.03, t[2]], point: 1, hot: () => true, go: () => { loose = true; G.hand(1); sfx('screw'); G.tell('أمسكتَ السلك. ضعه في برغيه.', 5); spots(); } }]);
    };
    const tighten = id => unscrew('c' + id, pair(SOCKETS[id][0], SOCKETS[id][1]), () => G.setSpots(tighten(id)), () => { m.close(); sfx('lid'); spots(); G.show(); G.tools(); });
    function probe(id) {
      kit().trial(null); G.hand(0); const was = m.iso, lit = m.probe(id); kit().touch(id, lit); v.hold = 2.6; sfx(lit ? 'beep' : 'dull'); G.tell(m.iso !== was ? { 1: 'أضاء: الفاحص سليم.', 2: `${NAMES[id]}: لا كهرباء هنا، لا في الطور ولا المحايد.`, 3: 'أضاء من جديد: الفاحص ما زال سليمًا، والعمل آمن.' }[m.iso] : lit ? `${NAMES[id]}: السلك فيه كهرباء.${m.alive(id) ? '' : ' لكن المقبس لا يعمل، فسلك النيوترال مقطوع.'}` : `${NAMES[id]}: لا كهرباء فيه.`, 4); if (m.iso === 2 && was < 2) think('saad_dead'); else if (m.iso === 3 && was < 3) think('saad_safe', 'saad_07'); else if (lit && !m.br.socket && !m.locked) think('saad_live'); G.show(); G.tools();
    }
    function plug(id) {
      kit().touch(null); G.hand(4); const lit = m.plug(id); kit().trial(id, lit); v.hold = 3.2; sfx('lid'); if (lit) setTimeout(() => sfx('beep'), 160); G.tell(!m.fed(id === AC ? 'ac' : 'socket') ? 'القاطع مفصول، فلا تضيء اللمبة.' : lit ? `أضاءت: ${NAMES[id]} يعمل.` : `بقيت مطفأة: ${NAMES[id]} لا يعمل.`, 4);
      if (m.tested) { sfx('done'); think('saad_works'); } else if (m.edge && !said.has('steps') && !m.fixed) setTimeout(() => { if (!V.dead) isolate(); }, 2300); else if (!lit && m.fed() && !m.fixed) think('saad_y_dead'); G.show(); G.tools();
    }
    const pull = busy(async id => {
      const r = m.pull(id); if (r === 'busy') { G.tell('أعد المقبس الذي أخرجته أولًا.'); return; } if (r === 'shock') { v.shock(); return; }
      kit().trial(null); kit().touch(null); G.hand(1); sfx('screw'); G.setSpots([]); G.work(kit().spot(id, 'screw'), 0.7); await wait(700); if (V.dead) return; glide(true); G.tween('slide', 1, 0.9, k => kit().slide(id, k)); await wait(1000); if (V.dead) return;
      if (r === 'found') { think('saad_13'); G.tell(`${m.neutral ? 'السلك الأزرق (النيوترال)' : 'السلك البني (الكهرباء)'} الذاهب إلى المقبس التالي منفلت. ثبّته.`, 6); } else { think('saad_y_tight'); G.tell('الأسلاك كلها مشدودة هنا. أعد المقبس، وافتح الآخر.', 5); } spots(); G.show(); G.tools();
    });
    const fix = busy(async () => { G.hand(1); sfx('screw'); G.work(kit().spot(m.at, 'out'), 0.9); await wait(900); if (V.dead || !m.fix()) return; sfx('lid'); think('saad_firm'); G.tell('ثبّتَّ السلك في مكانه. أعد المقبس إلى الجدار.', 5); spots(); G.show(); G.tools(); });
    const shut = busy(async id => { G.hand(1); sfx('screw'); G.tween('slide', 0, 0.8, k => kit().slide(id, k)); glide(false); await wait(500); if (V.dead) return; G.work(kit().spot(id, 'screw'), 0.6); await wait(500); if (V.dead) return; G.tell('ثبّت برغيَي الغطاء بالمفك.'); G.setSpots(tighten(id)); G.show(); G.tools(); });
    function look(id) {
      if (!asked()) return; open = id; away = id; const k = kit(); k.plugs(id, false); if (id === AC && m.locked && m.iso === 0) think('saad_06');
      G.closeUp(view(id, m.out === id), { end: () => { loose = false; k.touch(null); k.trial(null); k.plugs(id, true); if (away === id) away = null; }, acts: () => m.out === id ? (id !== m.at || m.fixed ? [['أعد المقبس إلى العلبة', () => shut(id), true]] : []) : [['جرّب لمبة التجربة', () => plug(id), !m.locked && m.next()[1] === id && /لمبة التجربة/.test(m.next()[0])]] }); spots();
    }
    const board = () => { if (!asked()) return; v.board({ check: (b, up) => up ? { lock: 'القفل يمنع رفع القاطع. أزله أولًا.', out: b === 'socket' ? 'أعد المقبس إلى مكانه أولًا.' : 'المقبس خارج الجدار. افصل قاطع المقابس أولًا، أو أعد المقبس إلى مكانه.' }[m.blocks(b)] || '' : '', acts: () => m.locked ? [['أزل القفل', () => { if (m.out) { G.tell('أعد المقبس إلى مكانه أولًا.'); return; } m.lock(false); sfx('lid'); G.show(); }, !m.out && /^أزل/.test(m.next()[0])]] : !m.br.socket && !m.fixed ? [['ضع القفل', () => { m.lock(true); G.hand(2); sfx('lid'); G.tell('وضعت القفل. لن يرفع أحد القاطع وأنت تعمل.'); G.show(); }, true]] : [] }); };
    const flip = (k, name) => ({ at: () => v.world().P.POINTS[k], text: () => `${m.sw[name] ? 'أطفئ' : 'أشعل'} ${name === 'room' ? 'لمبة الغرفة' : 'لمبة المدخل'}`, go() { const was = m.tested; m.flip(name); m.tested = was; sfx('rocker', v.world().P.POINTS[k]); const g = v.world().W.dyn[k]; if (g) g.rotation[k === 'swRoom' ? 'z' : 'x'] = (m.sw[name] ? 1 : -1) * (k === 'swRoom' ? 0.12 : -0.12); if (m.sw[name] && !m.lit(name)) G.tell('لا تضيء. انظر إلى قاطع الإنارة.'); } });
    return {
      chat, calm: () => m.fixed ? 'near' : m.locked && m.iso === 3 ? 'safe' : 'look',
      steps(off) { const e = off || m.fixed; return [['اعرف منها ما حدث', off || m.asked.includes('how')], ['تتبّع المقابس حتى تحصر العطل', e || !!m.edge], ['افصل القاطع وتأكد من انعدام الكهرباء', e || !!m.out || m.iso === 3], ['أصلح السلك المنفلت', e], ['جرّب مقبس الثلاجة', off || m.stage === 'done']]; },
      hot(b) { const x = m.next(); return x[1] === 'board' && !m.locked && b === ({ 'الرئيسي': 'main', 'التسرب': 'rcd', 'المقابس': 'socket', 'المكيف': 'ac' })[(x[0].match(/الرئيسي|التسرب|المكيف|المقابس/) || [])[0]]; },
      inside: Q => ({
        ...Object.fromEntries(Object.entries(SOCKETS).map(([id, [, f]]) => [id, { f, big: 0.16, at: () => Q.POINTS[id], text: () => NAMES[id], go: () => look(id) }])), board: { f: [1, 0], at: () => Q.POINTS.board, text: () => 'افتح لوحة الكهرباء', go: board },
        swRoom: { f: [1, 0], ...flip('swRoom', 'room') }, swHall: { f: [0, -1], ...flip('swHall', 'hall') },
        cold: { f: [0, 1], big: 0.4, at: () => Q.POINTS.cold, text: () => 'افحص الثلاجة', go() { sfx('lid', Q.POINTS.cold); G.tell(m.lit('fridge') && m.br.socket ? 'الثلاجة تعمل وتبرّد.' : 'الثلاجة صامتة، ولمبتها مطفأة. لا تصلها كهرباء.'); } },
        telly: { f: [-1, 0], big: 0.5, at: () => Q.POINTS.telly, text: () => on && m.lit('tv') ? 'أطفئ التلفزيون' : 'شغّل التلفزيون', go() { on = !(on && m.lit('tv')); sfx('lid', Q.POINTS.telly); if (on && !m.lit('tv')) G.tell('لا يعمل. مقبسه لا تصله كهرباء.'); } },
      }),
      lamps: () => ({ hall: +m.lit('hall'), room: +m.lit('room'), tv: +(on && away !== 'tv' && m.out !== 'tv' && m.lit('tv')) }),
      tick(dt, w) { if (v.hold > 0 && (v.hold -= dt) <= 0) { w.kit.touch(null); w.kit.trial(null); } },
      tidy(w) { for (const id of Object.keys(SOCKETS)) { w.kit.slide(id, 0); w.kit.plugs(id, true); } w.kit.touch(null); w.kit.trial(null); for (const k of ['swRoom', 'swHall']) w.W.dyn[k].rotation.set(0, 0, 0); },
    };
  });
}
