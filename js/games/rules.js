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
const okay = { kind: 'ok', title: 'توصيل صحيح', text: '' };
const leak = { kind: 'trip', title: 'القاطع يفصل', text: 'الأزرق والأخضر المصفر متبادلان، فيعود التيار من سلك الأرضي. قاطع التسرب يكشف ذلك ويفصل. وإن لم يوجد عمل الجهاز وصار الأرضي يحمل تيارًا، وهذا خطر خفي.' };
/** توصيلة بثلاثة مقابس. at: ‏{L, E, N}، وi: المقبس (0 إلى 2)، أو ‎-1 للفيش، أو 3 للتوصيلة كاملة. */
export function extVerdict(at, i) {
  if (i === 3) return { kind: 'ok', title: 'صنعت توصيلة بثلاثة مقابس', text: 'فيش بفيوز، وكيبل بثلاثة أسلاك، ومقابس على التوازي: L مع L، وN مع N، والأرضي مع الأرضي. وتيارها كلها يمر في كيبل واحد، فاجمع الأحمال أولًا.' };
  const v = socket(at); if (v.kind === 'ok') return v;
  const here = i < 0 ? 'الخطأ في الفيش، فيصل إلى المقابس الثلاثة كلها.' : i === 2 ? 'الخطأ في المقبس الثالث وحده، والأول والثاني سليمان. لذلك يُفحص كل مقبس.' : i ? 'الخطأ في المقبس الثاني، وينتقل منه إلى الثالث.' : 'الخطأ في المقبس الأول، وينتقل منه إلى الثاني والثالث.';
  return { ...v, text: `${v.text} ${here}` };
}
/** حمل التوصيلة: مجموع الواط على 230V، وحد فيوز الفيش 13A. */
/** نص التيار: التيارات الصغيرة بمنزلتين حتى لا تظهر صفرًا. */
export const ampTxt = a => (a && a < 0.1 ? a.toFixed(2) : a.toFixed(1));
export const extLoad = (watts, max = 13) => { const amps = watts.reduce((a, b) => a + b, 0) / 230; return { amps, ok: amps <= max }; };
/** جهاز بثلاثة أطراف L وE وN. الطور قد يصل من القاطع (L) أو من المفتاح (K). */
export function earthed(at, body = 'هيكل المصباح المعدني') {
  const p = v => (v === 'K' ? 'L' : v), [l, e, n] = [p(at.L), p(at.E), p(at.N)];
  if (l === 'L' && e === 'E' && n === 'N') return okay;
  if (e === 'L') return { kind: 'shock', title: 'الهيكل مكهرب', text: `وصل الطور إلى طرف الأرضي، فصار ${body} مكهربًا. من يلمسه يُصعق. ضع سلك الطور في L.` };
  if (e === 'E') return { kind: 'warn', lit: true, title: 'يعمل، لكن بخطر خفي', text: 'الطور دخل طرف N والمحايد طرف L. يعمل الجهاز، لكن أجزاء يُفترض أنها آمنة صارت على الطور. اعكسهما.' };
  return leak;
}
/** محوّل: دخل l وn (وe إن وُجد)، ومخرج مستمر p وm. */
export function supply(at, load) {
  const home = ['K', 'N'], low = ['RD', 'BK'];
  if (home.includes(at.p) || home.includes(at.m) || low.includes(at.l) || low.includes(at.n)) return { kind: 'bang', title: 'تلف المحوّل', text: `كهرباء البيت وصلت إلى جهة الخرج، وهي مصممة لجهد منخفض. احترق المحوّل، وقد يحترق معه ${load}. اقرأ INPUT وOUTPUT قبل التوصيل.` };
  if (at.e === 'K') return { kind: 'shock', title: 'صندوق المحوّل مكهرب', text: 'الطور في طرف الأرضي، فصار الصندوق المعدني مكهربًا. ضع البرتقالي في L.' };
  if (at.e === 'N') return leak;
  if (at.p !== 'RD') return { kind: 'dead', title: `${load} لا يضيء`, text: 'الأحمر والأسود معكوسان. ليدات LED تمرر التيار في اتجاه واحد فقط، فلم تضئ. اعكسهما: الأحمر في الموجب والأسود في السالب.' };
  if (at.l === 'N') return { kind: 'warn', lit: true, title: 'يعمل، والدخل معكوس', text: 'المحوّل يعمل في الحالتين غالبًا، لكن فيوزه الداخلي يكون عادةً على L، فإن عكستهما بقي داخله على الطور بعد انصهار الفيوز. اتبع المكتوب عليه.' };
  return okay;
}
/** أنبوب LED يُغذّى من طرف واحد: a0 وa1 جهة التغذية، وb0 وb1 الجهة الأخرى، وe الأرضي. */
export function tubeVerdict(at) {
  if (at.e === 'K') return { kind: 'shock', title: 'جسم المصباح مكهرب', text: 'البرتقالي في الأرضي، فصار الجسم المعدني كله على الطور. من يلمسه عند تبديل الأنبوب يُصعق.' };
  if (at.e !== 'E') return at.e === 'N' ? leak : { kind: 'warn', lit: at.a0 === 'K' && at.a1 === 'N', title: 'الجسم بلا أرضي', text: 'سلك الأرضي ليس في طرفه. فإن لمس الطور الجسم المعدني لم يجد التيار طريقًا آمنًا، ولا تفصل الحماية.' };
  if (at.a0 === 'K' && at.a1 === 'N') return okay;
  if (at.a0 === 'N' && at.a1 === 'K') return { kind: 'warn', lit: true, title: 'يضيء، والسلكان معكوسان', text: 'السلكان في الجهة الصحيحة لكن معكوسين. قد يضيء الأنبوب، لكن حمايته الداخلية تكون عادةً على L. اتبع المكتوب على طرفه.' };
  return { kind: 'dead', title: 'الأنبوب لا يضيء', text: 'هذا الأنبوب يأخذ L وN من طرف واحد، والحامل الأيمن يمسكه فقط. ضع السلكين معًا في الحامل الأيسر.' };
}
/** نجفة بمجموعتين: c0 وc1 طورا المجموعتين، وc2 المحايد، وc3 الأرضي. تبادل المجموعتين مقبول. */
export function chandVerdict(at) {
  if (['K', 'M'].includes(at.c3)) return { kind: 'shock', title: 'جسم النجفة مكهرب', text: 'سلك طور في طرف الأرضي، فصار معدن النجفة كله مكهربًا حين تضغط الزر. من يمسحها يُصعق.' };
  if (at.c3 === 'N') return leak;
  if (at.c2 === 'N') return at.c3 === 'E' ? okay : leak;
  return at.c3 === 'E' ? { kind: 'warn', title: 'المحايد في غير مكانه', text: 'الأزرق دخل طرف مجموعة، وسلك طور دخل طرف N المشترك بين اللمبات كلها. فلا تعمل المجموعتان كما يجب، ويبقى معدن الحوامل على الطور. ضع الأزرق في N.' } : leak;
}
/** ديمر دون محايد: q0 الدخل، وq1 الحمل، وq2 ‏L1، وJ وصلة المحايد. */
export function dimVerdict(at) {
  if (at.J === 'N') {
    if (at.q0 === 'L' && at.q1 === 'K') return okay;
    if (at.q0 === 'K' && at.q1 === 'L') return { kind: 'warn', title: 'الديمر لا يضبط', text: 'الدخل والحمل معكوسان. إلكترونيات الديمر تنتظر الطور عند L، فقد لا يعمل أو يتلف. البني في L والبرتقالي في LOAD.' };
    return { kind: 'dead', title: 'اللمبة لا تستجيب', text: 'أحد السلكين في L1، وهو طرف للتحكم من مكانين مع مفتاح آخر. اتركه فارغًا: البني في L والبرتقالي في LOAD.' };
  }
  if (at.J === 'K') return { kind: 'bang', title: 'تلف الديمر', text: 'الطور والمحايد كلاهما على الديمر دون لمبة بينهما، فقد يمر فيه تيار قصر. المحايد مكانه الكونكتور، لا الديمر.' };
  return { kind: 'warn', title: 'الطور يصل إلى اللمبة دائمًا', text: 'البني في الكونكتور، فوصل الطور إلى اللمبة مباشرة والديمر على المحايد. تبقى اللمبة مكهربة وهي مطفأة. البني مكانه L.' };
}
/** مقبس التلفزيون: s مشبك الشبكة، وc برغي القلب. */
export function tvVerdict(at) {
  return at.c === 'CO' && at.s === 'BR' ? okay : { kind: 'dead', title: 'لا توجد إشارة', text: 'القلب تحت المشبك والشبكة في البرغي الأوسط. الإشارة تُحمل على القلب ويحيط بها الدرع، فإذا انقلبا ضاعت ودخل التشويش. اعكسهما.' };
}
/** مقبس الإنترنت بترتيب T568B: ‏jo الأزواج 1-2، وjg ‏3-6، وjb ‏4-5، وjw ‏7-8. */
export function lanVerdict(at) {
  if (at.jo === 'PO' && at.jg === 'PG' && at.jb === 'PB' && at.jw === 'PW') return okay;
  if (at.jo === 'PG' && at.jg === 'PO' && at.jb === 'PB') return { kind: 'warn', half: true, title: 'طرف A وطرف B', text: 'بدّلت البرتقالي والأخضر، وهذا ترتيب T568A، والطرف الآخر عند الراوتر B. كثير من الأجهزة الحديثة يعوّض ذلك، لكنه ليس مضمونًا. وحّد الترتيب في الطرفين.' };
  return { kind: 'dead', title: 'الأزواج في غير مكانها', text: 'كل زوج يجب أن يصل إلى الرقمين نفسيهما في الطرف الآخر. تبديل الأزواج يمنع الاتصال أو يخفض سرعته. طابق ألوان الملصق B بجانب كل فتحة.' };
}
/** مقبس الهاتف: rr وgg طرفا الخط الأول، وkk وyy للثاني. */
export function phoneVerdict(at) {
  const line = [at.rr, at.gg];
  if (line[0] === 'BU' && line[1] === 'WB') return okay;
  if (line[0] === 'WB' && line[1] === 'BU') return { kind: 'warn', half: true, title: 'يعمل، والقطبية معكوسة', text: 'السلكان في الطرفين الصحيحين لكن معكوسين. أغلب الهواتف تعمل هكذا، لكن بعض الأجهزة القديمة وأجهزة الإنذار لا تعمل. الأزرق في الأحمر، والأبيض المخطط به في الأخضر.' };
  return { kind: 'dead', title: 'الهاتف صامت', text: 'الهاتف يقرأ التلامسين الأوسطين فقط، أي الأحمر والأخضر، ويحتاج سلكي الزوج الأزرق معًا. إن دخل أحدهما خط الاحتياط انقطعت الدائرة فلا نغمة.' };
}
/** «ابحث عن العطل»: قراءة جهاز القياس في كل نقطة، والمفتاح مضغوط. */
export function faultRead(fault, spot) {
  if (spot === 'mcb') return 230;
  if (spot === 'com') return fault === 'loose' ? 0 : 230;
  if (spot === 'l1') return fault === 'loose' || fault === 'sw' ? 0 : 230;
  if (spot === 'nb') return fault === 'neutral' ? 230 : 0;   // محايد مقطوع: يرجع إليه الطور عبر اللمبة
  return fault && fault !== 'bulb' ? 0 : 230;   // بين طرفي اللمبة
}
/** لوحة البيت: ترتيب القواطع بالأمبير على دوائر أسلاكها 1.5 و2.5 و4 و6 مم². */
export const FIT = [10, 16, 20, 32], LOADS = ['الإنارة', 'المقابس', 'المكيف', 'الموقد'], SIZE = ['1.5', '2.5', '4', '6'], DRAW = [3, 14, 18, 28];
/** توزيع الأحمال في اللوحة: ‏[الجهاز، الواط، ترتيب دائرته، سبب الصواب، سبب الخطأ]. */
export const SHARE = [
  ['لمبات البيت كلها', 700, 0, 'صحيح. لمبات LED كثيرة وتيارها قليل، فيكفيها قاطع 10 وسلك 1.5.', i => i === 1 ? 'لو وضعتها مع المقابس وفصل قاطعها بسبب غلاية، بقيت في الظلام.' : 'هذه دائرة لجهاز كبير وحده. الإنارة لها دائرتها.'],
  ['غلاية المطبخ', 2200, 1, 'صحيح. جهاز متنقل يعمل دقائق، ومكانه مقبس عادي.', i => i === 0 ? 'سلك الإنارة رفيع: 1.5 مم² وقاطعه 10 أمبير. والغلاية وحدها تسحب 9.6، فلا يبقى شيء للمبات.' : 'هذه دائرة لجهاز كبير ثابت وحده، ولا يشاركه أحد.'],
  ['المكيف الكبير', 4100, 2, 'صحيح. يسحب 18 أمبير ساعات طويلة، ويسحب أكثر لحظة البدء. فله سلك 4 مم² وقاطع وحده.', i => i === 3 ? 'دائرة الموقد مشغولة بـ28 أمبير. لو جمعتهما صار 46.' : 'يسحب 18 أمبير: أكبر من قاطع هذه الدائرة.'],
  ['الموقد الكهربائي', 6400, 3, 'صحيح. أكبر حمل في البيت: 28 أمبير. له أغلظ سلك وأكبر قاطع، ولا يشاركه شيء.', i => i === 2 ? 'المكيف وحده يملأ هذه الدائرة. الموقد يحتاج دائرته.' : 'يسحب 28 أمبير: يفصل قاطع هذه الدائرة بعد لحظات أو دقائق.'],
  ['التلفزيون والحاسوب والشواحن', 1000, 1, 'صحيح. أجهزة صغيرة تتقاسم دائرة المقابس مع غيرها ما دام المجموع تحت 16 أمبير.', i => i === 0 ? 'الإنارة لها دائرتها وحدها. وهذه الأجهزة تدخل في مقابس.' : 'لا تشارك جهازًا كبيرًا في دائرته.']];
