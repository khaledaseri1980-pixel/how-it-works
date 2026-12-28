// مشية كل شخصية ووقفتها. القيم زوايا بالراديان إلا السرعة (متر في الثانية).
// leg: خطوة الفخذ، arm: أرجحة [اليسرى، اليمنى]، sway: ميل الحوض، twist: دوران الكتفين، lean: ميل الظهر، talk: اليد التي تتحرك مع الكلام.
export const GAIT = {
  saad: { speed: 1.35, leg: 0.42, knee: 0.75, arm: [0.42, 0.42], sway: 0.025, twist: 0.08, lean: 0.03, talk: 'R', open: 0.55, rest: 0.9 },
  layla: { speed: 0.92, leg: 0.27, knee: 0.4, arm: [0.05, 0.05], sway: 0.075, twist: 0.05, lean: 0.02, talk: 'LR', open: 0.24, rest: 0.7 },
  yusuf: { speed: 1.22, leg: 0.33, knee: 0.5, arm: [0.3, 0.05], sway: 0.035, twist: 0.05, lean: -0.01, talk: 'L', open: 0.6, rest: 0.8 },
  salem: { speed: 0.72, leg: 0.22, knee: 0.35, arm: [0.08, 0.08], sway: 0.05, twist: 0.05, lean: 0.03, talk: 'LR', open: 0.5, rest: 0.6 },
  clerk: { speed: 0.82, leg: 0.24, knee: 0.35, arm: [0.2, 0.2], sway: 0.04, twist: 0.08, lean: 0.03, talk: 'R', open: 0.6, rest: 0.55 },
  nasser: { speed: 0.82, leg: 0.24, knee: 0.35, arm: [0.2, 0.2], sway: 0.055, twist: 0.10, lean: 0.05, talk: 'R', open: 0.75, rest: 0.55 },
};
/** زوايا المفاصل في لحظة من المشي: ph موضع الخطوة، وamp قوتها من 0 إلى 1. */
export function walkPose(g, ph, amp) {
  const o = {}, s = Math.sin(ph), c = Math.cos(ph);
  for (const [k, d] of [['L', 1], ['R', -1]]) {
    const swing = s * d, lift = Math.max(0, c * d); // القدم المرفوعة هي المتقدمة
    o['thigh' + k] = [-(swing * g.leg + lift * g.knee * 0.35) * amp, 0, 0]; o['shin' + k] = [(lift * g.knee + 0.06) * amp, 0, 0]; const th = o['thigh' + k][0], sh = o['shin' + k][0]; o['foot' + k] = [-(th + sh) * (0.86 - lift * 0.5) + (Math.max(0, -swing) * 0.05 - Math.max(0, swing) * 0.1) * amp, 0, 0];
    const a = g.arm[k === 'L' ? 0 : 1]; o['up' + k] = [swing * a * amp, 0, 0]; o['lo' + k] = [-Math.max(0, -swing) * a * 0.7 * amp, 0, 0];
  }
  o.hips = [0, -s * g.twist * 0.6 * amp, c * g.sway * amp]; o.spine = [g.lean * amp, 0, -c * g.sway * 0.8 * amp]; o.chest = [0, s * g.twist * 1.6 * amp, -c * g.sway * 0.3 * amp];
  return o;
}
/** كم تتقدم الخطوة لكل متر حتى لا تنزلق القدم. leg: طول الساق. */
export const pacing = (g, leg) => Math.PI / (2 * leg * Math.sin(g.leg));
/** أخفض نقطة في القدمين تحت الحوض: بها يُرفع الجسم فلا تغوص قدم في الأرض. a: مفصل الفخذ، b: الركبة، c: الكاحل، كل منها [y، z]. */
export function sole(w, a, b, c) {
  let low = Infinity; const turn = ([y, z], t) => [y * Math.cos(t) - z * Math.sin(t), y * Math.sin(t) + z * Math.cos(t)];
  for (const k of ['L', 'R']) { const t = w['thigh' + k][0], s = t + w['shin' + k][0], f = s + w['foot' + k][0], k1 = turn([b[0] - a[0], b[1] - a[1]], t), k2 = turn([c[0] - b[0], c[1] - b[1]], s); for (const p of [[-c[0], 0.16], [-c[0], -0.05]]) low = Math.min(low, a[0] + k1[0] + k2[0] + turn(p, f)[0]); }
  return low;
}
