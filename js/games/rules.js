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