/** أحمال كل طور، والفرق بين أثقلها وأخفها. */
export const balance = phases => { const load = phases.map(p => p.reduce((a, i) => a + DRAW[i], 0)); return { load, gap: Math.max(...load) - Math.min(...load) }; };
export function fitVerdict(put) {
  const big = put.findIndex((a, i) => a > FIT[i]); if (big >= 0) return { kind: 'bad', at: big, title: `سلك ${LOADS[big]} يحترق`, text: `قاطع ${put[big]} أمبير يحرس سلكًا مقطعه ${SIZE[big]} مم². لو زاد الحمل سخن السلك قبل أن يفصل القاطع. القاطع يحمي السلك، فيجب أن يناسبه: ${FIT[big]} أمبير.` };
  const low = put.findIndex((a, i) => a < DRAW[i]); return low >= 0 ? { kind: 'warn', at: low, title: `قاطع ${LOADS[low]} أصغر من الحمل`, text: `يسحب الحمل ${DRAW[low]} أمبير، والقاطع ${put[low]} فقط، فيفصل وأنت تستعمل الجهاز.` } : okay;
}
export function feedVerdict(at) {
  if (at.EB === 'N' || at.EB === 'L') return { kind: 'trip', title: 'سلك في غير قضيبه', text: at.EB === 'L' ? 'الطور على قضيب الأرضي: كل هيكل معدني في البيت صار مكهربًا، ويحدث قصر عند التشغيل.' : 'المحايد على قضيب الأرضي، والأرضي في القاطع. يعود تيار البيت كله عبر أسلاك الحماية. الأخضر والأصفر مكانه قضيب الأرضي وحده.' };
  return at.ML === 'L' ? okay : { kind: 'warn', title: 'الطور والمحايد معكوسان', text: 'الرئيسي يفصل السلكين معًا، فيبدو كل شيء عاديًا. لكن القواطع الفرعية كلها صارت على المحايد: تفصلها فتنطفئ الأجهزة وتبقى مكهربة.' };
}
export function guardVerdict(at) {
  if (at.EB2) return { kind: 'trip', title: 'فصلت حماية التسرب', text: 'سلك محايد على قضيب الأرضي. صار جزء من التيار يرجع عبر الأرضي لا عبر الجهاز، فرآه تسربًا وفصل. المحايد الخارج من الحماية مكانه قضيب المحايد.' };
  return at.RL === 'A' && at.RN === 'B' && at.NB === 'C' ? okay : { kind: 'warn', title: 'الأسلاك متبادلة', text: 'مخرج L من الرئيسي يدخل L في الحماية، ومخرج N يدخل N، ثم يخرج محايد الحماية إلى قضيب المحايد. أي تبديل يضع القواطع الفرعية على المحايد أو يترك القضيب بلا محايد صحيح.' };
}
export function linesVerdict(at) {
  const i = [0, 1, 2, 3].find(n => at['Q' + n] !== 'C' + n); return i === undefined ? okay : { kind: 'bad', at: i, title: 'سلك على قاطع ليس له', text: `سلك دائرة ${LOADS[+at['Q' + i][1]]} دخل قاطع ${LOADS[i]}. القاطع اختير ليحمي سلكًا بمقطع محدد، فإن بدّلت الأسلاك صار السلك الرفيع خلف قاطع كبير. طابق الأسماء.` };
}
export function returnVerdict(at) {
  if (at.EB3 === 'E' && at.NB2 === 'N') return okay;
  if (at.MX === 'N') return { kind: 'trip', title: 'حماية التسرب تفصل فورًا', text: 'خرج التيار عبر جهاز الحماية ورجع من خارجه إلى مخرج الرئيسي. فرأى الجهاز تيارًا خارجًا بلا راجع، وظنه تسربًا. محايد كل دائرة يعود إلى القضيب الذي بعد حمايتها.' };
  return { kind: 'trip', title: 'المحايد والأرضي في غير مكانهما', text: 'لكل منهما قضيب: الأزرق على قضيب المحايد، والأخضر والأصفر على قضيب الأرضي. خلطهما يجعل حماية التسرب تفصل، أو يترك الأجهزة بلا أرضي.' };
}
/** قاطع لوحة التحكم: T1 أعلاه وT2 أسفله، وNT روزتات المحايد. */
export function ctlCbVerdict(at) {
  if ((at.T1 === 'L' && at.T2 === 'N') || (at.T1 === 'N' && at.T2 === 'L')) return { kind: 'trip', live: true, at: 'T2', title: 'قصر عند رفع القاطع', text: 'الطور على طرف والمحايد على الطرف الآخر. حين رُفع القاطع وصل بينهما مباشرة. المحايد لا يدخل هذا القاطع الأحادي، بل يذهب إلى الروزتة الزرقاء.' };
  if (at.NT === 'L') return { kind: 'bad', at: 'NT', title: 'القاطع على الخط الخطأ', text: 'الطور على روزتة المحايد، فلا يمر بالقاطع أصلًا. تفصل القاطع وتظن الدائرة ميتة، وهي ما زالت مكهربة.' };
  if (at.T2 === 'L') return { kind: 'warn', at: 'T2', title: 'يعمل، لكن بالمقلوب', text: 'الكبري دخل من أسفل القاطع. القاطع يحمي في الاتجاهين غالبًا، لكن الفني يتوقع أن الأسفل ميت بعد الفصل، فيلمسه وهو حي. والتزم دائمًا بما هو مرسوم على القاطع.' };
  return okay;
}
/** ملف الكونتاكتور: C سلك القاطع وN المحايد، على A1 وA2 أو على أطراف ليست للملف. */
export function coilVerdict(at) {
  const on = ['A1', 'A2'].filter(k => at[k]);
  if (on.length < 2) return { kind: 'dead', title: 'لم يتحرك شيء', text: on.length ? 'سلك واحد فقط وصل إلى الملف، فالدائرة مفتوحة. الملف يحتاج الاثنين: الطور على A1 والمحايد على A2.' : 'لم يصل إلى الملف أي سلك. الأطراف ⁦2/T1⁩ و14 تلامسات تُغلق وتُفتح، ولا تشغّل المغناطيس.' };
  if (at.A1 === 'N') return { kind: 'warn', title: 'يعمل، لكن بترتيب غير معتاد', text: 'ملف التيار المتردد يجذب في الاتجاهين. لكن المتعارف عليه في اللوحات: التحكم على A1 والمحايد على A2، فيقرأها كل فني بلا خطأ. وبعض ملفات التيار المستمر يتلفها العكس.' };
  return okay;
}
/** التوصيل الصحيح للإيقاف والتشغيل: أي سلك في أي طرف، على الباب وعلى الكونتاكتور. */
export const HOLD = { door: { S11: 'W1', S12: 'W2', P13: 'J2', P14: 'W3' }, cab: { A1: 'V3', X13: 'V2', X14: 'G3' } };
/** هل يصل الطور إلى الملف؟ s: ‏{stop, start, km}. يتبع الأسلاك كما وُصلت فعلًا. */
export function holdCoil(d, c, s) {
  const end = { W1: 'L', W2: 'n2', J2: 'S12', W3: 'n3', V3: 'n3', V2: 'n2', G3: 'A1' }, E = [...Object.entries(d), ...Object.entries(c)].map(([h, w]) => [h, end[w]]);
  if (!s.stop) E.push(['S11', 'S12']); if (s.start) E.push(['P13', 'P14']); if (s.km) E.push(['X13', 'X14']);
  const on = new Set(['L']); for (let i = 0; i < E.length; i++) for (const [a, b] of E) { if (on.has(a)) on.add(b); if (on.has(b)) on.add(a); } return on.has('A1');
}
/** يجرّب الدائرة كما يجرّبها الفني: رفع القاطع، ثم التشغيل، ثم ترك الزر، ثم الإيقاف، ثم الاثنان معًا. */
export function holdVerdict(d, c) {
  let km = false; const go = s => { for (let i = 0; i < 4; i++) km = holdCoil(d, c, { ...s, km }); return km; };
  if (go({})) return { kind: 'bad', title: 'اشتغل وحده', text: 'ما إن رُفع القاطع حتى عمل الكونتاكتور دون أن تضغط شيئًا. هناك سلك أوصل الكهرباء إلى A1 من غير أن تمر بضاغط التشغيل. تتبّع الطريق: 1 ثم 2 ثم 3.' };
  if (!go({ start: 1 })) return { kind: 'dead', title: 'لا يستجيب للتشغيل', text: 'ضغطت التشغيل ولم تصل الكهرباء إلى A1. الطريق مقطوع في نقطة ما: من القاطع إلى الطرف 1 في الإيقاف، ومن 2 إلى 3 في التشغيل، ومن 4 إلى A1.' };
  if (!go({})) return { kind: 'warn', title: 'يتوقف حين تترك الزر', text: 'يعمل ما دمت ضاغطًا فقط. التثبيت الذاتي (الإبقاء الذاتي) ناقص: يجب أن يصل السلك 2 إلى الطرف 13 في الكونتاكتور، ويصل الطرف 14 إلى A1.' };
  if (go({ stop: 1 })) return { kind: 'bad', title: 'الإيقاف لا يوقفه', text: 'ضغطت الإيقاف وبقي الكونتاكتور يعمل! وهذا أخطر عطل هنا. طريق التثبيت أخذ كهرباءه من قبل الإيقاف. يجب أن يبدأ من الطرف 2 في الإيقاف، أي بعده.' };
  if (go({}) || !go({ start: 1 }) || go({ start: 1, stop: 1 })) return { kind: 'warn', title: 'الإيقاف ليس الأقوى', text: 'يعمل ويتوقف، لكن إذا ضُغط الزران معًا غلب التشغيل. الكهرباء تصل إلى التشغيل من غير أن تمر بالإيقاف. ضع السلك 1 على الطرف 1 في الإيقاف، وخذ كل ما بعده من الطرف 2.' };
  return okay;
}
/** التشغيل من مكانين: أسلاك المحطة الثانية. C6 من الإيقاف الأول، وC2 يرجع إلى التشغيل و13، وJ2 كبري من R2، وC3 إلى A1. */
export const TWO = { R1: 'C6', R2: 'C2', R3: 'J2', R4: 'C3' };
/** هل يصل الطور إلى الملف؟ s: ‏{stop1, stop2, start1, start2, km}. */
export function twoCoil(c, s) {
  const end = { C6: 'n6', C2: 'n2', J2: 'R2', C3: 'n3' }, E = Object.entries(c).map(([h, w]) => [h, end[w]]);
  if (!s.stop1) E.push(['L', 'n6']); if (!s.stop2) E.push(['R1', 'R2']); if (s.start2) E.push(['R3', 'R4']); if (s.start1 || s.km) E.push(['n2', 'n3']);
  const on = new Set(['L']); for (let i = 0; i < E.length; i++) for (const [a, b] of E) { if (on.has(a)) on.add(b); if (on.has(b)) on.add(a); } return on.has('n3');
}
export function twoVerdict(c) {
  let km = false; const go = s => { for (let i = 0; i < 4; i++) km = twoCoil(c, { ...s, km }); return km; }, off = () => go({ stop1: 1 }) || go({});
  if (go({})) return { kind: 'bad', title: 'اشتغل وحده', text: 'ما إن رُفع القاطع حتى عمل المحرك دون أن يضغط أحد. سلك أوصل الكهرباء إلى A1 دون أن يمر بضاغط تشغيل.' };
  if (!go({ start2: 1 })) return { kind: 'dead', title: 'التشغيل الثاني لا يستجيب', text: 'ضغطت التشغيل في المكان الثاني ولم يعمل. تتبّع: 6 إلى الإيقاف، ومن طرفه الآخر كبري إلى التشغيل، ومنه 3 إلى A1.' };
  if (!go({})) return { kind: 'warn', title: 'يتوقف حين تترك الزر', text: 'التثبيت لا تصله كهرباء. يجب أن يرجع السلك 2 من الطرف الثاني للإيقاف إلى الطرف 13 في اللوحة.' };
  if (off()) return { kind: 'bad', title: 'الإيقاف الأول لا يوقفه', text: 'ضغطت الإيقاف الأول وبقي يعمل. الكهرباء وصلت من طريق لا يمر به.' };
  if (!go({ start1: 1 }) || !go({})) return { kind: 'warn', title: 'التشغيل الأول لا يعمل', text: 'المكان الأول تعطّل. السلك 2 يجب أن يرجع إلى اللوحة من طرف الإيقاف الثاني.' };
  if (go({ stop2: 1 }) || go({})) return { kind: 'bad', title: 'الإيقاف الثاني لا يوقفه', text: 'ضغطت الإيقاف في المكان الثاني وبقي المحرك يعمل. هذا أخطر عطل: من يقف عند المحرك لا يقدر على إيقافه. الإيقافان يجب أن يكونا على التوالي.' };
  if (go({ stop2: 1, start1: 1 }) || go({ stop2: 1, start2: 1 }) || go({ stop1: 1, start2: 1 })) return { kind: 'warn', title: 'الإيقاف ليس الأقوى', text: 'يعمل ويتوقف، لكن ضغط التشغيل يغلب الإيقاف. الإيقافان يجب أن يسبقا كل ضواغط التشغيل.' };
  return okay;
}
/** التتابع اليدوي: أسلاك دائرة المحرك 2. C1 من القاطع، وJ4 وH4 من الطرف 2 للإيقاف، وP5 من 4 للتشغيل، وJ5 من 14، وC6 من 54 في K1. */
// cab داخل اللوحة، وcon إلى الكنكتور الجانبي، وdoor من الكنكتور إلى ضاغطي الباب
export const SEQ = { cab: { X13: 'W4', X14: 'W5', K53: 'J5', A1: 'C6' }, con: { T1: 'C1', T4: 'C4', T5: 'C5' }, door: { S1: 'D1', S2: 'D4', P3: 'J4', P4: 'D5' } };
/** هل يصل الطور إلى ملف K2؟ s: ‏{stop, start, k1, k2}. */
export function seqCoil(c, s) {
  const end = { W4: 'C4', W5: 'C5', J5: 'X14', C6: 'K54', C1: 'L', C4: 'C4', C5: 'C5', D1: 'T1', D4: 'T4', J4: 'S2', D5: 'T5' }, E = Object.entries(c).map(([h, w]) => [h, end[w]]);
  if (!s.stop) E.push(['S1', 'S2']); if (s.start) E.push(['P3', 'P4']); if (s.k2) E.push(['X13', 'X14']); if (s.k1) E.push(['K53', 'K54']);
  const on = new Set(['L']); for (let i = 0; i < E.length; i++) for (const [a, b] of E) { if (on.has(a)) on.add(b); if (on.has(b)) on.add(a); } return on.has('A1');
}
export function seqVerdict(c) {
  let k2 = false; const go = s => { for (let i = 0; i < 4; i++) k2 = seqCoil(c, { ...s, k2 }); return k2; };
  if (go({})) return { kind: 'bad', title: 'المحرك 2 يعمل وحده', text: 'ما إن رُفع القاطع حتى جذب K2 دون أن يضغط أحد. سلك أوصل الكهرباء إلى A1 دون أن يمر بالتشغيل.' };
  if (go({ start: 1 })) return { kind: 'bad', title: 'يعمل قبل المحرك 1', text: 'ضغطت تشغيل 2 والأول واقف، فعمل! الطريق إلى A1 يجب أن يمر بالنقطة ⁦53-54⁩ من K1.' };
  k2 = false; go({ k1: 1 });
  if (k2) return { kind: 'bad', title: 'يعمل مع المحرك 1 دون ضغط', text: 'ما إن عمل الأول حتى عمل الثاني دون ضغطة. السلك تجاوز ضاغط التشغيل.' };
  if (!go({ k1: 1, start: 1 })) return { kind: 'dead', title: 'المحرك 2 لا يستجيب', text: 'الأول يعمل وضغطت تشغيل 2 ولم يحدث شيء. تتبّع: 1 إلى الإيقاف، ثم 4 إلى التشغيل، ثم 5 إلى 53، ثم 54 إلى A1.' };
  if (!go({ k1: 1 })) return { kind: 'warn', title: 'يتوقف حين تترك الزر', text: 'التثبيت ناقص: السلك 4 إلى 13 في K2، و5 بين 14 وضاغط التشغيل و53.' };
  if (go({ k1: 1, stop: 1 })) return { kind: 'bad', title: 'إيقاف 2 لا يوقفه', text: 'ضغطت إيقاف المحرك 2 وبقي يعمل. التثبيت أخذ كهرباءه من قبل الإيقاف.' };
  if (go({ k1: 1, stop: 1, start: 1 })) return { kind: 'warn', title: 'الإيقاف ليس الأقوى', text: 'ضغط التشغيل يغلب الإيقاف. ضع السلك 1 على الطرف 1 في الإيقاف، وخذ ما بعده من طرفه الثاني.' };
  go({ k1: 1, start: 1 }); go({ k1: 1 });
  if (go({})) return { kind: 'bad', title: 'يبقى بعد توقف المحرك 1', text: 'توقف الأول وبقي الثاني يعمل! تلامس ⁦53-54⁩ يجب أن يكون بعد التقاء التشغيل والتثبيت، مباشرة قبل A1.' };
  return okay;
}
/** لمبتا البيان: التوصيل الصحيح على كتلة النقاط وعلى الباب. */
export const LAMP = { cab: { A53: 'F1', A61: 'B1', A54: 'R4', A62: 'R5' }, door: { GX1: 'D4', RX1: 'D5', GX2: 'DN', RX2: 'JN' } };
/** أي لمبة تضيء والكونتاكتور في حالة km؟ يتبع الأسلاك كما وُصلت. */
export function pilotState(c, d, km) {
  const end = { F1: 'L', B1: 'A53', R4: 'n4', R5: 'n5', D4: 'n4', D5: 'n5', DN: 'N', JN: 'GX2' }, E = [...Object.entries(c), ...Object.entries(d)].map(([h, w]) => [h, end[w]]); E.push(km ? ['A53', 'A54'] : ['A61', 'A62']);
  const from = s => { const on = new Set([s]); for (let i = 0; i < E.length; i++) for (const [a, b] of E) { if (on.has(a)) on.add(b); if (on.has(b)) on.add(a); } return on; }, L = from('L'), N = from('N'), lit = (a, b) => (L.has(a) && N.has(b)) || (L.has(b) && N.has(a));
  return { short: L.has('N'), green: lit('GX1', 'GX2'), red: lit('RX1', 'RX2') };
}
export function pilotVerdict(c, d) {
  const off = pilotState(c, d, false), on = pilotState(c, d, true), G = [off.green, on.green], R = [off.red, on.red];
  if (off.short || on.short) return { kind: 'trip', title: 'قصر: فصل القاطع', text: 'وصل الطور إلى المحايد مباشرة من غير أن يمر بلمبة.' };
  if (!G[0] && G[1] && R[0] && !R[1]) return okay;
  if (G[0] && !G[1] && !R[0] && R[1]) return { kind: 'warn', title: 'اللمبتان معكوستان', text: 'الخضراء تضيء والمحرك متوقف، والحمراء تضيء وهو يعمل. هذا أخطر من لمبة مطفأة، لأنها تكذب عليك. السلك 4 من 54 إلى الخضراء، والسلك 5 من 62 إلى الحمراء.' };
  if ((G[0] && G[1]) || (R[0] && R[1])) return { kind: 'bad', title: 'لمبة تضيء دائمًا', text: 'لا تتغير مع الكونتاكتور، فلا تفيدك بشيء. سلكها أخذ الكهرباء من قبل النقطة المساعدة لا من بعدها. يجب أن يخرج من 54 أو 62.' };
  if (!G[0] && !G[1] && !R[0] && !R[1]) return { kind: 'dead', title: 'اللمبتان مطفأتان دائمًا', text: 'الدائرة مفتوحة في مكان مشترك. تأكد أن السلك 1 وصل إلى 53، والكبري إلى 61، والمحايد إلى X2.' };
  return { kind: 'dead', title: 'لمبة واحدة لا تضيء كما يجب', text: `${!G[1] ? 'الخضراء لا تضيء عند التشغيل' : 'الحمراء لا تضيء عند التوقف'}. تتبّع طريقها: 1، ثم النقطة المساعدة، ثم X1، ثم X2، ثم المحايد.` };
}
/** دائرة القدرة: الثلاثي إلى الكونتاكتور إلى المحرك. */
export const POWER = { cab: { K1: 'L1', K3: 'L2', K5: 'L3', K2: 'U', K4: 'V', K6: 'W' }, box: { U1: 'MU', V1: 'MV', W1: 'MW' } };
/** أي طور يصل إلى كل ملف والكونتاكتور جاذب؟ */
export function powerVerdict(c, b) {
  const E = [...Object.entries(c), ...Object.entries(b).map(([h, w]) => [h, w.slice(1)]), ['K1', 'K2'], ['K3', 'K4'], ['K5', 'K6']];
  const from = s => { const on = new Set([s]); for (let i = 0; i < E.length; i++) for (const [a, d] of E) { if (on.has(a)) on.add(d); if (on.has(d)) on.add(a); } return on; }, L = ['L1', 'L2', 'L3'].map(from);
  if (L.some((s, i) => L.some((_, j) => i !== j && s.has(`L${j + 1}`)))) return { kind: 'trip', title: 'قصر بين طورين', text: 'دخل طور من الأعلى وطور آخر من الأسفل على التلامس نفسه. لحظة الجذب التقيا فانفصل القاطع الثلاثي. المصدر كله على الصف العلوي 1 و3 و5، والمحرك كله على السفلي 2 و4 و6.' };
  const p = ['U1', 'V1', 'W1'].map(h => L.findIndex(s => s.has(h)));
  if (p.includes(-1)) return { kind: 'dead', title: 'طور لا يصل', text: 'ملف في المحرك بلا كهرباء. تتبّع كل طور من القاطع إلى علبة المحرك.' };
  if ((p[1] - p[0] + 3) % 3 !== 1) return { kind: 'warn', title: 'يدور بالعكس', text: 'المحرك يعمل، لكن عكس عقارب الساعة. ترتيب طورين مقلوب. قد لا يضر مروحة صغيرة، لكنه يفسد عمل مضخة أو سير. أعد الترتيب: L1 إلى U، وL2 إلى V، وL3 إلى W.' };
  if (['K1', 'K3', 'K5'].some(h => c[h][0] !== 'L')) return { kind: 'warn', title: 'الدخول من الأسفل', text: 'يعمل المحرك، لكن المصدر داخل من أسفل الكونتاكتور. العرف أن يدخل من 1 و3 و5 ويخرج من 2 و4 و6، ومن يأتي بعدك سيتوقع ذلك.' };
  return okay;
}
/** الأوفرلود: دائرة القدرة خلاله، ثم نقطتاه المساعدتان. */
export const OVER = { pow: { O2: 'MU', O4: 'MV', O6: 'MW' }, ctl: { O95: 'C95', O96: 'C96', O97: 'J97', O98: 'C98' } };
const reach = (E, s) => { const on = new Set([s]); for (let i = 0; i < E.length; i++) for (const [a, b] of E) { if (on.has(a)) on.add(b); if (on.has(b)) on.add(a); } return on; };
/** أسلاك المحرك أسفل الأوفرلود. المدخل من قضبانه في الكونتاكتور، فلا سلك له. */
export function overPower(c) {
  const p = ['O2', 'O4', 'O6'].map(h => ['MU', 'MV', 'MW'].indexOf(c[h]));
  if ((p[1] - p[0] + 3) % 3 !== 1) return { kind: 'warn', title: 'يدور بالعكس', text: 'المحرك محمي، لكنه يدور عكس المطلوب. تبادل سلكان مكانيهما أسفل الأوفرلود. الطرف 2 إلى U، والطرف 4 إلى V، والطرف 6 إلى W.' };
  return p[0] === 0 ? okay : { kind: 'warn', title: 'الأطوار في غير أقطابها', text: 'المحرك يدور في الاتجاه الصحيح، لكن الأسلاك انتقلت من قطب إلى آخر. رتّبها: 2 إلى U، و4 إلى V، و6 إلى W، ليسهل تتبّعها عند الصيانة.' };
}
/** حالة دائرة التحكم والأوفرلود سليم أو فاصل: هل تصل الكهرباء إلى الضاغطين؟ وهل تضيء لمبة الطوارئ؟ */
export function overState(c, trip) {
  const end = { C95: 'L', C96: 'n6', J97: 'O95', C98: 'n7' }, on = reach([...Object.entries(c).map(([h, w]) => [h, end[w]]), trip ? ['O97', 'O98'] : ['O95', 'O96']], 'L');
  return { run: on.has('n6'), lamp: on.has('n7') };
}
export function overVerdict(c) {
  const a = overState(c, false), b = overState(c, true);
  if (!a.run && b.run) return { kind: 'dead', title: 'لا يستجيب للتشغيل', text: 'أخذ الضاغطان كهرباءهما من ⁦97-98⁩، وهي مفتوحة في الحالة السليمة. فلا يعمل المحرك إلا إذا فصل الأوفرلود، أي بالعكس تمامًا. السلك 1 على 95، والسلك 6 على 96.' };
  if (!a.run) return { kind: 'dead', title: 'لا يستجيب للتشغيل', text: 'لا تصل الكهرباء إلى الضاغطين. تتبّع الطريق: السلك 1 إلى 95، ثم النقطة المغلقة، ثم 96، ثم السلك 6 إلى الإيقاف.' };
  return b.lamp ? okay : { kind: 'warn', title: 'لمبة الطوارئ لا تضيء', text: 'المحرك محمي، لكن لمبة الطوارئ تبقى مطفأة عند الفصل. النقطة ⁦97-98⁩ تحتاج كبريًا من 95 إلى 97، ثم السلك 7 من 98.' };
}

