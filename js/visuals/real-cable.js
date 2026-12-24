// مجسمات الكابلات: كل طبقة مقشورة خطوة عما تحتها، وتُبنى من بيانات الدليل نفسها.
import { box, cyl, ground, make3, mat, one, T } from './real-kit.js';
import { LAYER, TYPES } from '../tools/cables-data.js';

const CU = 0xd08a4a, AL = 0xc3c9d0, x0 = -3.4;
const tube = (r, x1, c, y = 0, z = 0) => cyl(r, x1 - x0, mat(c), [(x0 + x1) / 2, y, z], 'x');
const wires = (n, R, r, x1, c) => { const g = new T.InstancedMesh(new T.CylinderGeometry(r, r, x1 - x0, 8).rotateZ(Math.PI / 2), mat(c), n), m = new T.Matrix4(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.setMatrixAt(i, m.makeTranslation((x0 + x1) / 2, Math.cos(a) * R, Math.sin(a) * R)); } return g; };
/** الموصل: مصمت، أو مجدول بسبعة أسلاك، أو شعيرات كثيرة. */
const metal = (kind, r, x1, c) => kind === 's' ? [tube(r, x1, c)] : kind === 'r' ? [tube(r * 0.4, x1, c), wires(6, r * 0.66, r * 0.34, x1, c)] : [tube(r * 0.35, x1 - 0.05, c), wires(9, r * 0.5, r * 0.17, x1, c), wires(16, r * 0.82, r * 0.17, x1, c)];

const make = d => () => {
  const n = d.bare || d.cores.length, R = n === 1 ? 0 : n === 2 ? 0.42 : n === 3 ? 0.48 : n === 4 ? 0.56 : n === 5 ? 0.64 : 0.7, ri = n === 1 ? (d.coat.length ? 0.55 : 0.62) : 0.36, rc = d.bare ? 0.2 : ri * 0.62, c0 = d.al ? AL : CU, items = [], lab = [];
  const steps = d.coat.length, tip = 3.3, gap = 0.78, xIns = tip - 0.95, end = i => xIns - gap * (i + 1), at = (k, x, y) => lab.push([LAYER[k][0], [x, y, 0.4]]);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + Math.PI / 4, g = one(...metal(d.wire, rc, tip, c0)); g.position.set(0, Math.cos(a) * R, Math.sin(a) * R);
    if (d.semi) g.add(tube(rc * 1.12, xIns + 0.4, 0x2b2f36)); if (d.mica) g.add(tube(rc * 1.12, xIns + 0.4, 0xd8c38a));
    if (!d.bare) { g.add(tube(ri, xIns, d.cores[i])); if (d.cores[i] === 0x3f9b46) for (let q = 0; q < 2; q++) { const s = box(xIns - x0, 0.05, ri * 0.7, mat(0xe6c52f), [(x0 + xIns) / 2, q ? -ri * 0.94 : ri * 0.94, 0]); g.add(s); } }
    items.push(g);
  }
  const top = R + ri; at(d.al ? 'al' : 'cu', tip - 0.3, top + 0.35); if (!d.bare) at('ins', xIns - 0.35, -top - 0.35); if (d.semi) at('semi', xIns + 0.2, -top - 0.75); if (d.mica) at('mica', xIns + 0.2, top + 0.75);
  let r = (d.bare ? R + rc : top) + 0.04; const coat = [...d.coat];
  coat.forEach(([k, c], i) => {
    const x1 = d.bare ? tip - 0.9 - i * 1.3 : end(i);
    if (k === 'swa') { const w = 0.1, m = Math.floor(Math.PI * (r + w) / w); items.push(wires(m, r + w, w, x1, c)); r += w * 2 + 0.02; }
    else if (k === 'con' || k === 'scr') { const w = 0.055; items.push(wires(Math.floor(Math.PI * (r + w) / w / 1.35), r + w, w, x1, c)); r += w * 2 + 0.02; }
    else if (k === 'braid') { items.push(tube(r + 0.03, x1, 0x9a5a2a)); for (const s of [1, -1]) for (let j = 0; j < 8; j++) { const p = []; for (let q = 0; q <= 60; q++) { const u = q / 60, a = s * u * 9 + j * Math.PI / 4; p.push(new T.Vector3(x0 + (x1 - x0) * u, Math.cos(a) * (r + 0.05), Math.sin(a) * (r + 0.05))); } items.push(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), 60, 0.035, 5), mat(c))); } r += 0.1; }
    else if (k === 'sta') { items.push(tube(r + 0.04, x1, 0x7d8690)); for (let x = x0 + 0.2; x < x1 - 0.2; x += 0.52) { const t = cyl(r + 0.075, 0.42, mat(c), [x, 0, 0], 'x'); t.rotation.y += 0.12; items.push(t); } r += 0.13; }
    else { const w = k === 'semi' ? 0.05 : k === 'pipe' ? 0.07 : k === 'out' ? 0.12 : 0.09; r += w; items.push(tube(r, x1, c)); r += 0.02; }
    // الأسماء بالتناوب فوق الكابل وتحته، فلا تتزاحم
    at(k, x1 - (k === 'out' ? 1.1 : 0.4), i % 2 ? -r - 0.4 : r + 0.4);
  });
  const g = one(...items); g.position.y = r + 0.05; if (d.loose) g.rotation.x = 0.4;
  const labels = () => lab.map(([k, p]) => [k, [p[0], p[1] + r + 0.05, p[2]]]);
  return make3([ground(8.4, 3.6, 0xc9d2de), g], { c: [0, r * 0.8, 0], R: 3.5, view: [0.45, 0.35], ctl: [], init: {}, labels, say: () => `${d.t}: ${d.code}، ${d.v}. المس أي طبقة لتعرف عملها.` });
};
export const CABLE_SCENES = Object.fromEntries(TYPES.map(d => ['cb-' + d.id, make(d)]));
export const CABLE_KIT = Object.fromEntries(TYPES.map(d => ['cb-' + d.id, ['cable']]));
export const cableAbout = (id, n) => id.startsWith('cb-') ? (Object.values(LAYER).find(l => l[0] === n) || [])[1] || '' : '';
