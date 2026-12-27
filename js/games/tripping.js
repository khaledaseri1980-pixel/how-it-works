// «القاطع يفصل»: ثلاثة أسباب (حمل زائد، وتماس، وتسرب)، ولكل سبب علامة. الحكم tripState في rules.js.
import { M, group, slab, v3 } from './scene.js';
import { DEV, ampTxt, tripState } from './rules.js';
import { face, ground, kit, mix, note, pages, plug, unit, wire } from './story.js';

const X = [-6.6, -2.2, 2.2, 6.6], TOP = -5, FULL = [0, 1.4, 18.6, 23.5], BOARD = [0, 6, 9.5, 8];
const WHY = { over: 'حمل زائد', short: 'تماس (قصر)', leak: 'تسرب إلى الأرضي' }, SIGN = {
  over: 'الحمل الزائد لا يفصل فورًا. يثبت القاطع حتى يسخن، من دقائق إلى ساعة أو أكثر، ثم يفصل. وفي هذا الوقت يسخن السلك أيضًا. وجهاز القياس يريك تيارًا فوق 16 أمبير.',
  short: 'التماس يفصل القاطع في اللحظة نفسها ومعه صوت، لأن الطور لامس المحايد فاندفع تيار هائل.',
  leak: 'التسرب يُسقط ذراع حماية التسرب لا ذراع القاطع، ومن غير صوت قوي، لأن التيار المتسرب صغير جدًا.' };

