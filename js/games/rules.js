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