/** التتابع الآلي: أسلاك المؤقت. C3 وB3 طور من العقدة 3، وCN محايد، وC4 إلى ملف K2. */
export const TIMED = { H67: 'B3', H68: 'C4' };
/** المؤقت على وجه K1: ‏55-56 مغلق حتى ينتهي العد، و67-68 يُغلق بعده. هل يصل السلك 3 إلى 4 قبل العد أو بعده؟ */
export function timedState(c) { const k2 = (a, b) => [c[a], c[b]].sort().join() === 'B3,C4'; return { before: k2('H55', 'H56'), after: k2('H67', 'H68') }; }
export function timedVerdict(c) {
  const s = timedState(c); if (s.after) return okay;
  if (s.before) return { kind: 'bad', title: 'يعمل فورًا ثم يتوقف', text: '55-56 مغلق قبل العد ويفتح بعده، فعمل المحرك 2 مع الأول ثم توقف: عكس المطلوب. استعمل 67-68.' };
  return { kind: 'dead', title: 'المحرك 2 لا يعمل', text: 'انتهى العد ولم يحدث شيء. السلكان على تلامسين مختلفين. يدخل السلك 3 على 67، ويخرج 4 من 68.' };
}

/* الحساس الحثي والسعوي: خط فرز */
/** أسلاك الحساسين: بني إلى +V، وأزرق إلى –V، وأسود إلى A1 في ريليهه. */
export const PROX = { VP1: 'BN1', VP2: 'BN2', VN1: 'BU1', VN2: 'BU2', KA1: 'BK1', KA2: 'BK2' };
export function proxVerdict(c) {
  const at = id => Object.keys(c).find(h => c[h] === id) || '', side = id => ({ VP: '+', VN: '-', KA: 'K' })[at(id).slice(0, 2)], fed = i => side(`BN${i}`) === '+' && side(`BU${i}`) === '-';
  for (const i of [1, 2]) {
    const n = i === 1 ? 'الحثي' : 'السعوي';
    if (side(`BN${i}`) === '-' && side(`BU${i}`) === '+') return { kind: 'dead', title: `الحساس ${n} مقلوب التغذية`, text: 'الموجب والسالب متبادلان، فلا يعمل الحساس. أغلب الحساسات الحديثة محمية من هذا الخطأ، وبعضها يتلف. البني إلى +V والأزرق إلى –V.' };
    if (side(`BK${i}`) === '-') return { kind: 'bad', title: `قصر على خرج الحساس ${n}`, text: 'الأسود على السالب. حين يكشف يخرج منه موجب، فيلتقي بالسالب مباشرة. مكانه A1 في الريليه.' };
    if (side(`BK${i}`) === '+') return { kind: 'dead', title: `إشارة ${n} لا تصل إلى الريليه`, text: 'الأسود خرج، لا تغذية. مكانه A1 في الريليه، لا +V.' };
  }
  for (const i of [1, 2]) if (!fed(i)) return { kind: 'dead', title: 'حساس بلا تغذية', text: 'يحتاج كل حساس سلكين ليعمل: البني إلى +V والأزرق إلى –V. ثم يخرج الأسود بالإشارة.' };
  return at('BK1') === 'KA1' ? okay : { kind: 'warn', title: 'الريليهان متبادلان', text: 'الحثي يجذب KA2 والسعوي يجذب KA1، فتخالف اللوحة المخطط، وتخطئ لمبتا الفرز. أعد S1 إلى KA1 وS2 إلى KA2.' };
}
/** تلامسات الريليهين. C14 مخرج KA2، ومنه يبدأ السلك 2. */
export const SORT = { C11: 'W1', A11: 'W2', A14: 'W3', A12: 'W4' };
/** أي لمبة تضيء. k1: ‏KA1 جاذب (معدن)، وk2: ‏KA2 جاذب (أي قطعة). */
export function sortState(c, k1, k2) {
  const net = {}, find = a => (net[a] === undefined || net[a] === a ? a : find(net[a])), join = (a, b) => { net[find(a)] = find(b); };
  join('W2', 'C14'); Object.entries(c).forEach(([h, id]) => join(h, id)); join('C11', k2 ? 'C14' : 'C12'); join('A11', k1 ? 'A14' : 'A12');
  return { metal: find('W3') === find('W1'), plastic: find('W4') === find('W1') };
}
export function sortVerdict(c) {
  const none = sortState(c, 0, 0), pl = sortState(c, 0, 1), me = sortState(c, 1, 1), lit = s => s.metal || s.plastic;
  if (lit(none)) return { kind: 'bad', title: 'لمبة تضيء والسير فارغ', text: 'وصلت الكهرباء إلى لمبة بلا قطعة. يجب أن تمر أولًا بالتلامس 11-14 في KA2، فهو لا يُغلق إلا عند وصول قطعة.' };
  if (pl.metal && !pl.plastic && me.plastic && !me.metal) return { kind: 'warn', title: 'اللمبتان متبادلتان', text: 'البلاستيك أضاء لمبة المعدن، والمعدن أضاء لمبة البلاستيك. السلك 3 إلى 14، والسلك 4 إلى 12.' };
  if (pl.plastic && !pl.metal && me.metal && !me.plastic) return okay;
  return { kind: 'dead', title: 'الفرز لا يعمل', text: 'لمبة على الأقل لا تضيء حين يجب. الطريق: 1 إلى 11 في KA2، ومن 14 السلك 2 إلى 11 في KA1. ثم 14 للمعدن و12 للبلاستيك.' };
}

