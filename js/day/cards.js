// بطاقات اللاعب فوق المشهد: سعد وحقيبته وجواله، وشكل العملة. الأشكال ثلاثية الأبعاد تُرسم في الرسّام نفسه.
import { T } from './look.js';
import { SAAD, person } from './person.js';
import { soften, toolbag } from './kit.js';
import { JOBS, count, total } from './jobs.js';
/** عملة كهربيديا: قرص ذهبي عليه صاعقة. */
export const COIN = '<svg class="dycoin" viewBox="0 0 24 24" role="img" aria-label="عملة"><circle cx="12" cy="12" r="11" fill="#b9740f"/><circle cx="12" cy="11.3" r="10.6" fill="#ffc83d"/><circle cx="12" cy="11.3" r="8" fill="#f5a91d" stroke="#fff0b8" stroke-width="1"/><path d="M13.6 4.8 7.8 12.3h3.7l-1.2 5.7 6-7.8h-3.8z" fill="#7a4304"/></svg>';
export const coins = n => `<span class="dyc">${COIN}<b>${n}</b></span>`;
const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
export const ICON = { saad: I('<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>'), bag: I('<path d="M4 9h16v10H4zM9 9V6.500A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.500V9M4 13.500h16M11 12h2v3h-2z"/>'), phone: I('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/>') };
/** رتب اللعبة بترتيبها، وسعة الحقيبة في كل رتبة. */
export const RANKS = [['صبي', 8], ['مساعد', 12], ['فني', 16], ['فني تحكم', 20], ['معلّم', 20]];
const FAME = [[0, 'غير معروف', 'الناس يسألون: من أنت؟'], [6, 'معروف في الحارة', 'يحيّونك باسمك.'], [24, 'موثوق', 'زبائنك يوصون بك.'], [48, 'مشهور في الحي', 'تُعرض عليك الأعمال الكبيرة.'], [72, 'معلّم الحي', 'يستشيرك أصحاب المصانع.']];
/** السمعة من نجوم المهمات: أفضل نتيجة لكل مهمة. */
export const fame = set => { const n = total(set), i = FAME.findLastIndex(f => n >= f[0]); return { n, from: FAME[i][0], name: FAME[i][1], say: FAME[i][2], next: FAME[i + 1]?.[0], up: FAME[i + 1]?.[1] }; };
/** عدة سعد: كل أداة خانة، وكل خمس قطع صغيرة من نوع واحد خانة. */
export const KIT = [['فاحص الكهرباء', 'يعرف هل في السلك كهرباء', I('<path d="M9 3h6v5l-1.5 2v11h-3V10L9 8zM10.5 5.500h3"/>')], ['مفكات معزولة', 'لفك الأغطية والبراغي', I('<path d="M12 3v9M10 12h4v8a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1zM10.5 3h3"/>')], ['قفل القاطع', 'يمنع رفع القاطع وأنت تعمل', I('<path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.500v2.5"/>')], ['لمبة جديدة', 'قطعة غيار', I('<path d="M9.5 17h5M10 20h4M8.5 13.500a5.5 5.5 0 1 1 7 0c-.8.7-1 1.5-1 2.500h-5c0-1-.2-1.8-1-2.500z"/>')], ['لمبة التجربة', 'تضعها في المقبس، فتضيء إن كان يعمل', I('<path d="M12 3a5 5 0 0 1 3 9v2H9v-2a5 5 0 0 1 3-9zM8 14h8v4H8zM10 18v3M14 18v3"/>')]];
export const SAADS = { tall: SAAD.tall };
export function cards(R, env, base) {
  const S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 30); S.environment = env; S.background = new T.Color(0x24405f); let who = null, wait = null, kind = '', spin = 0, bag = null, t = 0;
  const saad = () => wait ||= person('saad', SAAD).then(p => { p.G.traverse(o => { if (o.material?.isMeshStandardMaterial) soften(o.material); }); return who = p; }).catch(e => { wait = null; throw e; });
  const floor = new T.Mesh(new T.CircleGeometry(0.62, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x33557b })); S.add(floor); const key = new T.DirectionalLight(0xfff1dc, 2.6), fill = new T.HemisphereLight(0xdfeaff, 0x5a5048, 1.5); key.position.set(-1.5, 2.5, 3); S.add(key, fill);
  return {
    saad, get who() { return who; }, get kind() { return kind; }, turn(dx) { spin += dx * 0.011; },
    open(k) { kind = k; spin = 0; t = 0; if (k === 'saad') saad().catch(() => {}); if (k === 'bag' && !bag) { bag = toolbag(0, 0); S.add(bag); } },
    shut() { kind = ''; if (who && who.G.parent === S) S.remove(who.G); },
    /** يرسم الشكل في نصف الشاشة الأعلى طولًا، أو نصفها الأيمن عرضًا. */
    draw(dt, w, h) {
      t += dt; const tall = w < h, x = tall ? 0 : w * 0.55, vw = tall ? w : w * 0.45, vh = tall ? h * 0.42 : h, y = tall ? h - vh - 0 : 0; if (bag) bag.visible = kind === 'bag'; floor.scale.setScalar(kind === 'bag' ? 0.62 : 1);
      if (kind === 'saad' && who) { if (who.G.parent !== S) S.add(who.G); who.G.traverse(o => o.layers.set(0)); who.G.position.set(0, 0, 0); who.G.rotation.y = Math.sin(t * 0.5) * 0.35 + spin; who.G.visible = true; who.tick(dt, 0, null); }
      if (kind === 'bag') { bag.rotation.y = 0.9 + Math.sin(t * 0.5) * 0.4 + spin; cam.position.set(0, 0.62, 1.7); cam.lookAt(0, 0.17, 0); } else { cam.position.set(0, 1.15, tall ? 4.6 : 4.5); cam.lookAt(0, 0.9, 0); }
      cam.aspect = vw / vh; cam.updateProjectionMatrix(); R.setScissorTest(true); R.setScissor(x, y, vw, vh); R.setViewport(x, y, vw, vh); const was = R.toneMappingExposure; R.toneMappingExposure = 1.05; R.render(S, cam); R.toneMappingExposure = was; R.setScissorTest(false); R.setViewport(0, 0, w, h);
    },
    /** محتوى كل بطاقة. */
    html(k, set, { left = 1, job } = {}) {
      const [rank, slots] = RANKS[0], f = fame(set), row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, done = `${count(set)} من ${JOBS.length}`;
      if (k === 'saad') return `<h2>سعد</h2><dl>${row('العمر', '24 سنة')}${row('الطول', `${SAAD.tall} سم`)}${row('الرتبة', rank)}${row('الرصيد', coins(+set.coins || 0))}${row('مهمات أنجزتها', done)}${row('نجومك', `<i class="dyst">★</i> ${f.n} من ${JOBS.length * 3}`)}</dl><p class="dyfame"><b>السمعة: ${f.name}</b><br>${f.say}${f.next ? `<progress max="${f.next}" value="${f.n}"></progress><small>${f.n} من ${f.next} نجوم لتصير «${f.up}»</small>` : ''}</p>`;
      const have = KIT.map(([n, d, i], j) => j === 3 ? (left > 0 ? [`${n}${left > 1 ? ` ×${left}` : ''}`, d, i] : null) : [n, d, i]).filter(Boolean);
      return `<h2>حقيبة العدة</h2><p>${have.length} من ${slots} خانات مستعملة. تكبر الحقيبة إلى ${RANKS[1][1]} خانة حين تصير مساعدًا.</p><ul class="dybag">${Array.from({ length: slots }, (_, i) => have[i] ? `<li>${have[i][2]}<b>${have[i][0]}</b><small>${have[i][1]}</small></li>` : '<li class="nil"><small>فارغة</small></li>').join('')}</ul>`;
    },
    dispose() { who?.dispose(); wait?.then(p => p.dispose(), () => {}); floor.geometry.dispose(); floor.material.dispose(); bag?.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); },
  };
}
const MAPV = 190;
/** موضع لمسة على الخريطة بالأمتار. */
export const unmap = ({ WEST, EAST }, u, v) => [u * (EAST - WEST + 8) + WEST - 4, v * MAPV - MAPV / 2];
/** خريطة الحارة من بيانات المشهد نفسه: البيوت والطريقان، وأين أنت الآن. */
export function map({ HOUSES, WEST, EAST, NS, VX, BUILDINGS }, here, goal) {
  const W = EAST - WEST + 8, V = MAPV, X = x => (x - WEST + 4).toFixed(1), Z = z => (z + V / 2).toFixed(1);
  /* المهم وحده يُلوَّن ويُرقَّم، والباقي مبانٍ صامتة */
  const KEY = { saad: ['بيتك', '#35c46a', '⌂'], tools: ['محل الأدوات', '#2f9be0', '⚒'], layla: ['أم ليلى', '#ff9b2f', '1'], yusuf: ['أم يوسف', '#ff9b2f', '2'], nasser: ['عمارة السلم', '#ff9b2f', '3'], salem: ['أم سالم', '#ff9b2f', '4'] };
  const pins = {}, rect = h => { const [a, b, c, d] = h.s === 's' ? [h.x - h.w / 2, h.z - h.d, h.w, h.d] : h.s === 'n' ? [h.x - h.w / 2, h.z, h.w, h.d] : h.s === 'e' ? [h.x - h.d, h.z - h.w / 2, h.d, h.w] : [h.x, h.z - h.w / 2, h.d, h.w], k = h.theme === 'tools' ? 'tools' : h.id || h.k; if (KEY[k]) pins[k] = [a + c / 2, b + d / 2]; return `<rect x="${X(a)}" y="${Z(b)}" width="${c}" height="${d}" rx="2.5" fill="${KEY[k]?.[1] || '#3d567a'}"/>`; };
  const blocks = HOUSES.map(rect).join(''), badges = Object.entries(pins).map(([k, [x, z]]) => `<circle cx="${X(x)}" cy="${Z(z)}" r="7" fill="#fff"/><text x="${X(x)}" y="${(+Z(z) + 3.4).toFixed(1)}">${KEY[k][2]}</text>`).join('');
  return `<svg class="dymap" viewBox="0 0 ${W} ${V}" role="img" aria-label="خريطة الحارة"><rect width="${W}" height="${V}" fill="#1b3049"/><path d="M0 ${V / 2}h${W}M0 ${Z(-NS)}h${W}M0 ${Z(NS)}h${W}${VX.map(v => `M${X(v)} ${Z(-NS)}V${Z(NS)}`).join('')}" stroke="#6d819a" stroke-width="7"/>${BUILDINGS.map(([x, s, hw, d]) => `<rect x="${X(x - hw)}" y="${Z(s < 0 ? -NS - 8 - d : NS + 8)}" width="${2 * hw}" height="${d}" rx="2.5" fill="#3d567a"/>`).join('')}<rect x="${X(236)}" y="${Z(-60)}" width="30" height="48" rx="3" fill="#c8603a"/><text x="${X(251)}" y="${Z(-33)}" style="fill:#fff;font-size:11px">المصنع</text>${[['الحديقة', WEST, -56, '#2f8a4e'], ['الصناعية', 177, 226, '#8a6a4a']].map(([n, a, b, c]) => `<rect x="${X(a)}" y="${Z(-30)}" width="${b - a}" height="25" rx="4" fill="${c}"/><rect x="${X(a)}" y="${Z(5)}" width="${b - a}" height="25" rx="4" fill="${c}"/><text x="${X((a + b) / 2)}" y="${Z(-14)}" style="fill:#fff;font-size:11px">${n}</text>`).join('')}${blocks}${badges}${goal ? `<path transform="translate(${X(goal[0])} ${(+Z(goal[1]) - 7).toFixed(1)})" d="M0 0C-2-5-6-7-6-12a6 6 0 0 1 12 0C6-7 2-5 0 0z" fill="#ff5a3c" stroke="#fff" stroke-width="1.3"/>` : ''}${here ? `<circle cx="${X(here[0])}" cy="${Z(here[1])}" r="4.5" fill="#3fd0ff" stroke="#fff" stroke-width="2"/>` : ''}</svg><ul class="dykey">${Object.keys(KEY).filter(k => pins[k]).map(k => `<li><b style="background:${KEY[k][1]}">${KEY[k][2]}</b>${KEY[k][0]}</li>`).join('')}<li><b style="background:#3fd0ff"></b>أنت</li></ul>`;
}
