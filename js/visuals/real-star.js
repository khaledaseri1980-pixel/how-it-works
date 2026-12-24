// علبة توصيل محرك ثلاثي الأطوار: ستة براغٍ وجسور نحاس، توضع أفقية فتصير نجمة أو رأسية فتصير دلتا.
import { plate } from './real-ctrl.js';
import { box, cyl, dots, make3, mat, one, prop } from './real-kit.js';

const X = [-1.3, 0, 1.3], TOP = ['W2', 'U2', 'V2'], LOW = ['U1', 'V1', 'W1'], WIRE = [0x7a4a2a, 0x23272e, 0x8d949c], BRASS = 0xd9a441, HI = 2.75, LO = 1.45;
const tag = (o, t) => { o.userData.tag = t; return o; };
const scene = () => {
  const stud = (x, y, t) => tag(one(cyl(0.3, 0.12, mat(0x8d949c), [x, y, 0.32], 'z'), cyl(0.12, 0.75, mat(BRASS), [x, y, 0.5], 'z'), cyl(0.22, 0.16, mat(BRASS), [x, y, 0.66], 'z')), t);
  const bar = (x, y, w, h) => tag(one(box(w, h, 0.1, mat(0xd08a4a), [x, y, 0.48])), 'جسر نحاس');
  const star = [bar(-0.65, HI, 1.6, 0.26), bar(0.65, HI, 1.6, 0.26)], delta = X.map(x => bar(x, (HI + LO) / 2, 0.26, 1.62));
  const run = X.map((x, i) => dots([[x, -0.35, 0.75], [x, 0.7, 0.75], [x, LO - 0.2, 0.7]], 6, 0.07, 0xf57c14)), wires = X.map((x, i) => tag(one(cyl(0.13, 1.75, mat(WIRE[i]), [x, 0.4, 0.6])), 'L' + (i + 1)));
  const mo = prop('motor', 2.4, [3.9, 0, -0.3]); let mode = 'star';
  return make3([box(4.6, 3.9, 0.25, 'navy', [0, 2, -0.15]), ...[-2.2, 2.2].map(x => box(0.2, 3.9, 0.9, 'navy', [x, 2, 0.2])), box(4.6, 0.2, 0.9, 'navy', [0, 3.9, 0.2]), box(4.6, 0.2, 0.9, 'navy', [0, 0.1, 0.2]), tag(box(4.2, 2.75, 0.3, mat(0xe9dcc3), [0, 2.15, 0.1]), 'لوح العزل'), ...X.flatMap((x, i) => [plate(TOP[i], [x, HI + 0.52, 0.27]), plate(LOW[i], [x + 0.48, LO - 0.42, 0.27])]),
    ...X.flatMap((x, i) => [stud(x, HI, TOP[i]), stud(x, LO, LOW[i])]), ...star, ...delta, ...wires, ...run, tag(one(cyl(0.16, 0.2, mat(0x3f9b46), [-1.8, 0.55, 0.3], 'z'), cyl(0.09, 1.1, mat(0x3f9b46), [-1.8, 0.05, 0.5])), 'الأرضي PE'), mo], {
    c: [1.1, 1.9, 0], R: 3.7, view: [-0.12, 0.12], init: { k2: 'star' }, ctl: [['k2', 'التوصيل', [['star', 'نجمة'], ['delta', 'دلتا'], ['open', 'بلا جسور']]]],
    set(s) { mode = s.k2; star.forEach(b => { b.visible = mode === 'star'; }); delta.forEach(b => { b.visible = mode === 'delta'; }); run.forEach(r => r.go(mode === 'open' ? 0 : 1)); },
    tick(dt) { run.forEach(r => r.run(dt)); if (mode !== 'open') mo.turn(dt * 7); return true; },
    labels: () => X.map((x, i) => ['L' + (i + 1), [x, -0.75, 0.7]]),
    say: s => ({ star: 'نجمة: جسران أفقيان يجمعان W2 وU2 وV2 في نقطة واحدة. الأطوار الثلاثة على الصف الأسفل.', delta: 'دلتا: ثلاثة جسور رأسية، كل واحد يصل نهاية ملف ببداية ملف آخر. والأطوار في مكانها نفسه.', open: 'بلا جسور: هكذا تكون العلبة حين توصل ستة أسلاك إلى لوحة ستار دلتا. اللوحة هي التي تصل النجمة ثم الدلتا.' })[s.k2],
  });
};
const TXT = { U1: 'بداية الملف الأول. يصلها الطور L1.', V1: 'بداية الملف الثاني. يصلها الطور L2.', W1: 'بداية الملف الثالث. يصلها الطور L3.', U2: 'نهاية الملف الأول. مكانها فوق V1 لا فوق U1، ليصنع الجسر الرأسي دلتا.', V2: 'نهاية الملف الثاني. مكانها فوق W1.', W2: 'نهاية الملف الثالث. مكانها فوق U1.', L1: 'الطور الأول من الشبكة، بني في ألوان IEC.', L2: 'الطور الثاني، أسود.', L3: 'الطور الثالث، رمادي.', 'جسر نحاس': 'قطعة نحاس تأتي مع المحرك. أفقية تعني نجمة، ورأسية تعني دلتا.', 'لوح العزل': 'يفصل البراغي بعضها عن بعض وعن جسم المحرك.', 'الأرضي PE': 'يصل جسم المحرك بالأرض، ويبقى في مكانه في النجمة والدلتا.' };
export const STAR_SCENES = { 'sd-box': scene }, STAR_KIT = { 'sd-box': ['motor', 'contactor', 'timer'] };
export const starAbout = (id, n) => id === 'sd-box' ? TXT[n] || '' : '';