/* محركان يتناوبان: ka الريليه، وone طريق K1 ومؤقته (P)، وtwo طريق K2 ومؤقته (H) */
export const ALT = { ka: { R11: 'W2', RA1: 'W3', R14: 'J3' }, one: { S21: 'B3', S22: 'C4', P67: 'D3', P68: 'D5' }, two: { X13: 'E3', X14: 'E5', H55: 'F5', H56: 'G6' } };
/** يحاكي الدائرة: c التوصيل، وs حالة القطع، وo ‏{start, stop, t1: انتهى عد مؤقت K1، t2: انتهى عد مؤقت K2}. يعيد الحالة بعد الاستقرار. */
export function altRun(c, s, o = {}) {
  // الطرف الآخر لكل سلك
  const end = { W2: 'n2', W3: 'n3', J3: 'RA1', B3: 'R14', C4: 'K1', D3: 'X13', D5: 'n5', E3: 'S21', E5: 'n5', F5: 'X14', G6: 'K2' }; let q = { ka: 0, k1: 0, k2: 0, ...s };
  for (let i = 0; i < 12; i++) {
    const E = Object.entries(c).filter(e => e[1]).map(([h, id]) => [h, end[id]]); if (!o.stop) E.push(['L', 'n2']); if (o.start) E.push(['n2', 'n3']);
    E.push(['R11', q.ka ? 'R14' : 'R12'], q.k1 && o.t1 ? ['P67', 'P68'] : ['P55', 'P56'], q.k2 && o.t2 ? ['H67', 'H68'] : ['H55', 'H56'], q.k2 ? ['X13', 'X14'] : ['S21', 'S22']);
    const on = new Set(['L']); for (let j = 0; j < E.length; j++) for (const [a, b] of E) { if (on.has(a)) on.add(b); if (on.has(b)) on.add(a); }
    const n = { ka: +on.has('RA1'), k1: +on.has('K1'), k2: +on.has('K2') }; if (Object.keys(n).every(x => n[x] === q[x])) return q; q = n;
  }
  return { ...q, loop: 1 };
}
export function altVerdict(c) {
  const rest = altRun(c, {}), any = q => q.k1 || q.k2 || q.loop, flap = { kind: 'bad', title: 'الكونتاكتور يرتجف', text: 'يجذب ويسقط بلا توقف، لأنه يفتح طريق ملفه بنفسه. راجع 21-22 و13-14: السلك 4 من 22 إلى K1، والسلك 5 على 14.' };
  if (any(rest)) return { kind: 'bad', title: 'يعمل دون أن تضغط', text: 'ما إن رُفع القاطع حتى دار محرك. الكهرباء وصلت إلى السلك 3 دون أن تمر بالتشغيل. السلك 2 مكانه المشترك 11 في KA.' };
  const p = altRun(c, rest, { start: 1 }), r = altRun(c, p);
  if (!any(p)) return { kind: 'dead', title: 'لا يعمل أي محرك', text: 'ضغطت التشغيل ولم يدر محرك. تتبّع: 3 إلى A1 في KA، ومن 14 السلك 3 إلى 21، ثم من 22 السلك 4 إلى K1.' };
  if (p.loop || r.loop) return flap;
  if (!any(r)) return { kind: 'warn', title: 'يتوقف حين تترك الزر', text: 'KA لم يثبّت نفسه. السلك 2 إلى 11، والكبري 3 من A1 إلى 14.' };
  if (any(altRun(c, r, { stop: 1 }))) return { kind: 'bad', title: 'الإيقاف لا يوقف', text: 'ضغطت الإيقاف وبقي محرك يعمل. كل ما بعد KA يجب أن يأتي من السلك 3.' };
  if (r.k1 && r.k2) return { kind: 'bad', title: 'المحركان يعملان معًا', text: 'لا ينتظر أحدهما الآخر. طريق K1 يمر بـ21-22 في K2، وطريق K2 يبدأ من 67-68 في مؤقت K1.' };
  if (r.k2) return { kind: 'warn', title: 'المحرك 2 يبدأ أولًا', text: 'وصلت الكهرباء إلى K2 دون أن تنتظر مؤقت K1. السلك 3 إلى 67، والسلك 5 من 68.' };
  const a = altRun(c, r, { t1: 1 }); if (a.loop) return flap;
  if (a.k1 && a.k2) return { kind: 'bad', title: 'المحركان يعملان معًا', text: 'بدأ المحرك 2 ولم يتوقف الأول. طريق K1 يجب أن يمر بـ21-22 في K2: السلك 3 إلى 21، والسلك 4 من 22.' };
  if (!a.k2) return { kind: 'dead', title: 'المحرك 2 لا يأخذ دوره', text: 'انتهى عدّ مؤقت K1 ولم يدر المحرك 2. تتبّع: 3 إلى 67، ثم 5 من 68 إلى 14 وإلى 55، ثم 6 من 56 إلى A1 في K2.' };
  const b = altRun(c, a, { t2: 1 }); if (b.loop || b.k2 || !b.k1) return { kind: 'warn', title: 'المحرك 2 لا يسلّم الدور', text: 'انتهى عدّ مؤقت K2 وبقي K2 جاذبًا. طريق ملفه يمر بـ55-56 في مؤقته: 5 إلى 55، و6 من 56.' };
  return okay;
}

