// أحكام اللعبتين: ماذا يحدث فعلًا مع التوصيل الذي اختاره اللاعب. بلا رسم، ليسهل اختبارها.

/** المقبس: at = أي سلك (L أو N أو E) دخل كل طرف {L, N, E}، وقد يكون فارغًا. */
export function socket(at) {
  const where = w => Object.keys(at).find(t => at[t] === w);
  if (!where('L') || !where('N')) return { kind: 'dead', title: 'لا يعمل', text: 'الدائرة تحتاج سلكين: الطور يأتي بالكهرباء، والمحايد يعيدها.' };
  if (at.E === 'L') return { kind: 'shock', title: 'هيكل الجهاز مكهرب', text: 'سلك الطور في طرف الأرضي، فصار جسم أي جهاز معدني تصله هنا على جهد الشبكة. من يلمسه يُصعق.' };
  if (at.E === 'N') return { kind: 'trip', title: 'فصل قاطع التسرب', text: 'طرف الأرضي أخذ المحايد، فمر جزء من التيار في سلك الأرضي. قاطع التسرب رأى الفرق ففصل.' };
  if (!where('E')) return { kind: 'warn', title: 'يعمل بلا حماية', text: 'الجهاز يعمل، لكن لو انقطع سلك داخله ولمس الهيكل فلن يجد التيار طريقًا إلى الأرض إلا جسمك.' };
  if (at.L === 'N') return { kind: 'warn', title: 'يعمل، لكن القطبية معكوسة', text: 'مفتاح الجهاز وفيوزه صارا على المحايد، فيبقى داخله مكهربًا وهو مطفأ.' };
  return { kind: 'ok', title: 'توصيل صحيح', text: 'الطور في L، والمحايد في N، والأرضي في طرفه. ومن الأمام تراها معكوسة: المحايد يسار والطور يمين والأرضي فوق.' };
}

/** المفتاح واللمبة: wires = أزواج أطراف، من P وQ (طور ومحايد اللوحة) وS1 وS2 (المفتاح) وA وB (اللمبة). */
export function lamp(wires) {
  const solve = closed => {
    const up = {}, find = x => (up[x] ?? x) === x ? x : (up[x] = find(up[x])), join = (a, b) => { up[find(a)] = find(b); };
    for (const [a, b] of wires) join(a, b);
    if (closed) join('S1', 'S2');
    const P = find('P'), Q = find('Q'), A = find('A'), B = find('B');
    return { short: P === Q, lit: P !== Q && ((A === P && B === Q) || (A === Q && B === P)), shell: P !== Q && B === P, hot: P !== Q && (A === P || B === P) };
  };
  return { open: solve(false), closed: solve(true) };
}
export function lampVerdict(wires) {
  const { open, closed } = lamp(wires);
  if (open.short) return { kind: 'short', title: 'قصر!', text: 'وصلت الطور بالمحايد مباشرة بلا حمل، فمر تيار هائل وفصل القاطع.' };
  if (closed.short) return { kind: 'latent', title: 'قصر عند ضغط المفتاح!', text: 'المفتاح موصول بين الطور والمحايد مباشرة. حين ضُغط صنع طريقًا بلا حمل، فاندفع تيار هائل وفصل القاطع. المفتاح يوضع على التوالي مع اللمبة.' };
  if (!closed.lit) return { kind: 'dead', title: 'اللمبة لا تضيء', text: 'لا يوجد طريق كامل: من الطور إلى المفتاح، ثم اللمبة، ثم المحايد.' };
  if (open.lit) return { kind: 'warn', title: 'المفتاح لا يطفئ', text: 'اللمبة موصولة بالطور والمحايد مباشرة. يجب أن يمر الطور بالمفتاح قبلها.' };
  if (open.hot) return { kind: 'warn', title: 'المفتاح على المحايد', text: 'اللمبة تنطفئ لكنها تبقى مكهربة. من يغيرها وهي مطفأة قد يُصعق. ضع المفتاح على الطور.' };
  if (closed.shell) return { kind: 'warn', title: 'قلاووظ اللمبة مكهرب', text: 'تعمل، لكن الراجع من المفتاح دخل طرف N، فصار القلاووظ المعدني على الطور. الصحيح أن يذهب الطور إلى نقطة الوسط، أي الطرف L.' };
  return { kind: 'ok', title: 'توصيل صحيح', text: 'الطور إلى المفتاح، ومن المفتاح إلى اللمبة، ومن اللمبة إلى المحايد.' };
}

