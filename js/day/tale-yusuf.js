// سير مهمة أم يوسف: الثلاجة لا تعمل، والمقابس سلسلة. تتتبعها بلمبة التجربة، ثم تعزل وتفتح المقبس الذي انفلت سلكه. المنطق في yusuf.js.
import { sfx } from './audio.js';
import { any, wait } from './talk.js';
import { visit } from './visit.js';
import { CHAIN, Mission, NAMES } from './yusuf.js';
import { SOCKETS } from './nest.js';
const LINES = {
  ring: [[['سعد', 'ألو، السلام عليكم. معك سعد الكهربائي.', 'saad_call_a'], ['سعد', 'هلا والله. سعد معك، كيف أقدر أخدمك؟', 'saad_call_c']], ['أم يوسف', 'ألو سعد؟ الثلاجة طفت، والحليب بيخرب!', 'yusuf_call_1'], ['أم يوسف', 'أم ليلى عطتني رقمك. تقدر تجي الحين؟', 'yusuf_call_2'], ['سعد', 'ولا يهمك، بسيطة إن شاء الله.', 'saad_calm_f'], ['أم يوسف', 'بسرعة الله يخليك. بيتنا على نفس الشارع، بابه أصفر.', 'yusuf_call_3']],
  door: [['سعد', 'صباح الخير. أنا سعد، كلمتيني قبل شوي.', 'saad_hello_f'], ['أم يوسف', 'هلا سعد. ادخل ادخل، مستعجلة.', 'yusuf_door']],
  follow: ['أم يوسف', 'الثلاجة هنا في المطبخ.', 'yusuf_follow'],
  hello: [['سعد', 'وش المشكلة بالضبط؟', 'saad_what'], ['أم يوسف', 'الثلاجة فجأة سكتت، والحليب كله جوّا.', 'yusuf_01']],
  ask: ['سعد', 'طيب، كيف طفت؟', 'saad_02'],
  how: { shoe: ['أم يوسف', 'كل شي وقف! التلفزيون والخلاط والثلاجة. بس اللمبات شغّالة.', 'yusuf_02c'], tv: ['أم يوسف', 'الثلاجة وقفت، والخلاط بعد. بس التلفزيون شغّال.', 'yusuf_02b'], counter: ['أم يوسف', 'الثلاجة بس. الخلاط اشتغل قبل شوي.', 'yusuf_02a'] },
  touched: [['سعد', 'أحد لمس المقابس قبل ما تطفي؟', 'saad_y_touch'], ['أم يوسف', 'يوسف شدّ سلك الشاحن أمس بقوة. ما أدري إذا له علاقة.', 'yusuf_03'], ['سعد', 'ممكن. الشدّة ترخي السلك من ورا.', 'saad_y_loose']],
  worry: [['أم يوسف', 'خلصت يا سعد؟ عندي موعد بعد شوي.', 'yusuf_worry_1'], ['أم يوسف', 'كم باقي؟ الحليب بيخرب.', 'yusuf_worry_2'], ['أم يوسف', 'يوسف بيرجع من المدرسة الحين. خلصت؟', 'yusuf_worry_3']],
  calm: { look: ['سعد', 'لا تشيلين هم. لسى أفحص، وبلقى السبب.', 'saad_calm_look'], safe: ['سعد', 'اطمّني، فصلت الكهربا والشغل آمن.', 'saad_calm_safe'], near: ['سعد', 'أبشري، ما بقى إلا شوي.', 'saad_calm_near'] },
  relief: [['أم يوسف', 'طيب، بس بسرعة الله يعافيك.', 'yusuf_relief_1'], ['أم يوسف', 'زين. أهم شي السلامة.', 'yusuf_relief_2']],
  shock: [['أم يوسف', 'يا ساتر! صار لك شي؟', 'yusuf_shock'], ['سعد', 'أنا بخير. بنتبه أكثر من الحين.', 'saad_fine']],
  bye: ['أم يوسف', 'مع السلامة يا سعد. بقول للجارات عنك.', 'yusuf_bye'],
  end: [['سعد', 'شفتي؟ رجعت مثل أول.', 'saad_back_f'], ['أم يوسف', 'اشتغلت! يعطيك العافية، أنقذت الحليب.', 'yusuf_04'], [['سعد', 'العفو، هذا واجبنا. مع السلامة.', 'saad_15'], ['سعد', 'في أمان الله. وأي شي، دقّي علي.', 'saad_bye_f3']]],
};
const THINK = { saad_y_dead: 'هذا ميت. نرجع للي قبله.', saad_y_edge: 'العطل بين هذا وهذا.', saad_y_tight: 'الأسلاك هنا مشدودة.', saad_y_off: 'أول شي السلامة. بنزّل قاطع المقابس.', saad_06: 'بجرّب الفاحص على مقبس شغّال، عشان أتأكد إنه سليم.', saad_07: 'ما فيه كهربا. الحين أقدر أشتغل.', saad_08: 'أوه! السلك فيه كهربا. نسيت أنزّل القاطع.', saad_13: 'لقيته! هذا هو العطل.', saad_dead: 'تمام، ما فيه كهربا.', saad_safe: 'آمن الحين.', saad_firm: 'ثبّتناه زين. خلنا نجرّب.', saad_works: 'اشتغلت، الحمد لله!', saad_live: 'لا لا، لسى حي.' };
const AC = 'ac', FAULTS = CHAIN.slice(0, 3).flatMap(a => [false, true].map(n => [a, n, a + (n ? '-n' : '')]));