/* عكس الاتجاه المباشر: pow دخل K2، وcab القفل الكهربائي (A نقطة K1، وB نقطة K2)، وdoor قفل الضواغط (FC مغلق «أمام»، وRC مغلق «خلف») */
export const REV = { pow: { Q1: 'L3', Q3: 'L2', Q5: 'L1' }, cab: { B61: 'W6', B62: 'W7', A61: 'W4', A62: 'W8' }, door: { RC1: 'J3', RC2: 'D6', FC1: 'J5', FC2: 'D4' } };
/** تبديل أي طورين يعكس الدوران. والترتيب نفسه، أو نقل الثلاثة بالدور، يبقيه كما هو. */
export function revPower(c) {
  const p = ['Q1', 'Q3', 'Q5'].map(h => +c[h]?.[1]), odd = (p[0] > p[1]) + (p[0] > p[2]) + (p[1] > p[2]); if (odd % 2) return okay;
  return odd ? { kind: 'warn', title: 'الاتجاه لم ينعكس', text: 'نقلت الأطوار الثلاثة بالدور، فبقي ترتيبها كما هو. بدّل طورين فقط، واترك الثالث في مكانه.' } : { kind: 'warn', title: 'الاتجاه لم ينعكس', text: 'K2 يوصل الأطوار بترتيب K1 نفسه، فيدور المحرك في الاتجاه نفسه. بدّل طورين: L1 إلى 5، وL3 إلى 1.' };
}
/** يحاكي الدائرة: s حالة القطع، وo ‏{f, r, stop: ضاغط مضغوط، weld: كونتاكتور عالق ⁦k1⁩ أو ⁦k2⁩}. */
export function revRun(c, s, o = {}) {
  const end = { W6: 'n6', W7: 'K1', W4: 'n4', W8: 'K2', J3: 'n3', D6: 'n6', J5: 'n5', D4: 'n4' }; let q = { k1: 0, k2: 0, ...s };
  for (let i = 0; i < 12; i++) {
    const E = Object.entries(c).filter(e => e[1]).map(([h, id]) => [h, end[id]]), a = q.k1 || o.weld === 'k1', b = q.k2 || o.weld === 'k2'; if (!o.stop) E.push(['L', 'n2']);
    if (o.f || a) E.push(['n2', 'n3']); if (o.r || b) E.push(['n2', 'n5']); if (!o.f) E.push(['FC1', 'FC2']); if (!o.r) E.push(['RC1', 'RC2']); if (!a) E.push(['A61', 'A62']); if (!b) E.push(['B61', 'B62']);
    const on = new Set(['L']); for (let j = 0; j < E.length; j++) for (const [x, y] of E) { if (on.has(x)) on.add(y); if (on.has(y)) on.add(x); }
    const n = { k1: +on.has('K1'), k2: +on.has('K2') }; if (n.k1 === q.k1 && n.k2 === q.k2) return q; q = n;
  }
  return { ...q, loop: 1 };
}
export function revVerdict(c) {
  const F = revRun(c, {}, { f: 1 }), R = revRun(c, {}, { r: 1 }), fh = revRun(c, F), rh = revRun(c, R), all = [F, R, fh, rh, revRun(c, fh, { r: 1 }), revRun(c, rh, { f: 1 }), revRun(c, {}, { f: 1, r: 1 })];
  if (all.some(q => q.loop)) return { kind: 'bad', title: 'الكونتاكتور يرتجف', text: 'يجذب ويسقط بلا توقف، لأنه يفتح طريق ملفه بنفسه. نقطة K1 المغلقة في طريق K2، ونقطة K2 في طريق K1: السلكان 4 و8 على K1، و6 و7 على K2.' };
  if (all.some(q => q.k1 && q.k2)) return { kind: 'bad', title: 'قصر بين طورين', text: 'جذب K1 وK2 معًا، فالتقى طوران مختلفان. راجع القفلين: كل طريق يمر بمغلق الآخر.' };
  if (!F.k1 && !R.k2 && !F.k2 && !R.k1) return { kind: 'dead', title: 'لا يعمل أي اتجاه', text: 'لا يصل طريق أي ملف كاملًا. تتبّع «أمام»: 3 ثم مغلق «خلف» ثم 6 ثم ⁦61-62⁩ في K2 ثم 7 إلى ملف K1.' };
  if (F.k2 || R.k1) return { kind: 'warn', title: 'الاتجاهان متبادلان', text: 'ضغطت اتجاهًا فعمل الآخر. الأرقام تدلّك: 3 ثم 6 ثم 7 لطريق «أمام»، و5 ثم 4 ثم 8 لطريق «خلف».' };
  if (!F.k1 || !R.k2) return { kind: 'dead', title: `«${F.k1 ? 'خلف' : 'أمام'}» لا يعمل`, text: F.k1 ? 'تتبّع: 5 ثم مغلق «أمام» ثم 4 ثم ⁦61-62⁩ في K1 ثم 8 إلى ملف K2.' : 'تتبّع: 3 ثم مغلق «خلف» ثم 6 ثم ⁦61-62⁩ في K2 ثم 7 إلى ملف K1.' };
  if (!fh.k1 || !rh.k2) return { kind: 'warn', title: 'يتوقف حين تترك الزر', text: 'التثبيت لا يصل إلى الملف. راجع طريق السلكين 3 و5.' };
  if (!all[4].k2 || !all[5].k1) return { kind: 'warn', title: 'لا ينعكس مباشرة', text: 'ضغطت الاتجاه الآخر والمحرك يعمل فلم ينعكس. كل طريق يمر بمغلق ضاغط الاتجاه الآخر، لا بمغلق ضاغطه.' };
  if (revRun(c, {}, { r: 1, weld: 'k1' }).k2 || revRun(c, {}, { f: 1, weld: 'k2' }).k1) return { kind: 'bad', title: 'لا يوجد قفل كهربائي', text: 'لو علق كونتاكتور لجذب الآخر معه، فيحدث قصر. مرّر كل ملف بنقطة ⁦61-62⁩ من الكونتاكتور الآخر.' };
  return okay;
}