/** الدرج: at = أي سلك دخل كل طرف. a0 وb0 طرفا COM في المفتاحين السفلي والعلوي، وa1 a2 b1 b2 بقية أطرافهما، وm0..m3 أطراف الوسط.
 *  الأسلاك: L مصدر، وK إلى اللمبة، وT1 T2 من السفلي، وU1 U2 إلى العلوي (هي T نفسها إن لم يوجد وسط). */
export function stair(at, { a = 0, m = 0, b = 0 } = {}) {
  const up = {}, find = x => (up[x] ?? x) === x ? x : (up[x] = find(up[x])), join = (x, y) => { up[find(x)] = find(y); };
  for (const [t, c] of Object.entries(at)) join(t, c);
  join('a0', a ? 'a2' : 'a1'); join('b0', b ? 'b2' : 'b1');
  if ('m0' in at) { join('m0', m ? 'm3' : 'm2'); join('m1', m ? 'm2' : 'm3'); }
  const P = find('L'); return { lit: find('K') === P, live: ['T1', 'T2', 'U1', 'U2'].filter(c => find(c) === P) };
}
export function stairVerdict(at) {
  const mids = 'm0' in at ? [0, 1] : [0], all = [0, 1].flatMap(a => [0, 1].flatMap(b => mids.map(m => ({ a, b, m })))), lit = s => stair(at, s).lit;
  if (!all.some(lit)) return { kind: 'dead', title: 'اللمبة لا تضيء', text: 'لا يصل الطور إلى اللمبة في أي وضع. تتبّع الطريق: المصدر، ثم COM الأول، ثم سلكا الوصل، ثم COM الثاني، ثم اللمبة.' };
  const flips = k => all.every(s => lit(s) !== lit({ ...s, [k]: 1 - s[k] }));
  if (['a', 'b', ...(mids.length > 1 ? ['m'] : [])].every(flips)) return { kind: 'ok', title: 'توصيل صحيح', text: '' };
  if (at.a0 !== 'L' || at.b0 !== 'K') return { kind: 'warn', title: 'لا تستجيب من كل مكان', text: 'في بعض الأوضاع يتوقف أحد المفتاحين عن العمل. السبب أن سلك المصدر أو سلك اللمبة ليس في COM، وهو الطرف المشترك الذي يتنقل بين L1 وL2.' };
  return { kind: 'warn', title: 'مفتاح الوسط لا يعكس', text: 'كل زوج يجب أن يبقى معًا: سلكا المفتاح السفلي في 1 و2، وسلكا العلوي في 3 و4. حينها يعكس الوسط الطريق بينهما.' };
}
/** الجرس: الأسلاك نفسها كاللمبة، لكن المفتاح ضاغط يفصل عند رفع الإصبع. */
export function bellVerdict(wires) {
  const { open, closed } = lamp(wires);
  if (open.short) return { kind: 'short', title: 'قصر كهربائي!', text: 'الطور والمحايد التقيا مباشرة بلا حمل، ففصل القاطع.' };
  if (closed.short) return { kind: 'latent', title: 'قصر عند ضغط الجرس!', text: 'الضاغط موصول بين الطور والمحايد. حين ضُغط التقيا بلا حمل ففصل القاطع. الصحيح أن يكون الضاغط في طريق الطور إلى الجرس.' };
  if (!closed.lit) return { kind: 'dead', title: 'الجرس لا يرن', text: 'لا يوجد طريق كامل: من الطور إلى الضاغط، ثم الجرس، ثم المحايد.' };
  if (open.lit) return { kind: 'stuck', title: 'الجرس يرن دون توقف', text: 'الطور وصل إلى الجرس مباشرة دون أن يمر بالضاغط. قد يسخن ملفه ويحترق.' };
  if (open.hot) return { kind: 'warn', title: 'الجرس مكهرب وهو صامت', text: 'الضاغط على المحايد، فيبقى الطور داخل الجرس دائمًا. ومن يفتحه ليصلحه قد يُصعق.' };
  return { kind: 'ok', title: 'توصيل صحيح', text: '' };
}
/** المزدوج: d0 المشترك، وd1 وd2 مخرجا الزرين a وb. الأسلاك: L المصدر، وK اللمبة الأولى، وM الثانية. */
export function double(at, a, b) {
  const of = c => ['d0', 'd1', 'd2'].find(t => at[t] === c), on = new Set([of('L')]);
  for (let i = 0; i < 2; i++) { if (a && (on.has('d0') || on.has('d1'))) on.add('d0').add('d1'); if (b && (on.has('d0') || on.has('d2'))) on.add('d0').add('d2'); }
  return { k: on.has(of('K')), m: on.has(of('M')) };
}
export function doubleVerdict(at) {
  if (at.d0 === 'L') return { kind: 'ok', title: 'توصيل صحيح', text: '' };
  return { kind: 'warn', title: 'لمبة تعتمد على الزرين', text: `سلك المصدر في L1 للزر ${at.d1 === 'L' ? 'الأول' : 'الثاني'} بدل COM. فصارت لمبة تعمل بزر واحد، والأخرى لا تعمل إلا إذا ضغطت الزرين معًا. ضع البني في الطرف المشترك COM.` };
}
/** ثلاث لمبات متماثلة: A1 B1 وA2 B2 وA3 B3، بين P الطور وQ المحايد. out: اللمبة المفكوكة. تعيد شدة كل واحدة (1 كاملة، وتُسع عند ثلث الجهد). */
export function lampRow(wires, out = -1) {
  const up = {}, find = x => (up[x] ?? x) === x ? x : (up[x] = find(up[x])); for (const [a, b] of wires) up[find(a)] = find(b);
  const P = find('P'), Q = find('Q'), L = [['A1', 'B1'], ['A2', 'B2'], ['A3', 'B3']].map(p => p.map(find)), v = { [Q]: 0, [P]: 1 };
  if (P === Q) return { short: true, k: [0, 0, 0], up: [] };
  const live = L.filter((p, i) => i !== out && p[0] !== p[1]), free = [...new Set(live.flat())].filter(n => n !== P && n !== Q);
  for (let i = 0; i < 300; i++) for (const n of free) { const o = live.filter(p => p.includes(n)).map(p => v[p[0] === n ? p[1] : p[0]] ?? 0); v[n] = o.reduce((a, b) => a + b, 0) / o.length; }
  return { short: false, k: L.map(([a, b], i) => i === out || a === b ? 0 : Math.round(((v[a] ?? 0) - (v[b] ?? 0)) ** 2 * 100) / 100), up: L.map(([a, b]) => (v[a] ?? 0) >= (v[b] ?? 0)) };
}
const wrongWay = { kind: 'warn', title: 'القلاووظ مكهرب', text: 'تضيء، لكن الطور دخل طرف N في إحدى اللمبات، فصار قلاووظها المعدني على الطور. من يغيّرها قد يُصعق. البرتقالي مكانه L.' };
export function parallelVerdict(wires) {
  const r = lampRow(wires);
  if (r.short) return { kind: 'latent', title: 'قصر عند ضغط المفتاح!', text: 'اجتمع الطور والمحايد في الطرفين المتصلين نفسيهما، فالتقيا بلا حمل وفصل القاطع. البرتقاليان معًا في L، والأزرقان معًا في N.' };
  if (r.k.some(x => x < 0.9)) return { kind: 'dead', title: 'لا تضيء كلها كما يجب', text: 'لمبة أو أكثر لا يصلها الجهد كاملًا. البرتقاليان في L، والأزرقان في N.' };
  return r.up.every(Boolean) ? { kind: 'ok', title: 'توصيل صحيح', text: '' } : wrongWay;
}
export function seriesVerdict(wires) {
  const r = lampRow(wires);
  if (r.short) return { kind: 'latent', title: 'قصر عند ضغط المفتاح!', text: 'التقى الطور والمحايد بلا حمل، ففصل القاطع.' };
  if (r.k.every(x => x === 0)) return { kind: 'dead', title: 'لا تضيء', text: 'لا يوجد طريق كامل يمر باللمبات.' };
  if (r.k.some(x => x === 0)) return { kind: 'warn', title: 'لمبة خارج الطريق', text: 'بعض اللمبات لا يمر فيها تيار، لأن طرفيها على نقطة واحدة. في التوالي يدخل التيار الأولى، ثم يعبر البنفسجي إلى الثانية، ثم الأسود إلى الثالثة.' };
  return r.up.every(Boolean) ? { kind: 'ok', title: 'توصيل صحيح', text: '' } : wrongWay;
}
/** مفتاح السحب واللمبة: p0 المشترك، وp1 وp2 المخرجان، وA وB طرفا اللمبة. on: وضع المفتاح (إلى L1). الأسلاك: L مصدر، وK إلى اللمبة، وN محايد. */
export function pullState(at, on) {
  const of = c => ['p0', 'p1', 'p2'].find(t => at[t] === c), pair = ['p0', on ? 'p1' : 'p2'], hot = pair.includes(of('L')) && pair.includes(of('K1'));
  return { lit: hot && ((at.A === 'K2' && at.B === 'N') || (at.A === 'N' && at.B === 'K2')) };
}
export function pullVerdict(at) {
  if (!pullState(at, true).lit && !pullState(at, false).lit) return { kind: 'dead', title: 'اللمبة لا تضيء', text: 'السلكان في L1 وL2، والمفتاح لا يصل بينهما أبدًا، بل يصل COM بأحدهما. ضع البني في COM.' };
  if (at.B === 'K2') return { ...wrongWay, text: 'تضيء، لكن الطور دخل طرف N في اللمبة، فصار قلاووظها المعدني على الطور. من يغيّرها قد يُصعق. البرتقالي مكانه L.' };
  return { kind: 'ok', title: 'توصيل صحيح', text: '' };
}
/** مروحة بمؤقت: f0 الطور الدائم، وf1 إشارة المؤقت، وf2 المحايد. الأسلاك: L دائم، وF من المفتاح، وN محايد. */
export function fanVerdict(at) {
  if (at.f2 !== 'N') return { kind: 'warn', runs: false, title: 'لا تعمل كما يجب', text: 'الأزرق ليس في N، فلا تجد المروحة طريق العودة الصحيح. قد تقف أو تعمل في غير وقتها، ويبقى داخلها مكهربًا.' };
  if (at.f0 !== 'L') return { kind: 'warn', runs: true, title: 'تقف فور إطفاء اللمبة', text: 'البرتقالي في L والبني في T. فمصدر المحرك صار ينقطع مع المفتاح، ولا يبقى للمؤقت ما يعمل به. اعكسهما.' };
  return { kind: 'ok', title: 'توصيل صحيح', text: '' };
}
/** مقابس متسلسلة: أول خطأ هو الذي يظهر. at مفاتيحها TL0 TE0 TN0 ثم 1 ثم 2. */
export function chainVerdict(at) {
  for (const i of [0, 1, 2]) { const v = socket({ L: at[`TL${i}`], E: at[`TE${i}`], N: at[`TN${i}`] }); if (v.kind !== 'ok') return { ...v, at: i, title: `المقبس ${i + 1}: ${v.title}` }; }
  return { kind: 'ok', title: 'توصيل صحيح', text: '' };
}