export function story(G) {
  const last = G.set.last?.yusuf, [a, n] = any(FAULTS.filter(f => f[2] !== last && f[2].replace('-n', '') !== last?.replace('-n', ''))), m = new Mission(a, n);
  return visit(G, { id: 'yusuf', who: 'أم يوسف', title: 'المقبس الميت', m, LINES, THINK, packed: 'في الحقيبة: لمبة التجربة، وفاحص كهرباء، ومفكات، وقفل للقاطع.', order: { step: 300 } }, v => {
    const { V } = v, { said, think } = V, kit = () => v.world().kit, busy = f => async (...a2) => { if (G.busy) return; G.busy = true; await f(...a2); if (!V.dead) G.busy = false; }; let on = true, away = null, open = null, told = false;
    /* كيف تتتبع العطل، قبل أن تبدأ */
    const guide = () => { if (said.has('guide')) return; said.add('guide'); G.open('<h2>كيف تتتبع العطل؟</h2><p>المقابس هنا موصولة واحدًا بعد الآخر: كل مقبس يأخذ الكهرباء من الذي قبله، ويعطي الذي بعده.</p><ul><li>ضع لمبة التجربة في مقبس الثلاجة. إن بقيت مطفأة فهو ميت.</li><li>ارجع إلى المقبس الذي قبله، وجرّبه.</li><li>حين تجد مقبسًا يعمل وبعده مقبس ميت، فالعطل بينهما.</li></ul>', [['فهمت', () => G.shut()]]); };
    const isolate = () => { if (said.has('steps') || !m.edge) return; said.add('steps'); const [p, q] = m.edge; G.leaveUp(); think('saad_y_edge'); G.open(`<h2>حصرت العطل</h2><p>${NAMES[p]} يعمل، و${NAMES[q]} لا يعمل. فالسلك انفلت خلف أحدهما.</p><p><b>قبل أن تفتح أي مقبس:</b></p><ul><li>افصل قاطع المقابس، وضع عليه القفل.</li><li>جرّب الفاحص على مقبس المكيف: يجب أن يضيء، لأن له قاطعًا وحده.</li><li>افحص المقبس الذي ستفتحه: يجب ألا يضيء.</li><li>أعد تجربته على مقبس المكيف، لتتأكد أنه لم يتعطل.</li></ul>`, [['فهمت', () => { G.shut(); think('saad_y_off'); }]]); };
    const asked = () => m.asked.includes('how') || (G.tell('اسأل أم يوسف أولًا: كيف طفت الثلاجة؟'), false);
    async function chat() {
      if (m.stage === 'done') { await v.finish({ title: 'أصلحتَ مقبس أم يوسف', why: `المقابس سلسلة، وكل مقبس يغذي الذي بعده. انفلت ${m.neutral ? 'سلك النيوترال' : 'السلك الذي فيه الكهرباء'} من خلف ${NAMES[m.at]}، فانقطع التيار عن كل ما بعده. مقبس الثلاجة نفسه سليم.${m.neutral ? ' ولهذا قد يضيء الفاحص في مقبس لا يعمل: الكهرباء تصل إليه، لكن طريق رجوعها مقطوع.' : ''}`, left: 'السلك المرتخي يسخن كلما عمل جهاز، وقد يذيب المقبس أو يشعل حريقًا خلفه.', safe: m.shocks ? 'لمستَ سلكًا فيه كهرباء' : 'فتحتَ مقبسًا قبل إكمال خطوات الأمان', craft: 'فتحتَ مقبسًا بعيدًا عن العطل', log: 'إصلاح مقبس أم يوسف' }); return; }
      for (;;) { const L = [!m.asked.includes('how') && ['اسألها: كيف طفت الثلاجة؟', 'how'], !m.asked.includes('touched') && ['اسألها: هل لمس أحد المقابس؟', 'touched'], [m.asked.length ? 'ابدأ الفحص' : 'انظر بنفسك أولًا', '']].filter(Boolean); if (L.length === 1) { if (told) G.tell('أم يوسف مستعجلة. أكمل عملك.'); told = true; break; } const q = await V.pick(L); if (V.dead || !q) break; m.ask(q); if (!await V.scene(q === 'how' ? [LINES.ask, LINES.how[m.at]] : LINES.touched)) return; }
      G.show(); G.tools(); if (m.asked.includes('how') && !m.fixed) guide();
    }
    /** موضع العين أمام المقبس، وأوسع إن خرج من الجدار. */
    const view = (id, out) => { const [[x, y, z], [p, q]] = SOCKETS[id], d = Math.min(0.62, Math.max(0.3, G.half(out ? 0.3 : 0.24))), s = out ? 0.062 : 0; return { x: x + p * d + q * s, y: y - (innerWidth < innerHeight ? d * 0.09 : 0.005), z: z + q * d - p * s, yaw: Math.atan2(p, q), pitch: 0, zone: id === 'shoe' ? 0 : 1 }; };
    const glide = out => { const f = G.focus; if (!f) return; const a2 = { x: f.x, y: f.y, z: f.z }, b = view(open, out); G.tween('glide', 1, 0.6, k => { for (const c of ['x', 'y', 'z']) f[c] = a2[c] + (b[c] - a2[c]) * k; }); };
    const spots = () => { const id = open; G.setSpots(m.out === id ? [] : [{ id: 'hole', name: 'فتحة الكهرباء: الفاحص', at: kit().spot(id, 'live'), point: 1, hot: () => { const x = m.next(); return m.locked && x[1] === id && /الفاحص/.test(x[0]); }, go: () => probe(id) }]); };
    function probe(id) {
      kit().trial(null); G.hand(0); const was = m.iso, lit = m.probe(id); kit().touch(id, lit); v.hold = 2.6; sfx(lit ? 'beep' : 'dull'); G.tell(m.iso !== was ? { 1: 'أضاء: الفاحص سليم.', 2: `${NAMES[id]}: لا كهرباء هنا.`, 3: 'أضاء من جديد: الفاحص ما زال سليمًا، والعمل آمن.' }[m.iso] : lit ? `${NAMES[id]}: السلك فيه كهرباء.${m.alive(id) ? '' : ' لكن المقبس لا يعمل، فسلك النيوترال مقطوع.'}` : `${NAMES[id]}: لا كهرباء فيه.`, 4); if (m.iso === 2 && was < 2) think('saad_dead'); else if (m.iso === 3 && was < 3) think('saad_safe', 'saad_07'); else if (lit && !m.br.socket && !m.locked) think('saad_live'); G.show(); G.tools();
    }
    function plug(id) {
      kit().touch(null); G.hand(4); const lit = m.plug(id); kit().trial(id, lit); v.hold = 3.2; sfx('lid'); if (lit) setTimeout(() => sfx('beep'), 160); G.tell(!m.fed(id === AC ? 'ac' : 'socket') ? 'القاطع مفصول، فلا تضيء اللمبة.' : lit ? `أضاءت: ${NAMES[id]} يعمل.` : `بقيت مطفأة: ${NAMES[id]} لا يعمل.`, 4);
      if (m.tested) { sfx('done'); think('saad_works'); } else if (m.edge && !said.has('steps') && !m.fixed) setTimeout(() => { if (!V.dead) isolate(); }, 2300); else if (!lit && m.fed() && !m.fixed) think('saad_y_dead'); G.show(); G.tools();
    }
    const pull = busy(async id => {
      const r = m.pull(id); if (r === 'busy') { G.tell('أعد المقبس الذي أخرجته أولًا.'); return; } if (r === 'shock') { v.shock(); return; }
      kit().trial(null); kit().touch(null); G.hand(1); sfx('screw'); G.setSpots([]); G.work(kit().spot(id, 'screw'), 0.7); await wait(700); if (V.dead) return; glide(true); G.tween('slide', 1, 0.9, k => kit().slide(id, k)); await wait(1000); if (V.dead) return;
      if (r === 'found') { think('saad_13'); G.tell(`${m.neutral ? 'السلك الأزرق (النيوترال)' : 'السلك البني (الكهرباء)'} الذاهب إلى المقبس التالي منفلت. ثبّته.`, 6); } else { think('saad_y_tight'); G.tell('الأسلاك كلها مشدودة هنا. أعد المقبس، وافتح الآخر.', 5); } G.show(); G.tools();
    });
    const fix = busy(async () => { G.hand(1); sfx('screw'); G.work(kit().spot(m.at, 'out'), 0.9); await wait(900); if (V.dead || !m.fix()) return; sfx('lid'); think('saad_firm'); G.tell('ثبّتَّ السلك في مكانه. أعد المقبس إلى الجدار.', 5); G.show(); G.tools(); });
    const shut = busy(async id => { G.hand(1); sfx('screw'); G.tween('slide', 0, 0.8, k => kit().slide(id, k)); glide(false); await wait(500); if (V.dead) return; G.work(kit().spot(id, 'screw'), 0.6); await wait(500); if (V.dead) return; m.close(); sfx('lid'); spots(); G.show(); G.tools(); });
    function look(id) {
      if (!asked()) return; open = id; away = id; const k = kit(); k.plugs(id, false); if (id === AC && m.locked && m.iso === 0) think('saad_06');
      G.closeUp(view(id, m.out === id), { end: () => { k.touch(null); k.trial(null); k.plugs(id, true); if (away === id) away = null; }, acts: () => m.out === id ? [id === m.at && !m.fixed && ['ثبّت السلك', fix, true], ['أعد المقبس', () => shut(id), id !== m.at || m.fixed]].filter(Boolean) : [['جرّب لمبة التجربة', () => plug(id), !m.locked && m.next()[1] === id && /لمبة التجربة/.test(m.next()[0])], id !== AC && !m.fixed && ['أخرج المقبس', () => pull(id), m.proved(id) && !m.out]].filter(Boolean) }); spots();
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