/* عكس الدوران بنهاية المشوار: cab داخل اللوحة، وl1 مفتاح طرف «أمام» (P)، وl2 مفتاح طرف «خلف» (R) */
export const SHUT = { cab: { B61: 'W4', A61: 'W6', A14: 'W3', B14: 'W5' }, l1: { P21: 'A3', P22: 'A4', P13: 'A2', P14: 'A5' }, l2: { R21: 'B5', R22: 'B6', R13: 'B2', R14: 'B3' } };
/** يحاكي الدائرة: s حالة القطع، وo ‏{f, r, stop: ضاغط مضغوط، e1, e2: العربة على مفتاح الطرف}. */
export function shutRun(c, s, o = {}) {
  const end = { W3: 's3', W4: 's4', W5: 's5', W6: 's6' }; let q = { k1: 0, k2: 0, ...s };
  for (let i = 0; i < 14; i++) {
    const E = Object.entries(c).filter(e => e[1]).map(([h, id]) => [h, end[id] || (id[1] === '2' ? 'n2' : 's' + id[1])]); E.push(['A14', 'n3'], ['B14', 'n5']); if (!o.stop) E.push(['L', 'n2']);
    if (o.f || q.k1) E.push(['n2', 'n3']); if (o.r || q.k2) E.push(['n2', 'n5']); if (!q.k1) E.push(['A61', 'K2']); if (!q.k2) E.push(['B61', 'K1']);
    E.push(o.e1 ? ['P13', 'P14'] : ['P21', 'P22'], o.e2 ? ['R13', 'R14'] : ['R21', 'R22']);
    const on = new Set(['L']); for (let j = 0; j < E.length; j++) for (const [x, y] of E) { if (on.has(x)) on.add(y); if (on.has(y)) on.add(x); }
    const n = { k1: +on.has('K1'), k2: +on.has('K2') }; if (n.k1 === q.k1 && n.k2 === q.k2) return q; q = n;
  }
  return { ...q, loop: 1 };
}
export function shutVerdict(c) {
  const any = q => q.k1 || q.k2 || q.loop, F = shutRun(c, {}, { f: 1 }), R = shutRun(c, {}, { r: 1 }), fh = shutRun(c, F), rh = shutRun(c, R), a = shutRun(c, fh, { e1: 1 }), ah = shutRun(c, a), b = shutRun(c, rh, { e2: 1 }), bh = shutRun(c, b), all = [F, R, fh, rh, a, ah, b, bh];
  if (any(shutRun(c, {}))) return { kind: 'bad', title: 'تتحرك دون أن تضغط', text: 'ما إن وصلت الكهرباء حتى تحركت العربة. وصل السلك 2 إلى نقطة مغلقة. مكانه 13، وهي مفتوحة في الراحة.' };
  if (all.some(q => q.loop)) return { kind: 'bad', title: 'الكونتاكتور يرتجف', text: 'يجذب ويسقط بلا توقف. راجع الأرقام: 3 ثم 4 لطريق K1، و5 ثم 6 لطريق K2.' };
  if (all.some(q => q.k1 && q.k2)) return { kind: 'bad', title: 'قصر بين طورين', text: 'جذب K1 وK2 معًا. السلك 4 يمر بـ⁦61⁩ في K2، والسلك 6 يمر بـ⁦61⁩ في K1.' };
  if (F.k2 || R.k1) return { kind: 'warn', title: 'الاتجاهان متبادلان', text: 'ضغطت اتجاهًا فتحركت العربة في الآخر، ومفتاح الطرف لا يوقفها. السلك 4 إلى ⁦61⁩ في K2، والسلك 6 إلى ⁦61⁩ في K1.' };
  if (!F.k1 || !R.k2) return { kind: 'dead', title: `«${F.k1 ? 'خلف' : 'أمام'}» لا يعمل`, text: F.k1 ? 'تتبّع: 5 من ⁦14⁩ في K2، ثم ⁦21-22⁩ في LS2، ثم 6 إلى ⁦61⁩ في K1.' : 'تتبّع: 3 من ⁦14⁩ في K1، ثم ⁦21-22⁩ في LS1، ثم 4 إلى ⁦61⁩ في K2.' };
  if (!fh.k1 || !rh.k2) return { kind: 'warn', title: 'تتوقف حين تترك الزر', text: 'التثبيت لا يصل إلى الملف. راجع السلكين 3 و5 على الطرف ⁦14⁩ في K1 وK2.' };
  if (a.k1 || b.k2) return { kind: 'bad', title: 'لم تتوقف عند الطرف', text: `اصطدمت العربة بالنهاية. مفتاح ${a.k1 ? 'LS1' : 'LS2'} يجب أن يقطع الطريق بنقطته المغلقة ⁦21-22⁩.` };
  if (!a.k2 || !b.k1) return { kind: 'warn', title: 'توقفت ولم ترجع', text: `وصلت إلى ${a.k2 ? 'LS2' : 'LS1'} ووقفت. نقطته المفتوحة ⁦13-14⁩ توصل السلك 2 إلى السلك ${a.k2 ? 3 : 5}، فيبدأ الاتجاه الآخر.` };
  if (!ah.k2 || !bh.k1) return { kind: 'warn', title: 'رجعت ثم توقفت', text: 'ما إن ابتعدت العربة عن المفتاح حتى توقفت. التثبيت ⁦13-14⁩ في الكونتاكتور لا يصل. راجع السلكين 3 و5.' };
  if (any(shutRun(c, fh, { stop: 1 })) || any(shutRun(c, rh, { stop: 1 }))) return { kind: 'bad', title: 'الإيقاف لا يوقف', text: 'ضغطت الإيقاف وبقيت العربة تتحرك. كل الطرق تبدأ من السلك 2.' };
  return okay;
}

