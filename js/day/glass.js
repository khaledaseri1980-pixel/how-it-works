// مرآة الحمام: يُرسم المكان من موضع العين المعكوس على سطحها، ويظهر فيها سعد نفسه.
import { T } from './look.js';
export function glass(R, flat) {
  let m = null; flat.S.traverse(o => { if (o.isMesh && o.material === flat.mats.mirror) m = o; }); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, z = b.min.z, rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), cam = new T.PerspectiveCamera(), M = new T.Matrix4(), size = new T.Vector2(), box = new T.Box3(b.min.clone(), b.max.clone()), fr = new T.Frustum(), v = new T.Vector3(), q = new T.Vector4(), plane = new T.Plane(), N = new T.Vector3(0, 0, 1), old = m.material;
  m.material = new T.ShaderMaterial({ uniforms: { t: { value: rt.texture }, m: { value: M } }, vertexShader: 'uniform mat4 m; varying vec4 p; void main() { p = m * vec4(position, 1.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D t; varying vec4 p; void main() { gl_FragColor = vec4(texture2DProj(t, p).rgb * vec3(.93, .96, .95) + .004, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  cam.layers.enable(1); const up = new T.Vector3(), to = new T.Vector3();
  return {
    /** هل يراها من يقف هنا؟ */
    seen(eye) { if (eye.position.z <= z + 0.02 || eye.position.distanceTo(box.getCenter(v)) > 5) return false; fr.setFromProjectionMatrix(M.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse)); return fr.intersectsBox(box); },
    draw(eye) {
      R.getDrawingBufferSize(size); const w = Math.round(size.x * 0.75), h = Math.round(size.y * 0.75); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      eye.getWorldDirection(to); up.set(0, 1, 0).applyQuaternion(eye.quaternion); cam.position.set(eye.position.x, eye.position.y, 2 * z - eye.position.z); to.z *= -1; up.z *= -1; cam.up.copy(up); cam.lookAt(v.copy(cam.position).add(to)); cam.updateMatrixWorld(); cam.projectionMatrix.copy(eye.projectionMatrix);
      M.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      /* ما خلف المرآة لا يُرسم: يُقصّ عند سطحها */
      plane.setFromNormalAndCoplanarPoint(N, v.set(0, 0, z + 0.003)).applyMatrix4(cam.matrixWorldInverse); const c = new T.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), e = cam.projectionMatrix.elements; q.set((Math.sign(c.x) + e[8]) / e[0], (Math.sign(c.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); c.multiplyScalar(2 / c.dot(q)); e[2] = c.x; e[6] = c.y; e[10] = c.z + 1; e[14] = c.w; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      m.visible = false; R.setRenderTarget(rt); R.render(flat.S, cam); R.setRenderTarget(null); m.visible = true;
    },
    dispose() { rt.dispose(); m.material.dispose(); old.dispose(); },
  };
}
