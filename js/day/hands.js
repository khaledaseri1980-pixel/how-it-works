// يد سعد كما يراها هو: قبضة من جسم الشخصية نفسه، وفيها الأداة المختارة. تُرسم فوق المشهد بعد مسح العمق، فلا تدخل في الجدران.
import { T } from './look.js';
import { LOOKS } from './cast.js';
import { box, raw, soft, surf, tube } from './geo.js';
const V = (...a) => new T.Vector3(...a), TILT = 0.42;
/** اتجاه اليد في إطار العين: tool إلى أين يشير رأس الأداة، وarm من الساعد نحو الأصابع. */
const facing = (tool, arm) => { const x0 = V(...tool).normalize(), a = V(...arm), z = x0.clone().cross(a).normalize(), y0 = z.clone().cross(x0), c = Math.cos(TILT), s = Math.sin(TILT), x = x0.clone().multiplyScalar(c).addScaledVector(y0, -s), y = y0.clone().multiplyScalar(c).addScaledVector(x0, s); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); };
const HOLD = facing([-0.42, 0.9, -0.1], [-0.3, 0.3, -0.9]), POINT = facing([-0.42, 0.34, -0.84], [-0.4, 0.75, -0.5]), PUSH = facing([-0.75, 0.6, -0.1], [-0.2, 0.25, -0.95]);
/** جسم مخروط حول محور الأداة: ‏[الموضع، نصف القطر]. */
const rod = (g, pts) => { const m = pts.length - 1; surf(g, (u, v) => { const k = Math.min(m - 1e-6, v * m), i = Math.floor(k), f = k - i, r = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, a = u * Math.PI * 2; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, Math.cos(a) * r, Math.sin(a) * r]; }, 22, m, { both: true }); };
/** يجمع النقاط المتقاربة في نقطة واحدة، فتصير اليد مضلّعة كباقي عالم اللعبة. */
export function facet(P, I, cell) {
  const key = new Map(), sum = [], of = []; for (let i = 0; i < P.length / 3; i++) { const k = [0, 1, 2].map(a => Math.round(P[i * 3 + a] / cell)).join(); let n = key.get(k); if (n === undefined) { key.set(k, n = sum.length); sum.push([0, 0, 0, 0]); } of.push(n); const s = sum[n]; s[0] += P[i * 3]; s[1] += P[i * 3 + 1]; s[2] += P[i * 3 + 2]; s[3]++; }
  const i = []; for (let k = 0; k < I.length; k += 3) { const a = of[I[k]], b = of[I[k + 1]], c = of[I[k + 2]]; if (a !== b && b !== c && a !== c) i.push(a, b, c); } return { p: sum.flatMap(s => [s[0] / s[3], s[1] / s[3], s[2] / s[3]]), i };
}
export async function hands() {
  const at = f => new URL(`../../img/day/cast/${f}`, import.meta.url), buf = await fetch(at('hand.bin')).then(r => { if (!r.ok) throw new Error('hand'); return r.arrayBuffer(); });
  const S = new T.Scene(), key = new T.DirectionalLight(0xfff2e2, 2.1), fill = new T.HemisphereLight(0xf2f6ff, 0x8d7a68, 1.5), G = new T.Group(); key.position.set(-0.4, 1, 0.5); S.add(key, fill, G);
  const len = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len))), g0 = new T.BufferGeometry(), P = new Float32Array(H.n * 3); let o = 4 + len; const q = new Uint16Array(buf, o, H.n * 3); for (let i = 0; i < P.length; i++) P[i] = q[i] / 65535 * H.sz + H.lo[i % 3]; o += Math.ceil(H.n * 6 / 4) * 4;
  o += H.n * 8; const q2 = facet(P, new Uint16Array(buf, o, H.i), 0.0075); g0.setAttribute('position', new T.Float32BufferAttribute(q2.p, 3)); g0.setIndex(q2.i); g0.computeVertexNormals();
  const std = (color, roughness = 0.5, metalness = 0, x = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide, ...x }), M = { skin: std(LOOKS.saad.skin, 0.78, 0, { flatShading: true }), sleeve: std(LOOKS.saad.cloth, 0.85, 0, { flatShading: true }), cuff: std(0x1f55ab, 0.85, 0, { flatShading: true }), dark: std(0x23282f, 0.6), red: std(0xc2281f, 0.4), yellow: std(0xf0b32a, 0.45), steel: std(0xd5d8dc, 0.35, 0.55), white: std(0xf4f3ef, 0.35), led: new T.MeshBasicMaterial({ color: 0x3a1512 }), glass: std(0xffe9b8, 0.2, 0, { transparent: true, opacity: 0.93, emissive: 0x6b4a12, side: T.FrontSide }) };
  const put = (m, f, to = G) => { const g = raw(); f(g); const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(g.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(g.n, 3)); b.setIndex(g.i); const e = new T.Mesh(b, M[m]); e.frustumCulled = false; to.add(e); return e; };
  const flesh = new T.Mesh(g0, M.skin); flesh.frustumCulled = false; G.add(flesh);
  /* الكم من تحت الرسغ إلى خارج الشاشة، وله طرف مثني */
  const [wx, wy, wz] = H.wrist, arm = (u, v, r, y0, y1) => { const y = y0 + (y1 - y0) * v, a = u * Math.PI * 2, k = Math.max(0, wy - y), w = r + k * 0.1 + 0.0016 * Math.sin(y * 210 + Math.sin(a * 2) * 1.4); return [wx - k * 0.2 + Math.cos(a) * w * 1.12, y, wz + k * 0.03 + Math.sin(a) * w]; };
  put('sleeve', g => surf(g, (u, v) => arm(u, v, 0.0385, wy - 0.05, wy - 0.42), 11, 6, { both: true })); put('cuff', g => { surf(g, (u, v) => { const [x, y, z] = arm(u, v, 0.0405, wy - 0.028, wy - 0.068); return [x, y, z]; }, 11, 1, { both: true }); });
  /* الأدوات، محورها في اتجاه القبضة مائلًا قليلًا كما تُمسك فعلًا */
  const tools = [0, 1, 2, 3, 4].map(() => { const t = new T.Group(); t.rotation.z = TILT; t.visible = false; G.add(t); return t; }), TIP = [0.128, 0.168, 0.05, 0.05, 0.05];
  put('dark', g => rod(g, [[-0.07, 0.0001], [-0.07, 0.007], [-0.064, 0.0095], [0.05, 0.0095], [0.062, 0.0075]]), tools[0]); put('yellow', g => { rod(g, [[0.044, 0.0102], [0.05, 0.0102]]); rod(g, [[-0.05, 0.0102], [-0.044, 0.0102]]); }, tools[0]); const led = put('led', g => rod(g, [[0.062, 0.0078], [0.076, 0.0066]]), tools[0]); put('red', g => rod(g, [[0.076, 0.0066], [0.092, 0.004], [0.108, 0.0028], [0.11, 0.0001]]), tools[0]); put('steel', g => rod(g, [[0.108, 0.0016], [0.126, 0.0014], [0.128, 0.0001]]), tools[0]);
  put('red', g => rod(g, [[-0.062, 0.0001], [-0.062, 0.011], [-0.054, 0.0145], [-0.01, 0.0125], [0.03, 0.0145], [0.044, 0.011], [0.05, 0.006]]), tools[1]); put('dark', g => { rod(g, [[-0.04, 0.0147], [-0.03, 0.0146]]); rod(g, [[0.05, 0.0062], [0.056, 0.0044], [0.146, 0.0042], [0.147, 0.0026]]); }, tools[1]); put('steel', g => { rod(g, [[0.146, 0.0026], [0.158, 0.0026]]); box(g, 0.156, -0.003, -0.0007, 0.168, 0.003, 0.0007, 1); }, tools[1]);
  put('red', g => soft(g, 0.052, 0, 0, 0.036, 0.044, 0.02, 0.004, { n: 2 }), tools[2]); put('steel', g => { surf(g, (u, v) => { const a = u * Math.PI, c = v * Math.PI * 2, r = 0.0035; return [0.082 + Math.sin(a) * (0.014 + r * Math.cos(c)), Math.cos(a) * (0.014 + r * Math.cos(c)), r * Math.sin(c)]; }, 20, 8, { both: true }); for (const e of [-1, 1]) tube(g, [0.066, e * 0.014, 0], [0.084, e * 0.014, 0], 0.0035, 8); }, tools[2]);
  put('steel', g => rod(g, [[0.004, 0.0001], [0.006, 0.009], [0.012, 0.0135], [0.04, 0.0135]]), tools[3]); put('glass', g => rod(g, [[0.04, 0.0135], [0.055, 0.0165], [0.072, 0.026], [0.088, 0.0315], [0.104, 0.0295], [0.116, 0.02], [0.122, 0.0001]]), tools[3]);
  put('dark', g => soft(g, 0.02, 0, 0, 0.05, 0.044, 0.032, 0.008, { n: 2 }), tools[4]); put('steel', g => rod(g, [[0.044, 0.013], [0.056, 0.013]]), tools[4]); put('glass', g => rod(g, [[0.056, 0.0125], [0.068, 0.0135], [0.088, 0.024], [0.102, 0.027], [0.116, 0.02], [0.124, 0.0001]]), tools[4]);
  let shown = -1, held = -1, touch = null, work = null, door = null, reach = 0, up = 0, bob = 0, t = 0; const pos = V(0.2, -0.6, -0.3), rot = HOLD.clone(), want = V(), aim = V(), look = new T.Quaternion(), roll = new T.Quaternion(), X = V(Math.cos(TILT), Math.sin(TILT), 0), cam2 = new T.PerspectiveCamera();
  /** يضع رأس الأداة على نقطة في إطار العين. */
  let size = 1; const onto = (c, k) => { aim.copy(X).multiplyScalar((TIP[k] || 0.05) * size).applyQuaternion(POINT); return want.copy(c).sub(aim); };
  return {
    /** k: رقم الأداة في الحزام، أو ‎-1 لليد الخالية. */
    hold(k) { held = k; },
    /** رأس الفاحص على نقطة من المشهد، ومصباحه. null يرفعه. */
    touch(p, on) { touch = p ? V(...p) : null; M.led.color.setRGB(...(on ? [4, 0.5, 0.25] : [0.23, 0.08, 0.07])); },
    /** تعمل اليد على نقطة من المشهد مدة ثوانٍ: تلف المفك أو تركّب القطعة. */
    work(p, sec) { work = { p: V(...p), left: sec }; },
    /** تمتد اليد إلى باب أو درج ثم ترجع. */
    reach(p) { reach = 0.55; door = p ? V(...p) : null; },
    /** ctx: ‏{ show هل تظهر وأنت تمشي, speed, light, still }. */
    draw(R, cam, dt, { show, speed, light, still }) {
      t += dt; bob += dt * speed * 3.1; const inv = cam.matrixWorldInverse, tall = cam.aspect < 1, busy = touch || work, on = busy || reach > 0 || (show && held >= 0); let to = HOLD, f = 11; size = tall ? 1 : 0.8;
      if (work && held === 3) { want.copy(work.p).applyMatrix4(inv); want.x -= 0.02; want.y -= 0.165; to = HOLD; if ((work.left -= dt) <= 0) work = null; } else if (work) { onto(work.p.clone().applyMatrix4(inv), held); to = POINT; f = 14; if ((work.left -= dt) <= 0) work = null; } else if (touch) { onto(touch.clone().applyMatrix4(inv), 0); to = POINT; f = 15; } else if (reach > 0) { reach -= dt; to = PUSH; want.set(tall ? 0.04 : 0.12, -0.13, -0.5); if (door) { const q = door.clone().applyMatrix4(inv); if (q.z < -0.1) { q.multiplyScalar(0.5 / -q.z); want.set(Math.max(tall ? -0.12 : -0.3, Math.min(tall ? 0.12 : 0.3, q.x)), Math.max(-0.2, Math.min(0.02, q.y)), -0.5); } } } else if (show && held >= 0) { const k = still ? 0 : Math.min(1, speed / 2); want.set((tall ? 0.105 : 0.25) + Math.sin(bob) * 0.006 * k, -0.2 + Math.abs(Math.cos(bob)) * 0.008 * k + (still ? 0 : Math.sin(t * 1.4) * 0.0015), -0.43); } else want.set(0.24, -0.62, -0.3);
      up += ((on ? 1 : 0) - up) * (1 - Math.exp(-dt * 9)); const e = still ? 1 : 1 - Math.exp(-dt * f); pos.lerp(want, e); look.copy(to); if (work && held === 1) look.multiply(roll.setFromAxisAngle(X, Math.sin(t * 13) * 0.5)); rot.slerp(look, e); if (!on && up < 0.03) { shown = -1; tools.forEach(x => { x.visible = false; }); return; }
      const k = touch ? 0 : (reach > 0 && !work) || (work && held === 3) ? -1 : held; if (k !== shown) { shown = k; tools.forEach((o, i) => { o.visible = i === k; }); } G.scale.setScalar(tall ? 1 : 0.8); G.position.copy(pos); G.quaternion.copy(rot); key.intensity = 2.1 * light; fill.intensity = 1.5 * light; led.visible = true;
      cam2.fov = cam.fov; cam2.aspect = cam.aspect; cam2.near = 0.02; cam2.far = 4; cam2.updateProjectionMatrix(); const was = R.autoClear; R.autoClear = false; R.clearDepth(); R.render(S, cam2); R.autoClear = was;
    },
    warm(R) { G.visible = true; tools.forEach(o => { o.visible = true; }); const a = R.compileAsync(S, cam2); tools.forEach(o => { o.visible = false; }); return a; },
    dispose() { S.traverse(o => { o.geometry?.dispose(); }); Object.values(M).forEach(m => m.dispose()); },
  };
}