/* ---------- ألعاب المواقف ---------- */
export const DEV = [['الغلاية', 2200], ['المدفأة', 2000], ['المحمصة', 900], ['المصباح', 10]];
/** قدرة الجهاز i. في حالتي التماس والتسرب تعمل المدفأة على وضعها المنخفض، فلا يختلط السبب بالحمل الزائد. */
export const devWatts = (i, fault) => (i === 1 && fault ? 500 : DEV[i][1]);
/** «القاطع يفصل»: on أي جهاز موصول، وfault {kind, i}. القاطع 16A والجهد 230V. */
export function tripState(on, fault, max = 16) { const amps = DEV.reduce((a, d, i) => a + (on[i] ? devWatts(i, fault) : 0), 0) / 230; return { amps, kind: fault && on[fault.i] ? fault.kind : amps > max ? 'over' : '' }; }
/** إيقاع الضغط على الصدر من أوقات الضغطات (ms). المطلوب 100 إلى 120 في الدقيقة، وnear بفارق 8 لخطأ اللمس. */
export function cprRate(t) { if (t.length < 3) return { rate: 0, ok: false, near: false }; const rate = Math.round(60000 * (t.length - 1) / (t.at(-1) - t[0])); return { rate, ok: rate >= 100 && rate <= 120, near: rate >= 92 && rate <= 128 }; }
/** «أصلح الجهاز»: قطع الطريق بالترتيب، وقراءة المقاومة لكل نقطة. fault: قطعة مقطوعة، أو leak، أو null. */
export const PARTS = ['fuse', 'cord', 'sw', 'cut', 'heat', 'back'];
export function fixRead(fault, spot, ohms) {
  if (spot === 'earth') return fault === 'leak' ? 1200 : Infinity;
  if (spot === 'all') return PARTS.includes(fault) ? Infinity : ohms;
  return spot === fault ? Infinity : spot === 'heat' ? ohms : 0.2;
}
/** سخان بمفتاح قطبين. iL وiN دخل المفتاح، وoL وoN خرجه، وe أرضيه، وtL وtN وtE أطراف السخان. NO: المحايد الذاهب إلى السخان. */
export function boilerVerdict(at) {
  const p1 = [at.iL, at.oL], p2 = [at.iN, at.oN], has = (p, ...k) => k.every(q => p.includes(q));
  if (at.e !== 'E') return ['L', 'K'].includes(at.e) ? { kind: 'shock', title: 'هيكل السخان مكهرب', text: 'وصل الطور إلى طرف الأرضي، فصار خزان السخان ومواسير الماء مكهربة. الأخضر والأصفر وحده في طرف الأرضي.' } : { kind: 'trip', title: 'سقطت حماية التسرب', text: 'سلك المحايد في طرف الأرضي، فرجع التيار من طريق الحماية. الأزرق مكانه N.' };
  if (has(p1, 'E') || has(p2, 'E')) return leak;
  if (has(p1, 'L', 'N') || has(p2, 'L', 'N')) return { kind: 'bang', title: 'تماس داخل المفتاح', text: 'البني وأزرق المصدر على قطب واحد. حين يُغلق المفتاح يصل بينهما مباشرة. الدخل IN فيه سلكا المصدر، كل واحد على قطب.' };
  const t = v => (v === 'NO' ? 'N' : v), heat = earthed({ L: t(at.tL), N: t(at.tN), E: at.tE }, 'خزان السخان');
  if (heat.kind !== 'ok') return heat;
  if (has(p1, 'L', 'NO') || has(p2, 'L', 'NO')) return { kind: 'warn', lit: true, title: 'يعمل، والقطبان متقاطعان', text: 'خرج المفتاح معكوس: الطور يذهب إلى السخان بالسلك الأزرق. من يفتح السخان بعدك سيثق باللون ويُصعق. البرتقالي في خرج L، والأزرق في خرج N.' };
  if (at.iL === 'L' && at.iN === 'N') return okay;
  return { kind: 'warn', lit: true, title: 'المفتاح مقلوب', text: 'سلكا المصدر ليسا على جهة IN، كل واحد في حرفه. يسخن الماء، لكن المطفأ لا يكون حيث يتوقعه من يصونه: يبقى الجهد على الجهة المكتوب عليها OUT. المصدر في IN دائمًا.' };
}
/** حساس الحركة: mL طور دائم، وmN محايد، وmO خرج إلى اللمبة. */
export function motionVerdict(at) {
  if (at.mN === 'N' && at.mL === 'L') return okay;
  if (at.mO === 'N' && at.mL === 'L') return { kind: 'bang', title: 'تماس عند أول حركة', text: 'المحايد في الخرج والطور في L. حين يغلق الحساس تلامسه يصل بينهما مباشرة. الأزرق مكانه N، والبرتقالي في L1.' };
  if (at.mO === 'K') return { kind: 'dead', title: 'الحساس لا يعمل', text: 'البني والأزرق معكوسان. صار الخرج على المحايد، فلا يصل الطور إلى اللمبة. البني في L والأزرق في N.' };
  return { kind: 'dead', title: 'لا يستجيب لأحد', text: 'الحساس جهاز صغير يحتاج طورًا دائمًا في L ومحايدًا في N ليعمل هو أولًا. ثم يخرج الطور من L1 إلى اللمبة بالبرتقالي.' };
}
/** خلية ضوئية: التوصيل كحساس الحركة، والخطأ يظهر عند الغروب. */
export function duskVerdict(at) {
  if (at.mN === 'N' && at.mL === 'L') return okay;
  if (at.mO === 'N' && at.mL === 'L') return { kind: 'bang', title: 'تماس عند الغروب', text: 'المحايد في الخرج والطور في L. حين تغلق الخلية مفتاحها يتصلان مباشرة. الأزرق مكانه N، والبرتقالي في L1.' };
  if (at.mO === 'K') return { kind: 'dead', title: 'الخلية لا تعمل', text: 'البني والأزرق معكوسان، فصار الخرج على المحايد ولا يصل الطور إلى اللمبة. البني في L والأزرق في N.' };
  return { kind: 'dead', title: 'لا تضيء في الظلام', text: 'الخلية نفسها جهاز يحتاج طورًا دائمًا في L ومحايدًا في N. ثم يخرج الطور من L1 إلى اللمبة بالبرتقالي.' };
}
/** وحدة Wi-Fi: طرفا L متصلان في داخلها، والريليه بين L وO، وSW دخل المفتاح. at: ‏{rN, r1, r2, rS, rO, sC, s1}. */
export function smartVerdict(at) {
  const L = [at.r1, at.r2], has = k => L.includes(k), fed = has('L') && at.rN === 'N';
  if (has('L') && has('N')) return { kind: 'bang', title: 'تماس في لحظته', text: 'البني والأزرق في طرفي L، وهما متصلان معًا داخل الوحدة. فاتصل الطور بالمحايد مباشرة. الأزرق مكانه N.' };
  if (has('L') && has('K')) return { kind: 'warn', lit: true, title: 'مضاءة دائمًا', text: 'البرتقالي في L، فاللمبة على الطور مباشرة دون الريليه. لا الجوال يطفئها ولا المفتاح. مكان البرتقالي O.' };
  if (fed && at.rO === 'N') return { kind: 'bang', title: 'تماس عند أول أمر', text: 'المحايد في O. حين يغلق الريليه يتصل الطور به مباشرة.' };
  if (has('N') && at.rN === 'L') return { kind: 'dead', title: 'الطور والمحايد معكوسان', text: 'صار طرفا L على المحايد، فيخرج من O محايد لا طور، ولا تضيء اللمبة. البني في L والأزرق في N.' };
  if (!fed) return { kind: 'dead', title: 'الوحدة ميتة', text: 'لا يراها الجوال، لأنها بلا كهرباء. تحتاج أولًا البني في L والأزرق في N، ثم تعمل.' };
  if (at.rO === 'K') return okay;   // بقي سلكا المفتاح: يعملان في أي ترتيب
  return { kind: 'dead', title: 'الريليه يعمل واللمبة لا', text: 'تسمع نقرة الريليه من الجوال، لكن البرتقالي ليس في O، فلا تصل كهرباء الريليه إلى اللمبة. والأسود مكانه SW.' };
}
/** حد المقبس الذكي: التيار، ومنع المحركات الكبيرة. */
export const smartPlugCheck = (watts, motor = false, max = 13) => { const amps = watts / 230; return { amps, ok: amps <= max && !(motor && watts > 120), why: amps > max ? 'amps' : motor && watts > 120 ? 'motor' : '' }; };
/** وحدة الستارة ومحركها. c1 وc2 خرجا الوحدة، وmA وmB ملفا المحرك. rev: الاتجاه معكوس. */
export function curtainVerdict(at) {
  if (at.cL === 'L' && at.cN !== 'N' && (at.c1 === 'N' || at.c2 === 'N')) return { kind: 'dead', title: 'الوحدة ميتة', text: 'الأزرق في خرج الوحدة لا في N، فلا تكتمل دائرتها ولا يراها الجوال. ولو كانت تعمل لحدث تماس عند أول أمر.' };
  if (at.cL === 'N' && at.cN === 'L') return { kind: 'dead', title: 'الطور والمحايد معكوسان', text: 'يخرج من O1 وO2 محايد لا طور، والمحرك بين محايدين لا يدور. البني في L والأزرق في N.' };
  if (at.cL !== 'L' || at.cN !== 'N') return { kind: 'dead', title: 'الوحدة ميتة', text: 'لا يراها الجوال، لأنها بلا كهرباء. البني في L والأزرق في N أولًا.' };
  if (['K', 'DN'].includes(at.mE)) return { kind: 'shock', title: 'هيكل المحرك مكهرب', text: 'سلك من خرج الوحدة في طرف الأرضي، فتصير السكة المعدنية مكهربة عند أول حركة. الأخضر والأصفر وحده في طرف الأرضي.' };
  if (at.mE === 'N') return leak;
  if (at.mN !== 'N') return { kind: 'dead', title: 'يطن ولا يدور', text: 'المحايد ليس في الطرف المشترك، فيمر التيار في الملفين معًا ويتعاكسان. اقطعه سريعًا قبل أن يسخن المحرك. الأزرق مكانه N.' };
  return { ...okay, rev: (at.c1 === 'K') !== (at.mA === 'K') };
}
/** مروحة سقف ومنظم سرعتها. */
export function ceilVerdict(at) {
  const v = earthed({ L: at.fL, N: at.fN, E: at.fE }, 'جسم المروحة'); if (v.kind === 'warn') return { kind: 'warn', lit: true, title: 'تدور، لكن بخطر خفي', text: 'الطور دخل طرف N والمحايد طرف L. تدور المروحة، لكن من يفتحها لاحقًا يثق بالحروف فيخطئ. اعكس السلكين.' };
  if (v.kind !== 'ok') return v;
  return at.gL === 'L' ? okay : { kind: 'warn', lit: true, title: 'المنظم مقلوب', text: 'الطور دخل من OUT وخرج من L. قد تدور المروحة مع منظم بمكثفات كهذا، لكن غيره قد يتلف، ومن يفتحه لاحقًا يثق بالحروف فيخطئ. البني في L والبرتقالي في OUT.' };
}
/** عوامة الخزان: jC الأسود المشترك، jB الأزرق (يتصل والعوامة منخفضة)، jN البني (يتصل والعوامة مرتفعة). over: تعمل المضخة والخزان ممتلئ. */
export function tankVerdict(at) {
  const v = earthed({ L: at.pL, N: at.pN, E: at.pE }, 'جسم المضخة'); if (v.kind === 'shock' || v.kind === 'trip' || v.kind === 'bang') return v;
  if (!at.jC) return { kind: 'dead', title: 'المضخة لا تعمل أبدًا', text: 'السلك المشترك الأسود بلا وصل. العوامة تصل الأسود بالأزرق أو بالبني، ولا تصل الأزرق بالبني أبدًا. البني في الأسود، والبرتقالي في الأزرق.' };
  if (at.jN) return { kind: 'warn', over: true, title: 'الخزان يفيض!', text: 'استعملت سلك العوامة البني، وهو يتصل حين ترتفع. فتعمل المضخة والخزان ممتلئ، وتتوقف حين يفرغ. هذا توصيل التفريغ. وللملء استعمل الأزرق.' };
  return v.kind === 'warn' ? { kind: 'warn', lit: true, title: 'تعمل، لكن بخطر خفي', text: 'الطور دخل طرف N في المضخة والمحايد طرف L. اعكس السلكين.' } : v;
}
/** عوامة بفارق: تعمل تحت 30٪ وتتوقف عند 90٪، وبينهما تبقى على حالها. */
export const floatStep = (level, on) => (level <= 30 ? true : level >= 90 ? false : on);
/** خلية ضوئية بفارق: تضيء تحت العتبة، وتطفئ عند ضعفها. */
export const duskStep = (lux, set, on) => (lux < set ? true : lux > set * 2 ? false : on);
/** شاحن سيارة 32 أمبير: قاطع a، وسلك mm، وحماية rcd: ‏A6 أو AC أو none. */
export function evVerdict(a, mm, rcd) {
  if (rcd === 'none') return { kind: 'shock', title: 'لا شيء يحميك من التسرب', text: 'السيارة هيكل معدني كبير تلمسه وأنت على أرض مبللة. دون حماية تسرب لا يفصل القاطع لو تسرب التيار إلى الهيكل.' };
  if (rcd === 'AC') return { kind: 'warn', title: 'حماية قد لا ترى التسرب', text: 'بطارية السيارة تعمل بتيار مستمر. لو تسرب جزء منه أضعف حساسية النوع AC، فقد لا يفصل عند الحاجة. لذلك نحتاج النوع A مع كشف 6 ملي أمبير مستمر.' };
  if (a < 32) return { kind: 'trip', title: 'فصل القاطع', text: `الشاحن يسحب 32 أمبير، والقاطع ${a}. ثبت دقائق ثم فصل. الحمل الذي يعمل ساعات يحتاج قاطعًا أعلى من تياره.` };
  if (mm < 6) return { kind: 'bang', title: 'السلك يحترق', text: `سلك ${mm} مم² لا يتحمل 32 أمبير ساعات طويلة. سخن حتى ذاب عازله، والقاطع ${a} لم يفصل لأن التيار أقل من حده.` };
  if (a > 40) return { kind: 'warn', title: 'السلك بلا حماية', text: `القاطع ${a} يسمح بتيار أكبر مما يتحمله سلك ${mm} مم² في مثالنا. لو تعطل الشاحن وسحب 55 أمبير احترق السلك قبل أن يفصل القاطع.` };
  return okay;
}
/** بيت على الشمس: ألواح 1.6 كيلوواط وبطارية تخزن 2 كيلوواط ساعة. on: الأحمال، وsun: ‏1 صافٍ و0.2 غائم. من السادسة صباحًا أربعًا وعشرين ساعة. */
export const SOLAR = [['الثلاجة', 40, 0, 24], ['الإنارة', 40, 18, 24], ['التلفاز', 100, 18, 23], ['المروحة', 50, 20, 30], ['المكيف', 900, 20, 30]];
export function solarRun(on, sun = 1) {
  const cap = 2, hours = []; let soc = 0.5, dead = 0, made = 0, used = 0;
  for (let h = 6; h < 30; h++) { const pv = h < 18 ? 0.88 * sun * Math.sin(Math.PI * (h - 5.5) / 12) : 0, load = SOLAR.reduce((a, [, W, s, e], i) => a + (on[i] && ((h >= s && h < e) || (h % 24 >= s && h % 24 < e)) ? W : 0), 0) / 1000; made += pv; used += load; soc = Math.min(cap, soc + pv - load); if (soc < 0 && !dead) dead = h; soc = Math.max(0, soc); hours.push({ h, pv, load, soc: soc / cap, dead: !!dead }); }
  return { hours, dead, made, used };
}
/** فاتورة شهر: لكل جهاز خيارات ‏[الوصف، كيلوواط ساعة، ما تخسره من الراحة]. الأرقام مثال تقريبي. */
export const BILL = [
  ['المكيف', [['12 ساعة على 18 درجة', 360, 0], ['12 ساعة على 24 درجة', 250, 0], ['8 ساعات على 24 درجة', 170, 1], ['مطفأ', 0, 3]]],
  ['سخان الماء', [['يعمل طوال اليوم', 240, 0], ['خزان معزول ومؤقت', 185, 0], ['خزان معزول ومؤقت، وحمّام أقصر', 120, 1], ['مطفأ', 0, 3]]],
  ['الإنارة', [['10 لمبات قديمة 50W', 75, 0], ['10 لمبات LED ‏7W', 11, 0]]],
  ['الغسالة', [['ماء ساخن، نصف حمولة', 30, 0], ['ماء بارد، حمولة كاملة', 10, 0]]],
  ['الثلاجة', [['ملاصقة للجدار وملفها مغبر', 60, 0], ['نظيفة وحولها هواء', 45, 0]]],
  ['التلفاز والشواحن', [['في وضع الاستعداد دائمًا', 15, 0], ['تُفصل بعد الاستعمال', 3, 0]]]];
export const billSum = pick => pick.reduce((a, k, i) => { const [, kwh, loss] = BILL[i][1][k]; return { kwh: a.kwh + kwh, loss: a.loss + loss }; }, { kwh: 0, loss: 0 });