function game(g, w) {
  const S = w.S; ground(S, -13); S.add(slab(24, 0.6, 7, 0.1, M.std(0x9a7350), [0, TOP - 0.35, 0.05]), slab(23, 7, 5.6, 0.1, M.std(0xe2ded2), [0, TOP - 4.2, 0.05]));
  const mcb = unit(1, 'C16', 'قاطع', M.dark()), rcd = unit(2, 'حماية التسرب', '30mA', M.std(0x1f63c4)); mcb.position.set(1.7, 6, 0.4); rcd.position.set(-1, 6, 0.4);
  S.add(slab(8, 6.4, 0.5, 0.4, M.std(0xe6dcc0), [0, 6, 0]), slab(6, 0.7, 0.1, 0.05, M.steel(), [0, 6, 0.45]), mcb, rcd);
  const items = [kit.kettle(), kit.heater(), kit.toaster(), kit.lamp()], plugs = X.map(x => { const p = plug(); S.add(face(x, -1.4), p); return p; }), cords = X.map(() => { const c = group(); S.add(c); return c; });
  items.forEach((o, i) => { o.position.set(X[i], TOP, 3.4); S.add(o); });
  let on = [1, 1, 1, 1], live = true, fault = null, seen = new Set();
  const lay = i => { const x = X[i], p = on[i] ? v3(x, -1.4, 0.45) : v3(x - 1.6, TOP + 0.9, 5.4); plugs[i].position.copy(p); cords[i].children.forEach(m => m.geometry.dispose()); cords[i].clear(); cords[i].add(wire([[p.x, p.y - 1.2, p.z + 0.4], [p.x - 0.5, Math.max(TOP + 0.2, p.y - 2.6), p.z + 0.8], [x - 1, TOP + 0.15, 1.9], [x, TOP + 0.4, 2.2]])); };
  const paint = () => items.forEach((o, i) => { lay(i); o.on(live && on[i] ? 1 : 0); }), amps = () => ampTxt(tripState(on, fault).amps);
  const reset = () => { w.clear(); w.lights(1); on = [1, 1, 1, 1]; seen = new Set(); live = false; mcb.set(true); rcd.set(true); paint(); };
  const drop = kind => { live = false; (kind === 'leak' ? rcd : mcb).set(false); if (kind === 'short') { g.sound('bang'); g.flash(); w.spark(v3(1.7, 6, 2), 'bang'); } else g.sound('breaker'); paint(); g.meter('0 A', kind === 'leak' ? 'سقطت حماية التسرب' : 'سقط القاطع'); };
  const demo = kind => { reset(); if (kind !== 'over') on = [0, 0, 1, 1]; live = true; paint(); w.view(...BOARD); g.meter(kind === 'over' ? '22.2 A' : amps(), kind === 'over' ? 'فوق 16 أمبير' : 'التيار', 0); w.wait(kind === 'over' ? 1.8 : 0.6, () => drop(kind)); };

  const intro = { name: 'الشرح', enter() { shuffle(); fault = null; reset(); live = true; paint(); w.view(...FULL, g.first); g.notes(note('حماية التسرب', -2, 10, 2, 'org'), note('القاطع', 2.4, 10), note('أجهزة على دائرة واحدة', 0, -8, 5, 'src')); pages(g, [
    'القاطع لا يفصل عبثًا. هو يخبرك أن في الدائرة خطرًا. ومن يعيده مرارًا دون أن يعرف السبب يعطّل الإنذار ويترك الحريق.',
    'هنا حارسان. القاطع C16 يحمي السلك: يفصل إن زاد التيار على 16 أمبير طويلًا، أو قفز فجأة. وحماية التسرب تحمي جسمك: تفصل إن خرج التيار ولم يرجع كله.',
    [`السبب الأول: حمل زائد.\n${SIGN.over}`, () => { g.notes(); demo('over'); }], [`السبب الثاني: تماس.\n${SIGN.short}`, () => demo('short')], [`السبب الثالث: تسرب.\n${SIGN.leak}`, () => demo('leak')],
    ['الطريقة: افصل فيش الأجهزة كلها، وارفع القاطع، ثم أعدها واحدًا بعد آخر. الذي يفصل عنده القاطع هو المتهم. والآن ثلاث حالات، والسبب مختلف في كل مرة.', () => { g.meter(); w.view(...FULL); }]], g.next); } };

  const LAST = { over: 'الأجهزة كلها سليمة، لكنها كثيرة على دائرة واحدة. شغّل الغلاية والمدفأة في وقتين مختلفين، أو انقل إحداهما إلى دائرة أخرى. ولا تضع قاطعًا أكبر، فيحترق السلك داخل الجدار.', short: 'في سلكها أو داخلها طور لامس المحايد. أبعدها ولا تستعملها حتى يصلحها فني.', leak: 'عازل في داخلها تلف أو تبلل، فوصل الطور إلى هيكلها. لولا الحماية لصعقتك عند لمسها. أبعدها حتى تُصلح.' };
  let cases = []; const shuffle = () => { cases = mix(['over', 'short', 'leak']).map(k => [k, Math.floor(Math.random() * 3)]); }; shuffle();
  const kase = n => { let kind, bad; return ({ name: `الحالة ${['الأولى', 'الثانية', 'الثالثة'][n]}`, enter() { [kind, bad] = cases[n];
    fault = kind === 'over' ? null : { kind, i: bad }; reset(); (kind === 'leak' ? rcd : mcb).set(false); g.sound('breaker'); g.meter('0 A', 'مفصول');
    const down = () => !mcb.on || !rcd.on, tags = () => g.notes(...X.map((x, i) => note(DEV[i][0], x, 1.5, 1, on[i] ? 'org' : '')));
    const hub = msg => { w.view(...FULL); tags(); g.say(msg || (down() ? 'الكهرباء مفصولة. المس جهازًا لتنزع فيشه أو تعيده، ثم ارفع الذراع.' : 'الكهرباء تعمل. أعد الأجهزة واحدًا بعد آخر وراقب.'), ...(down() ? [['ارفع الذراع', raise]] : []), ...(['over', 'short', 'leak'].some(k => seen.has(k)) ? [['عرفت السبب', guess]] : []));
      g.targets(X.map((x, i) => ({ id: 'd' + i, label: `${on[i] ? 'انزع' : 'أدخل'} فيش ${DEV[i][0]}`, big: true, on: !!on[i], at: () => v3(x, TOP + 1.6, 4.6), tap() { on[i] = on[i] ? 0 : 1; g.sound('snap'); paint(); if (live) check(`${on[i] ? 'أدخلت' : 'نزعت'} فيش ${DEV[i][0]}. `); else hub(); } }))); };
    const raise = () => { g.say('نرفع الذراع…'); g.targets([]); g.notes(); w.view(...BOARD); w.wait(0.7, () => { mcb.set(true); rcd.set(true); g.sound('breaker'); live = true; paint(); check(''); }); };
    const check = pre => { const v = tripState(on, fault); g.meter(`${ampTxt(v.amps)} A`, v.amps > 16 ? 'فوق 16 أمبير' : 'ضمن الحد', v.amps <= 16); if (!v.kind) { seen.add('ok'); hub(`${pre}ثبتت الكهرباء، والتيار ${ampTxt(v.amps)} أمبير. ${on.every(k => !k) ? 'إذن الأسلاك في الجدار سليمة.' : 'إذن الموصول الآن سليم معًا.'}`); return; }
      g.targets([]); g.say('…'); const after = () => { seen.add(v.kind); hub(`${pre}${v.kind === 'over' ? 'ثبت القاطع مدة ثم فصل بهدوء، وكان التيار فوق حده. اختصرنا الوقت: قد تكون المدة دقائق، وقد تزيد على ساعة.' : v.kind === 'short' ? 'فصل القاطع في لحظته، ومعه صوت قوي.' : 'سقطت ذراع حماية التسرب، وبقيت ذراع القاطع مرفوعة.'} فماذا تستنتج؟`); };
      if (v.kind === 'over') { g.say('ثبت القاطع… ننتظر ونراقب التيار.'); w.view(...BOARD); w.wait(2.6, () => { drop('over'); w.wait(0.6, after); }); } else w.wait(0.35, () => { drop(v.kind); w.wait(0.9, after); }); };
    const guess = () => { g.targets([]); g.say('ما السبب؟', ...Object.entries(WHY).map(([k, t]) => [t, () => { if (k !== kind) { g.sound('warn'); g.say(`ليس هذا السبب. ${SIGN[k]} وهذا ليس ما حدث هنا.`, ['أكمل الفحص', () => hub()]); return; } if (kind === 'over') done(); else who(); }]), ['أجرّب أكثر', () => hub()]); };
    const who = () => { w.view(...FULL); g.say(`صحيح: ${WHY[kind]}. وفي أي جهاز؟ المسه.`, ['أجرّب أكثر', () => hub()]); g.targets(X.map((x, i) => ({ id: 'c' + i, label: DEV[i][0], big: true, at: () => v3(x, TOP + 1.6, 4.6), tap() { if (i === bad) { done(); return; } g.sound('warn'); g.targets([]); g.say(`${DEV[i][0]} ${i === 3 ? 'سليم. أدخل فيشه وحده' : 'سليمة. أدخل فيشها وحدها'} وارفع الذراع، وستراها تثبت.`, ['أكمل الفحص', () => hub()]); } }))); };
    const done = () => { g.targets([]); g.sound('ok'); g.notes(); if (kind !== 'over') on[bad] = 0; else on[1] = 0; mcb.set(true); rcd.set(true); live = true; paint(); g.meter(`${amps()} A`, 'ضمن الحد', 1); g.say(`${kind === 'over' ? 'صحيح: حمل زائد' : `صحيح: ${WHY[kind]} في ${DEV[bad][0]}`}.\n${LAST[kind]}`, ['تابع', () => { g.meter(); if (n < 2) g.next(); else g.win({ title: 'عرفت لغة القاطع', text: 'بعد مدة وبهدوء: حمل زائد. في لحظته مع صوت: تماس. وذراع حماية التسرب وحدها: تسرب. وإن فصل والأجهزة كلها منزوعة فالعطل في أسلاك البيت، وهذا عمل كهربائي.' }); }]); };
    hub(n ? 'الشكوى نفسها: «القاطع يفصل كل مرة». لكن السبب مختلف. ابدأ الفحص.' : 'الشكوى: «القاطع يفصل كل مرة». أربعة أجهزة على دائرة واحدة. ابدأ بنزع ما تريد، ثم ارفع الذراع.');
  } }); };
  return [intro, ...[0, 1, 2].map(kase)];
}
export default { holes: [], build: game };
