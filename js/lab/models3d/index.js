export { layout, T } from './kit.js';
import * as basic from './basic.js';
import * as parts from './parts.js';
import * as protect from './protect.js';
import * as machines from './machines.js';
import * as systems from './systems.js';
import * as kitchen from './kitchen.js';
import * as home from './home.js';
import * as energy from './energy.js';
import * as more from './more.js';
import * as wiring from './wiring.js';
import * as control from './control.js';
import * as appliances from './appliances.js';
import { EXTRA } from './extra.js';
/** المجسمات بأجزائها الأولى، تكفي مشاهد الدروس. */
export const BASE = { ...basic, switch: basic.wallswitch, ...parts, ...protect, ...machines, ...systems, ...kitchen, ...home, ...energy, ...more, ...wiring, ...control, ...appliances };
// ما يقع خارج الغلاف يبقى آخر القائمة، والباقي يخرج قبل الغلاف عند التفكيك
const OUTER = /^(cord|feet|plug|backbox|socket|clip|holder|knob|mount|base|kick|hinges|hoses|gauge|lamp|remote|cable|duct|jacket|head|loop|bracket|handle|clamps|clip|rails|earth|antenna|dcswitch|bypass|coupling|connector|panel|travelling|limits|earthclamp|switch|louver|swingknob|neck|cement|solder|washer|weld|strap|clamps|screws|gland|printing|resistor|pads|vent|marking|label|lugs|din|rail|legend|shroud|wiring|heatsink|grease|gateres|indicator|window|auxterm|plate|eyebolt|drain|clamp|hood|starter|overload|grommets|probes|stand|buttons|clips|inlet|usb|insulator|glands|feed|labels|blanks|guard|oil|grille|bolts|gasket|seals|release|display|terminal|terminals|drain|ports|doorswitch|fuse)$/;
const COVER = /^(case|cover|door|glass|pot|lens|globe|shell|housing|lid|jacket|sleeve|wrap|fixture|body|dome|can|box|coat|band)$/;
const join = (a, b) => { const at = a.findIndex((p, i) => i && COVER.test(p.key)); return at < 0 ? [...a, ...b] : [...a.slice(0, at), ...b.filter(p => !OUTER.test(p.key)), ...a.slice(at), ...b.filter(p => OUTER.test(p.key))]; };
/** المجسم كاملًا للتفكيك: أجزاؤه الأولى وما أُضيف إليها. */
export const BUILD = Object.fromEntries(Object.entries(BASE).map(([id, f]) => [id, () => { const m = f(); return EXTRA[id] ? { ...m, parts: join(m.parts, EXTRA[id]()) } : m; }]));
