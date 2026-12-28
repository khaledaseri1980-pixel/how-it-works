// الأبواب بين البيوت والشارع: ترى من فتحة الباب ما خلفه فعلًا، وتعبره ماشيًا. المكانان مشهدان منفصلان، ويُرسم البعيد منهما على فتحة الباب.
import { T } from './look.js';
import * as FLAT from './home.js';
/** إطارا الباب متوازيان، فالعبور نقلٌ بلا دوران. a: وسط الباب ووجهه من الداخل، b: من الشارع، w وh: مقاس الفتحة. */
export const UP = 0.35, STREET = 0.13, PASS = 0.12;
const link = (ex, z1, x, z) => ({ a: [(ex[0] + ex[1]) / 2, z1 + 0.065], b: [x, z + 0.08], ex, z1, w: ex[1] - ex[0], h: 2.08 });
export const GATES = { home: link(FLAT.EXIT, FLAT.HALL[3], 0, -8.2), layla: link([-1.7, -0.8], 5, 122, -13), yusuf: link([-1.5, -0.6], 5.6, 40.1, -7.6), nasser: link([-1.0, -0.1], 6.8, 25.5, -8.4), salem: link([-1.7, -0.8], 5, 99.6, -8.4) };
/** موضع من داخل البيت كما هو في الشارع (dir=1)، أو العكس (-1). */
export const across = (g, [x, y, z], dir) => [x + dir * (g.b[0] - g.a[0]), y + dir * UP, z + dir * (g.b[1] - g.a[1])];
/** يفتح ممرًا في الجدار بعرض الباب، ويضيف ورقته المفتوحة من الداخل. */
export function cut(rects, g, inside) {
  const [x0, x1, z0, z1] = inside ? [...g.ex, g.z1 - 0.02, g.z1 + 2] : [g.b[0] - 0.525, g.b[0] + 0.525, g.b[1] - 3, g.b[1] + 0.02], out = [];
  for (const r of rects) { if (r[0] >= x1 || r[2] <= x0 || r[1] >= z1 || r[3] <= z0) { out.push(r); continue; } if (r[0] < x0) out.push([r[0], r[1], x0, r[3]]); if (r[2] > x1) out.push([x1, r[1], r[2], r[3]]); }
  if (inside) out.push([g.ex[0] - 0.05, g.z1 - 0.92, g.ex[0], g.z1]); return out;
}
/** ارتفاع الأرض في الشارع: عتبة كل باب أعلى من الرصيف. */
export const ground = (x, z) => { let y = STREET; for (const g of Object.values(GATES)) { const s = z - g.b[1]; if (Math.abs(x - g.b[0]) < 0.95 && s < 0.8 && s > -1) { const k = Math.min(1, Math.max(0, (0.8 - s) / 0.42)); y += (UP - STREET) * k * k * (3 - 2 * k); } } return y; };
export function portal(R) {
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), cam = new T.PerspectiveCamera(), size = new T.Vector2(), v = new T.Vector3(), scissor = new T.Vector4();
  const mat = side => new T.ShaderMaterial({ side, uniforms: { t: { value: rt.texture }, s: { value: size } }, vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D t; uniform vec2 s; void main() { gl_FragColor = vec4(texture2D(t, gl_FragCoord.xy / s).rgb, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  /* من الداخل صندوق مفتوح الوجه خلف الفتحة، فلا يقطعه قرب العين. ومن الشارع لوح أمام الجدار */
  const box = new T.BoxGeometry(1, 1, 0.5); box.translate(0, 0.5, 0.25); { const ix = []; for (let i = 0; i < 30; i++) ix.push(box.index.array[i]); box.setIndex(ix); }
  const inner = new T.Mesh(box, mat(T.BackSide)), outer = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), mat(T.FrontSide)); inner.frustumCulled = outer.frustumCulled = false;
  return {
    /** يرسم المكان الآخر ثم يضع صورته على الفتحة. ends: الفتحة أمام العين؟ */
    draw(main, name, inside, from, other, far, before) {
      const g = GATES[name], at = inside ? g.a : g.b, y = inside ? 0 : UP, m = inside ? inner : outer; (inside ? outer : inner).visible = false; m.visible = false;
      const s = at[1] - from.position.z; if (inside ? s < -0.4 : s > 0) return; m.position.set(at[0], y, at[1]); m.scale.set(g.w, g.h, 1); if (m.parent !== main) main.add(m);
      /* لا يُرسم إلا مستطيل الفتحة على الشاشة */
      R.getDrawingBufferSize(size); let x0 = 1, x1 = -1, y0 = 1, y1 = -1, near = Math.abs(s) < 0.6, ahead = false; for (const dx of [-0.5, 0.5]) for (const dy of [0, 1]) { v.set(at[0] + dx * g.w, y + dy * g.h, at[1]).applyMatrix4(from.matrixWorldInverse); if (v.z > -0.05) { near = true; continue; } ahead = true; v.applyMatrix4(from.projectionMatrix); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      if (near) x0 = y0 = -1, x1 = y1 = 1; else if (!ahead || x0 >= 1 || x1 <= -1 || y0 >= 1 || y1 <= -1) return; m.visible = true;
      if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y); const px = (a, n) => Math.min(n, Math.max(0, Math.round((a + 1) / 2 * n))); scissor.set(px(x0, size.x) - 2, px(y0, size.y) - 2, px(x1, size.x) - px(x0, size.x) + 4, px(y1, size.y) - px(y0, size.y) + 4); scissor.x = Math.max(0, scissor.x); scissor.y = Math.max(0, scissor.y); rt.scissor.copy(scissor); rt.scissorTest = true;
      const p = across(g, from.position.toArray(), inside ? 1 : -1); cam.copy(from, false); cam.position.set(...p); cam.far = far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); before?.(); R.setRenderTarget(rt); R.render(other, cam); R.setRenderTarget(null);
    },
    hide() { inner.visible = outer.visible = false; },
    /** يجهّز خامات المكان على الشاشة وعلى صورة الباب، حتى لا يتوقف المشهد لحظة العبور. */
    async prime(S, from, far, inside) { const m = inside ? inner : outer; if (!m.parent || m.parent === S) S.add(m); R.getDrawingBufferSize(size); if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y); cam.copy(from, false); cam.far = far; cam.updateProjectionMatrix(); R.setRenderTarget(rt); const a = R.compileAsync(S, cam); R.setRenderTarget(null); const b = R.compileAsync(S, cam); await Promise.all([a, b]); },
    /** يرسل أشكال المكان وصوره إلى بطاقة الرسم على دفعات صغيرة، كل دفعة في إطار، فلا تتوقف اللعبة حين يُفتح الباب. */
    async warm(S, stop) {
      const list = []; S.updateMatrixWorld(true); S.traverse(o => { if (o.isLight) o.layers.enable(5); else if (o.isMesh && o.visible) list.push(o); });
      for (let i = 0; i < list.length; i += 6) {
        if (stop()) return; const part = list.slice(i, i + 6).map(o => [o, o.frustumCulled]), need = R.shadowMap.needsUpdate, old = R.getRenderTarget(); for (const [o] of part) { o.layers.enable(5); o.frustumCulled = false; }
        cam.layers.set(5); rt.scissorTest = true; rt.scissor.set(0, 0, 4, 4); R.shadowMap.needsUpdate = false; R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(old); R.shadowMap.needsUpdate = need; cam.layers.set(0); for (const [o, f] of part) { o.layers.disable(5); o.frustumCulled = f; }
        await new Promise(ok => { setTimeout(ok, 20); });
      }
    },
    first(S, name, inside) { const g = GATES[name], at = inside ? g.a : g.b; cam.position.set(at[0], 1.6, at[1] + (inside ? -0.2 : 0.3)); cam.rotation.set(0, inside ? 0 : Math.PI, 0); cam.updateMatrixWorld(true); rt.scissorTest = true; rt.scissor.set(0, 0, 4, 4); R.setRenderTarget(rt); R.render(S, cam); R.setRenderTarget(null); },
    dispose() { rt.dispose(); for (const m of [inner, outer]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } },
  };
}
