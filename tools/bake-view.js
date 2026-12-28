// يصوّر ما يُرى من نوافذ البيتين من مشهد الحي نفسه إلى صورة أسطوانية: ‎img/day/view-home.webp وview-layla.webp.
// التشغيل: خادم ملفات على جذر المستودع ثم ‎node tools/bake-view.js http://localhost:8145
import { createRequire } from 'node:module'; import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright'), base = process.argv[2] || 'http://localhost:8145', b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
p.on('pageerror', e => { console.error(e.message); }); await p.goto(base + '/LICENSE').catch(() => {}); await p.setContent('<canvas></canvas>');
const out = await p.evaluate(async base => {
  const [{ T }, { street }, F, L, { across, GATES }] = await Promise.all(['js/day/look.js', 'js/day/out.js', 'js/day/flat.js', 'js/day/salon.js', 'js/day/gate.js'].map(f => import(`${base}/${f}`)));
  const W = 2560, N = 40, sw = W / N, R = new T.WebGLRenderer({ canvas: document.querySelector('canvas'), antialias: true, preserveDrawingBuffer: true }), S = await street(R, false), res = {}; await S.behind(); S.back.visible = true; S.back.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow; });
  R.toneMapping = T.LinearToneMapping; S.sun.shadow.camera.top = 150; S.sun.shadow.camera.bottom = -150; S.sun.shadow.camera.left = -150; S.sun.shadow.camera.right = 150; S.sun.shadow.camera.far = 420; S.sun.position.multiplyScalar(1.6); S.sun.target.position.z = -50; S.sun.position.x = S.sun.target.position.x + -0.3 * 190; S.sun.position.z -= 50; S.sun.shadow.camera.updateProjectionMatrix(); S.enter();
  for (const [name, v] of [['home', F.VIEW], ['layla', L.VIEW]]) {
    const H = Math.round(W / (2 * v.half) * (v.up + v.low)), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); R.setSize(sw, H, false); R.toneMappingExposure = v.k; const cam = new T.PerspectiveCamera(1, 1, 0.3, 500), eye = across(GATES[name], v.at, 1), t = Math.tan(v.half / N), n = cam.near;
    eye[2] = name === 'home' ? -18.7 : -22.5;   // خارج البيت، حتى لا يظهر سقفه
    cam.position.set(...eye); for (let i = 0; i < N; i++) { cam.rotation.y = v.half - (i + 0.5) / N * v.half * 2; cam.updateMatrixWorld(); cam.projectionMatrix.makePerspective(-t * n, t * n, v.up * n, -v.low * n, n, 500, T.WebGLCoordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); R.render(S.S, cam); x.drawImage(R.domElement, i * sw, 0); }
    res[name] = c.toDataURL('image/webp', 0.82);
  } return res;
}, base);
for (const [n, d] of Object.entries(out)) { const B = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(new URL(`../img/day/view-${n}.webp`, import.meta.url), B); console.log(n, B.length); } await b.close();
