// أغراض واقعية مصوّرة (Poly Haven، ملكية عامة CC0) تُوضع في البيوت بعد فتحها، وكل منها يُلمس فيردّ.
import * as T from '../../vendor/three.module.min.js';
import { GLTFLoader } from '../../vendor/GLTFLoader.js';
/* [المجسّم، المكان، الدوران، التكبير] */
const SET = {
  layla: [
    ['potted_plant_04', [5.62, 0, 0.42], 0, 2.6],
    ['side_table_01', [1.2, 0, 4.68], Math.PI, 1],
    ['vintage_electric_kettle', [1.12, 0.55, 4.68], Math.PI * 0.8, 0.9],
    ['ceramic_vase_01', [1.36, 0.55, 4.72], 0, 0.8],
    ['wall_clock', [1.2, 2.0, 4.975], Math.PI, 1],
    ['brass_vase_02', [2.05, 0, 0.34], 0, 1.1],
    ['standing_picture_frame_01', [0.24, 0.54, 1.72], Math.PI / 2, 1],
    ['metal_toolbox', [-2.08, 0, 2.3], Math.PI / 2, 1],
    ['screwdriver', [-2.12, 0.815, 4.62], 0.7, 1],
    ['retro_multimeter', [-2.14, 0.8, 4.5], Math.PI / 2, 0.7],
  ],
};
const cache = new Map(), loader = new GLTFLoader();
const load = n => { if (!cache.has(n)) cache.set(n, loader.loadAsync(new URL(`../../img/day/props/${n}/m.gltf`, import.meta.url).href).then(g => g.scene).catch(() => { cache.delete(n); return null; })); return cache.get(n); };

/** يضيف أغراض البيت إلى مشهده. light يخفت انعكاس الضوء مع اللمبة، وmade يحمل ما وصل منها. */
export function furnish(name, scene) {
  const made = {}, mats = []; let dead = false, level = 1;
  for (const [n, at, turn, k] of SET[name] || []) load(n).then(src => {
    if (!src || dead) return; const o = src.clone(true);
    o.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.envMapIntensity = level; mats.push(m.material); } });
    o.scale.setScalar(k); o.rotation.y = turn; o.position.set(...at); scene.add(o); made[n] = o;
  });
  return { made, light(v) { if (Math.abs(v - level) < 0.01) return; level = v; for (const m of mats) m.envMapIntensity = v; }, dispose() { dead = true; for (const m of mats) m.dispose(); } };
}

/** ما يُلمس من أغراض بيت أم ليلى. powered: هل في المقابس كهرباء الآن. */
export function touch(name, { tell, sfx, powered, clock }) {
  if (name !== 'layla') return {};
  let water = 0, boil = 0;
  const t = (z, f, at, text, go) => ({ z, f, at: () => at, text: () => text, go });
  return {
    kettle: t(1, [0, -1], [1.12, 0.72, 4.68], 'شغّل الغلاية', () => { if (!powered()) { sfx('rocker', [1.12, 0.6, 4.68]); tell('لا تعمل: لا كهرباء في المقابس.'); return; } if (Date.now() < boil) return; boil = Date.now() + 9000; sfx('rocker', [1.12, 0.6, 4.68]); sfx('kettle', [1.12, 0.7, 4.68]); tell('الغلاية تسحب تيارًا كبيرًا، لذلك لا تجمعها مع أجهزة كثيرة على مقبس واحد.', 6); }),
    clock: t(1, [0, -1], [1.2, 2.0, 4.95], 'انظر إلى الساعة', () => tell('الساعة الآن ' + clock() + '.')),
    plant: t(1, [-1, 0], [5.62, 0.5, 0.42], 'اسقِ النبتة', () => tell(water++ ? 'يكفيها هذا الماء. أبعده عن المقابس.' : 'سقيت النبتة. ولا تُقرّب الماء من الكهرباء.')),
    meter: t(0, [1, 0], [-2.14, 0.9, 4.5], 'افحص مقياس أم ليلى', () => { sfx('beep', [-2.14, 0.9, 4.5]); tell('مقياس قديم بإبرة. تأكد من سلامة أسلاكه قبل أي قياس.'); }),
    toolbox: t(0, [1, 0], [-2.08, 0.3, 2.3], 'افتح صندوق العدة', () => { sfx('lid', [-2.08, 0.3, 2.3]); tell('عدة أبي ليلى: مفكات وزرادية. المقابض المعزولة هي ما يصلح للكهرباء.', 5); }),
  };
}
