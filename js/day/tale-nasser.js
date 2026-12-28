// سير مهمة أبي ناصر: درج العمارة ولمبته ومفتاحاها. تجرّب المفتاحين، ثم تعزل وتفتح المفتاح الذي رُكّب خطأً، وتنقل أسلاكه بيدك. المنطق في stairs.js.
import { pair, screwer } from './manual.js';
import { sfx } from './audio.js';
import { any, wait } from './talk.js';
import { visit } from './visit.js';
import { Mission, NAMES, TERM } from './stairs.js';
import { SOCKETS, SWITCHES } from './stair.js';
const LINES = {
  ring: [[['سعد', 'مرحبًا، السلام عليكم. معك سعد الكهربائي.', 'saad_call_a'], ['سعد', 'أهلًا وسهلًا. معك سعد، كيف أخدمك؟', 'saad_call_c']], ['أبو ناصر', 'مرحبًا، المهندس سعد؟ أنا أبو ناصر، بوّاب عمارة السلم.', 'nasser_call_1'], ['أبو ناصر', 'ضوء الدرج يحيّرنا. يضيء حينًا، ولا يضيء حينًا.', 'nasser_call_2'], ['سعد', 'لا تقلق يا عم أبا ناصر. أنا قادم الآن.', 'saad_n_coming'], ['أبو ناصر', 'العمارة البرتقالية العالية، بجانب بيتك. أنا في انتظارك.', 'nasser_call_3']],
  door: [['سعد', 'السلام عليكم. أنا سعد الكهربائي.', 'saad_n_hello'], ['أبو ناصر', 'أهلًا أهلًا! تفضّل يا بني، وانتبه للدرجة.', 'nasser_door']],
  follow: ['أبو ناصر', 'تعال أُرِك المفتاح.', 'nasser_follow'],
  hello: [['سعد', 'ما المشكلة بالضبط؟', 'saad_what'], ['أبو ناصر', 'يصعد الناس في الظلام، وقد تعثّر العم حسن أمس.', 'nasser_01']],
  how: [['سعد', 'حسنًا، كيف يحدث ذلك بالضبط؟ من الأسفل أم من الأعلى؟', 'saad_n_ask'], ['أبو ناصر', 'أضغط من هنا فيضيء مرة. ثم يضغط أحد من الأعلى، فلا يحدث شيء.', 'nasser_02']],
  who: { down: [['سعد', 'هل غيّر أحد شيئًا قبل أن يتعطل؟', 'saad_n_who'], ['أبو ناصر', 'انكسر المفتاح السفلي، فركّب ابن البقّال واحدًا جديدًا.', 'nasser_03a'], ['سعد', 'ربما وضع سلكًا مكان سلك.', 'saad_n_swap']], up: [['سعد', 'هل غيّر أحد شيئًا قبل أن يتعطل؟', 'saad_n_who'], ['أبو ناصر', 'انكسر المفتاح العلوي، فركّب ابن البقّال واحدًا جديدًا.', 'nasser_03b'], ['سعد', 'ربما وضع سلكًا مكان سلك.', 'saad_n_swap']] },
  worry: [['أبو ناصر', 'ما الأخبار يا بني؟ السكان يسألون.', 'nasser_worry_1'], ['أبو ناصر', 'هل تريد كوب شاي، أم انتهيت؟', 'nasser_worry_2'], ['أبو ناصر', 'احذر من الكهرباء يا سعد.', 'nasser_worry_3']],
  calm: { look: ['سعد', 'لا تقلق. ما زلت أفحص، وسأجد السبب.', 'saad_calm_look'], safe: ['سعد', 'اطمئن، فصلت الكهرباء والعمل آمن.', 'saad_calm_safe'], near: ['سعد', 'أبشر، لم يبق إلا القليل.', 'saad_calm_near'] },
  relief: [['أبو ناصر', 'على مهلك يا بني.', 'nasser_relief_1'], ['أبو ناصر', 'حفظك الله.', 'nasser_relief_2']],
  shock: [['أبو ناصر', 'يا إلهي! هل أنت بخير يا بني؟', 'nasser_shock'], ['سعد', 'أنا بخير. سأنتبه أكثر من الآن.', 'saad_fine']],
  bye: ['أبو ناصر', 'مع السلامة يا مهندس. سأخبر الحي كله عنك.', 'nasser_bye'],
  end: [['سعد', 'أضئها من الأسفل، وأطفئها من الأعلى. جرّب.', 'saad_n_end'], ['أبو ناصر', 'بارك الله فيك! صار الدرج كالنهار.', 'nasser_04'], ['سعد', 'العفو، هذا واجبنا. مع السلامة.', 'saad_15']],
};
const THINK = { saad_n_odd: 'غريب. ضغطت، ولم يتغير شيء.', saad_n_com: 'على البرغي المشترك سلك خاطئ.', saad_n_ok: 'أسلاك هذا المفتاح صحيحة.', saad_n_both: 'تعمل من الأسفل ومن الأعلى. ممتاز!', saad_n_again: 'لم تنجح. سأعود وأفحص الأسلاك.', saad_07: 'لا كهرباء هنا. أستطيع أن أعمل الآن.', saad_08: 'أوه! في السلك كهرباء. نسيت أن أنزل القاطع.', saad_dead: 'حسنًا، لا كهرباء هنا.', saad_safe: 'المكان آمن الآن.', saad_firm: 'ثبّتناه جيدًا. لنجرّب.', saad_live: 'لا، ما زالت فيه كهرباء.' };
const WIRE = { F: 'السلك البني القادم من القاطع', S: 'السلك البني الذاهب إلى اللمبة', a: 'السلك الأسود الواصل بين المفتاحين', b: 'السلك الرمادي الواصل بين المفتاحين' }, SCREW = { C: 'المشترك', 1: 'الطرف 1', 2: 'الطرف 2' }, FAULTS = ['down', 'up'].flatMap(a => ['1', '2'].map(t => [a, t, a + t]));
/** مخطط المفتاحين الصحيح: خط الكهرباء من القاطع إلى اللمبة، وذراعا المفتاحين كما هما الآن، والنيوترال أزرق. */
export function scheme(pos) {
  const lit = pos.down === pos.up, y = p => p ? 92 : 44, hot = '#ff8a1e', cold = '#9fb2c6', w = (d, c, k = 4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"/>`, dot = (x, q, c = '#fff') => `<circle cx="${x}" cy="${q}" r="5" fill="${c}"/>`, t = (x, q, s, z = 12) => `<text x="${x}" y="${q}" font-size="${z}" fill="#fff" text-anchor="middle">${s}</text>`;
  return `<svg class="dyplan" viewBox="0 0 420 176" role="img" aria-label="مخطط مفتاحين يتحكمان في لمبة واحدة"><rect width="420" height="176" rx="12" fill="#12263f"/>${w('M30 68H84', hot)}${w(`M84 68L128 ${y(pos.down)}`, hot, 5)}${w('M128 44H262', pos.down === 0 ? hot : cold)}${w('M128 92H262', pos.down === 1 ? hot : cold)}${w(`M306 68L262 ${y(pos.up)}`, lit ? hot : cold, 5)}${w('M306 68H360', lit ? hot : cold)}${w('M374 82V140H30', '#4d9bff')}<circle cx="374" cy="68" r="14" fill="${lit ? '#ffd76b' : '#33475f'}" stroke="#fff" stroke-width="2"/>${[[84, 68], [128, 44], [128, 92], [262, 44], [262, 92], [306, 68]].map(p => dot(...p)).join('')}${t(74, 102, 'المشترك')}${t(316, 102, 'المشترك')}${t(128, 35, '1')}${t(128, 112, '2')}${t(262, 35, '1')}${t(262, 112, '2')}${t(38, 54, 'القاطع')}${t(374, 42, 'اللمبة')}${t(106, 14, 'المفتاح السفلي', 13)}${t(290, 14, 'المفتاح العلوي', 13)}${t(195, 160, 'النيوترال')}${t(195, 66, 'سلكان بين المفتاحين')}</svg>`;
}
export function story(G) {
  const last = G.set.last?.nasser, [a, t] = any(FAULTS.filter(f => f[2] !== last)), m = new Mission(a, t);
  return visit(G, { id: 'nasser', who: 'أبو ناصر', names: { acc: 'أبا ناصر', gen: 'أبي ناصر', home: 'عمارة السلم' }, title: 'درج بلا نور', m, LINES, THINK, packed: 'في الحقيبة: فاحص كهرباء، ومفكات، وقفل للقاطع.', order: { step: 480 } }, v => {
    const { V } = v, { said, think } = V, kit = () => v.world().kit, busy = f => async (...q) => { if (G.busy) return; G.busy = true; await f(...q); if (!V.dead) G.busy = false; }; let told = false, held = null;
    const asked = () => m.asked.includes('how') || (G.tell('اسأل أبا ناصر أولًا: كيف يحدث العطل؟'), false);
    /* كيف يعمل المفتاحان، قبل أن تبدأ */
    const guide = () => { if (said.has('guide')) return; said.add('guide'); let p = { down: 0, up: 1 }; const show = () => G.open(`<h2>مفتاحان للمبة واحدة</h2>${scheme(p)}<p>كل مفتاح يحوّل الكهرباء من سلك إلى سلك. تضيء اللمبة حين يلتقي المفتاحان على السلك نفسه، <b>فتتغير مع كل ضغطة</b>، من تحت أو من فوق.</p>`, [['اضغط السفلي', () => { p = { ...p, down: p.down ^ 1 }; sfx('rocker'); show(); }], ['اضغط العلوي', () => { p = { ...p, up: p.up ^ 1 }; sfx('rocker'); show(); }], ['فهمت. أجرّب مفتاحي الدرج', () => G.shut()]]); show(); };
    const found = () => { if (said.has('found') || !m.known) return; said.add('found'); const S = [['0', '0'], ['0', '1'], ['1', '0'], ['1', '1']].map(k => m.seen[k.join('')]), n = S.filter(x => x !== undefined).length; G.leaveUp(); G.open(`<h2>عرفت نوع العطل</h2><p>جرّبتَ ${n} من 4 أوضاع للمفتاحين، وضغطتَ مرةً ولم تتغير اللمبة. لو كان التوصيل صحيحًا لتغيّرت مع كل ضغطة.</p><p>فاللمبة سليمة، والمشكلة في سلك وُضع على برغي غير برغيه خلف أحد المفتاحين.</p>${scheme(m.pos)}<p>هذا هو التوصيل الصحيح. اسأل أبا ناصر: أيّ المفتاحين تغيّر؟</p>`, [['فهمت', () => G.shut()]]); };
    const isolate = () => { if (said.has('steps')) return; said.add('steps'); G.open('<h2>قبل أن تفتح المفتاح</h2><ul><li>افصل قاطع إنارة الدرج، وضع عليه القفل.</li><li>جرّب الفاحص على المقبس: يجب أن يضيء، لأنه على قاطع آخر.</li><li>أخرج المفتاح، وافحص براغيه الثلاثة: يجب ألا يضيء.</li><li>أعد تجربته على المقبس، لتتأكد أنه لم يتعطل.</li></ul><p>في الطابق العلوي مقبس أيضًا، على القاطع نفسه.</p>', [['فهمت', () => G.shut()]]); };
    async function chat() {
      if (m.stage === 'done') { await v.finish({ title: 'نوّرتَ درج العمارة', why: `${NAMES[m.at]} رُكّب وفي برغيه المشترك سلك غير سلكه. فكانت اللمبة تضيء في وضع واحد من أربعة. نقلتَ ${m.at === 'down' ? 'السلك القادم من القاطع' : 'السلك الذاهب إلى اللمبة'} إلى المشترك، فصارت تتغير مع كل ضغطة. وتبديل السلكين الآخرين بينهما لا يضر.`, left: 'يصعد الناس درجًا مظلمًا، والسقوط على الدرج من أكثر حوادث البيوت. وقد يفتح المفتاح من لا يعرف، فيلمس سلكًا فيه كهرباء.', safe: m.shocks ? 'لمستَ سلكًا فيه كهرباء' : 'عملتَ قبل إكمال خطوات الأمان', craft: m.wrong ? 'أعدتَ الكهرباء والتوصيل ما زال خاطئًا' : 'فتحتَ المفتاح السليم أولًا', log: 'إصلاح درج العمارة' }); return; }
      for (;;) { const L = [!m.asked.includes('how') && ['اسأله: كيف يحدث العطل؟', 'how'], m.known && !m.asked.includes('who') && ['اسأله: هل غيّر أحد شيئًا؟', 'who'], [m.asked.length ? 'أكمل العمل' : 'انظر بنفسك أولًا', '']].filter(Boolean); if (L.length === 1) { if (told) G.tell('أبو ناصر ينتظر. أكمل عملك.'); told = true; break; } const q = await V.pick(L); if (V.dead || !q) break; m.ask(q); if (!await V.scene(q === 'how' ? LINES.how : LINES.who[m.at])) return; if (q === 'who') { isolate(); break; } }
      G.show(); G.tools(); if (m.asked.includes('how') && !m.known) guide();
    }
    const press = id => {
      if (m.out === id) { G.tell('المفتاح خارج مكانه.'); return; } const at = v.world().P.POINTS[id], was = m.tested, wrong = m.wrong, turn = m.press(id); sfx('rocker', at); if (!m.fed()) { G.tell('القاطع مفصول، فلا تضيء اللمبة.'); return; }
      G.tell(turn ? m.lit() ? 'أضاءت.' : 'انطفأت.' : `لم يتغير شيء. بقيت ${m.lit() ? 'مضيئة' : 'مطفأة'}.`, 2.4); if (m.tested && !was) { sfx('done'); think('saad_n_both'); } else if (m.wrong > wrong) { said.delete('saad_n_again'); think('saad_n_again'); } else if (!turn && !m.opened.length) think('saad_n_odd'); if (m.known && !said.has('found')) setTimeout(() => { if (!V.dead) found(); }, 1900); G.show(); G.tools();
    };
    /** موضع العين أمام القطعة، وإلى جانبها حين يخرج المفتاح ويظهر ظهره. */
    const view = (id, out) => { const [[x, y, z]] = SWITCHES[id] || SOCKETS[id], d = Math.min(0.6, Math.max(0.24, G.half(out ? 0.21 : 0.24))), tall = innerWidth < innerHeight; return { x: x + (out ? 0.088 : 0), y: y - (tall ? out ? 0.026 : d * 0.1 : 0.004), z: z + d + (out ? 0.05 : 0), yaw: 0, pitch: 0, zone: 1 }; };
    let open = null; const glide = out => { const f = G.focus; if (!f) return; const p = { x: f.x, y: f.y, z: f.z }, b = view(open, out); G.tween('glide', 1, 0.6, k => { for (const c of ['x', 'y', 'z']) f[c] = p[c] + (b[c] - p[c]) * k; }); };
    const unscrew = screwer(G); let bench = null;
    const cover = id => { const [[x, y, z]] = SWITCHES[id]; return pair([x, y, z + 0.015], [0, 1]); };
    const spots = () => {
      const id = open; if (SOCKETS[id]) { G.setSpots([{ id: 'hole', name: 'فتحة الكهرباء: الفاحص', at: kit().spot(id, 'live'), point: 1, hot: () => /المقبس/.test(m.next()[0]), go: () => prove(id) }]); return; }
      if (m.out !== id) { G.setSpots(!m.out ? unscrew('o' + id, cover(id), spots, () => pull(id)) : []); return; }
      const own = { down: 'F', up: 'S' }[id], map = bench?.map || m.wires[id], loose = bench ? Object.values(m.wires[id]).filter(w => !Object.values(bench.map).includes(w)) : [], [x, y, z] = kit().spot(id, 'C');
      G.setSpots([...TERM.map(k => ({ id: 't' + k, name: map[k] ? SCREW[k] : `${SCREW[k]} (فارغ)`, at: kit().spot(id, k), point: 1, under: 1, hot: () => m.proved(id) && (held ? !map[k] && (k !== 'C' || held === own) : !m.right(id) && !!map[k]), go: () => screw(k) })),
        ...loose.map((w, i) => ({ id: 'w' + w, name: `${w === held ? '✋ ' : ''}${WIRE[w]}`, at: [x - 0.075, y - i * 0.04, z], point: 1, hot: () => w === held, go: () => { held = w; G.tell(`أمسكتَ ${WIRE[w]}. المس البرغي الفارغ الذي تضعه فيه.`, 5); spots(); } }))]);
    };
    const tighten = id => unscrew('c' + id, cover(id), () => G.setSpots(tighten(id)), () => { m.close(); sfx('lid'); spots(); G.show(); G.tools(); });
    const prove = id => { G.hand(0); const was = m.iso, lit = m.prove(); kit().touch(id, lit); v.hold = 2.4; sfx(lit ? 'beep' : 'dull'); G.tell(m.iso !== was ? { 1: 'أضاء: الفاحص سليم.', 3: 'أضاء من جديد: الفاحص ما زال سليمًا، والعمل آمن.' }[m.iso] : lit ? 'المقبس فيه كهرباء.' : 'لا كهرباء في المقبس. انظر إلى قاطعه.', 4); if (m.iso === 3 && was < 3) think('saad_safe', 'saad_07'); G.show(); G.tools(); };
    /** يمرّ بالفاحص على البراغي الثلاثة. */
    const probe = busy(async () => { const id = open; G.hand(0); G.setSpots([]); const r = m.probe(id); for (let i = 0; i < 3; i++) { kit().touch(id, r[i], TERM[i]); sfx(r[i] ? 'beep' : 'dull'); await wait(750); if (V.dead) return; } kit().touch(null); const hot = r.some(Boolean); G.tell(hot ? 'انتبه: في أحد الأسلاك كهرباء.' : m.dead.has(id) ? 'البراغي الثلاثة بلا كهرباء.' : 'لا كهرباء. لكنك لم تتأكد بعد أن الفاحص سليم.', 4); if (!hot && m.dead.has(id)) think('saad_dead'); spots(); G.show(); G.tools(); });
    /** برغي عليه سلك: يُفك السلك. برغي فارغ: يوضع فيه السلك الذي في يدك. */
    function screw(k) {
      const id = open; if (!m.proved(id) && !said.has('warn')) { said.add('warn'); G.tell('لم تكمل فحص الأمان. افحص البراغي أولًا، ثم جرّب الفاحص على المقبس.', 5); return; }
      G.hand(1); const map = bench?.map || m.wires[id];
      if (map[k]) {
        if (m.loosen() === 'shock') { v.shock(); G.tell('السلك فيه كهرباء! افصل قاطع إنارة الدرج، وضع القفل، ثم افحص قبل أن تلمس.', 6); return; }
        bench ||= { id, map: { ...m.wires[id] } }; kit().bench = bench; held = bench.map[k]; bench.map[k] = null; sfx('screw'); G.work(kit().spot(id, k), 0.6); G.tell(`فككتَ ${WIRE[held]}. المس البرغي الفارغ الذي تضعه فيه، أو فك سلكًا آخر أولًا.`, 6); spots(); return;
      }
      if (!held) { G.tell('المس السلك المفكوك أولًا لتمسكه.'); return; }
      const w = held; bench.map[k] = w; held = null; sfx('screw'); G.work(kit().spot(id, k), 0.8);
      if (TERM.every(t => bench.map[t])) { m.rewire(bench.map); bench = null; kit().bench = null; if (m.right(id)) think('saad_firm'); G.tell('ثبّتَّ الأسلاك كلها.', 4); } else { held = Object.values(m.wires[id]).find(x => !Object.values(bench.map).includes(x)); G.tell(`${WIRE[w]} في مكانه. بقي ${WIRE[held]}.`, 5); }
      spots(); G.show(); G.tools();
    }
    const pull = busy(async id => {
      const r = m.pull(id); if (r === 'busy') { G.tell('أعد المفتاح الآخر إلى مكانه أولًا.'); return; } if (r === 'shock') { v.shock(); return; }
      kit().touch(null); G.hand(1); sfx('screw'); G.setSpots([]); G.work(kit().spot(id, 'screw'), 0.7); await wait(700); if (V.dead) return; glide(true); G.tween('slide', 1, 0.9, k => kit().slide(id, k)); await wait(1000); if (V.dead) return;
      if (r === 'found') { think('saad_n_com'); G.tell(m.dead.has(id) ? 'على البرغي المشترك سلك غير سلكه.' : 'على المشترك سلك غير سلكه. افحص البراغي قبل لمسها.', 6); } else { think('saad_n_ok'); G.tell('الأسلاك صحيحة هنا. أعد المفتاح، وافتح الآخر.', 5); } spots(); G.show(); G.tools();
    });
    const shut = busy(async id => { if (bench) return; held = null; G.hand(1); sfx('screw'); G.setSpots([]); G.tween('slide', 0, 0.8, k => kit().slide(id, k)); glide(false); await wait(500); if (V.dead) return; G.work(kit().spot(id, 'screw'), 0.6); await wait(500); if (V.dead) return; G.tell('ثبّت برغيَي الغطاء بالمفك.'); G.setSpots(tighten(id)); G.show(); G.tools(); });
    const look = id => { if (!asked()) return; open = id; held = null; G.closeUp(view(id, m.out === id), { end: () => { kit().touch(null); held = null; }, acts: () => SOCKETS[id] ? [] : m.out === id ? [!m.proved(id) && !m.dead.has(id) && ['افحص البراغي بالفاحص', probe, m.iso > 0], ['المخطط', () => G.open(`<h2>التوصيل الصحيح</h2>${scheme(m.pos)}<p>${id === 'down' ? 'السلك القادم من القاطع' : 'السلك الذاهب إلى اللمبة'} مكانه البرغي المشترك. والسلكان الأسود والرمادي على الطرفين، بأي ترتيب.</p>`, [['رجوع', () => G.shut()]])], !bench && ['أعد المفتاح إلى العلبة', () => shut(id), m.right(id)]].filter(Boolean) : [] }); spots(); };
    const board = () => { if (!asked()) return; v.board({ check: (b, up) => up ? { lock: 'القفل يمنع رفع القاطع. أزله أولًا.', out: b === 'light' ? 'أعد المفتاح إلى مكانه أولًا.' : 'المفتاح خارج الجدار. افصل قاطع إنارة الدرج أولًا، أو أعد المفتاح إلى مكانه.' }[m.blocks(b)] || '' : '', acts: () => m.locked ? [['أزل القفل', () => { if (m.out) { G.tell('أعد المفتاح إلى مكانه أولًا.'); return; } m.lock(false); sfx('lid'); G.show(); }, !m.out && /^أزل/.test(m.next()[0])]] : !m.br.light && !m.fixed ? [['ضع القفل', () => { m.lock(true); G.hand(2); sfx('lid'); G.tell('وضعت القفل. لن يرفع أحد القاطع وأنت تعمل.'); G.show(); }, true]] : [] }); };
    const change = id => { const main = { text: () => `اضغط ${NAMES[id]}`, go: () => press(id) }, work = { text: () => m.out === id ? 'أكمل العمل على المفتاح' : `افتح ${NAMES[id]}`, go: () => look(id) }, first = () => m.out === id || (m.known && !m.fixed && !m.fed()); return { f: [0, 1], big: 0.14, at: () => v.world().P.POINTS[id], text: () => (first() ? work : main).text(), go: () => (first() ? work : main).go(), alt: () => m.out !== id && m.known && !m.tested && (first() ? main : work) }; };
    const high = () => G.here === 'nasser' && v.world().P.floor(G.me.x, G.me.z) > 2, door = (k, s) => ({ f: k === 'flatA' ? [-1, 0] : [0, -1], big: 0.4, at: () => v.world().P.POINTS[k], text: () => 'اطرق باب الشقة', go() { sfx('bell', v.world().P.POINTS[k]); setTimeout(() => { if (!V.dead) G.tell(s, 4); }, 1300); } });
    return {
      chat, calm: () => m.fixed ? 'near' : m.iso === 3 ? 'safe' : 'look',
      next() { const n = m.next(); return n[1] === 'sock' && high() ? [n[0], 'sock2'] : n; },
      steps(off) { const e = off || m.fixed; return [['اعرف منه ما يحدث', off || m.asked.includes('how')], ['جرّب المفتاحين، من تحت ومن فوق', e || m.known], ['اعرف أي المفتاحين تغيّر', e || m.asked.includes('who')], ['افصل القاطع وتأكد من انعدام الكهرباء', e || m.iso === 3], ['انقل السلك إلى البرغي المشترك', e], ['جرّب المفتاحين بعد الإصلاح', off || m.stage === 'done']]; },
      hot(b) { const x = m.next(); return x[1] === 'board' && !m.locked && b === ({ 'الرئيسي': 'main', 'التسرب': 'rcd', 'المقابس': 'socket', 'إنارة': 'light' })[(x[0].match(/الرئيسي|التسرب|المقابس|إنارة/) || [])[0]]; },
      inside: Q => ({
        down: change('down'), up: change('up'), board: { f: [1, 0], at: () => Q.POINTS.board, text: () => 'افتح لوحة الكهرباء', go: board }, ...Object.fromEntries(Object.keys(SOCKETS).map(k => [k, { f: [0, 1], big: 0.16, at: () => Q.POINTS[k], text: () => 'المقبس', go: () => look(k) }])),
        radio: { f: [0, 1], big: 0.2, at: () => Q.POINTS.radio, text: () => 'المذياع', go: () => G.tell('مذياع أبي ناصر القديم. رفيقه في الليل.') }, flatA: door('flatA', 'لا أحد يرد. في هذا الوقت الناس في أعمالهم.'), flatB: door('flatB', 'صوت من الداخل: «النور عاد؟» قل لهم: قريبًا.'),
      }),
      lamps: () => ({ hall: +m.lit('lobby'), room: +m.lit(), tv: 0 }),
      tick(dt, w) { if (v.hold > 0 && (v.hold -= dt) <= 0) w.kit.touch(null); w.kit.bench = null; },
      tidy(w) { for (const id of Object.keys(SWITCHES)) w.kit.slide(id, 0); w.kit.touch(null); },
    };
  });
}
