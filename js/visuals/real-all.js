// كل المشاهد الواقعية في فهرس واحد. لا يُحمَّل إلا حين يفتح الزائر مشهدًا.
import { SCENES as ZERO } from './real-scenes.js';
import { HOME } from './real-home.js';
import { PARTS } from './real-parts.js';
import { CONTROL } from './real-control.js';
import { HOUSE } from './real-house.js';
import { MORE_KIT, MORE_SCENES } from './real-more.js';
import { CTRL_KIT, CTRL_SCENES } from './real-ctrl.js';
import { CABLE_KIT, CABLE_SCENES } from './real-cable.js';
import { STAR_KIT, STAR_SCENES } from './real-star.js';
export { apart } from './real-apart.js';
export { about, act, actOf } from './real-info.js';
export { T } from '../lab/models3d/kit.js';
const tag = (o, p) => Object.fromEntries(Object.entries(o).map(([k, f]) => [p + k, f]));
export const SCENES = { ...ZERO, ...tag(HOME, 'h-'), ...tag(PARTS, 'p-'), ...tag(CONTROL, 'c-'), ...tag(HOUSE, 'w-'), ...MORE_SCENES, ...CTRL_SCENES, ...CABLE_SCENES, ...STAR_SCENES };

// ما يمكن تفكيكه في كل مشهد، زيادة على الأجهزة الجاهزة الموضوعة فيه
const T3 = ['battery', 'bulb', 'switch'], MORE = {
  circuit: T3, draw: T3, three: ['bulb', 'switch'], source: ['battery', 'bulb'], wire: ['cable', 'bulb', 'battery'], switch: ['switch'], load: ['kettle', 'fan', 'bulb'], socket: ['outlet', 'plug'], short: ['board', 'breaker', 'rcd'], lamp: ['switch', 'bulb', 'board'], outlet: ['outlet', 'plug', 'board'],
  'h-start': T3, 'h-power': ['bulb'], 'h-earthing': ['cable', 'rcd'], 'h-work': ['board', 'breaker'], 'h-house': ['board', 'bulb'], 'h-fuses': ['fuse', 'breaker'], 'h-supply': ['board', 'breaker'], 'h-saudi': ['outlet', 'plug'], 'h-multimeter': ['battery'], 'h-measure': ['bulb', 'battery'], 'h-fix': ['plug', 'outlet', 'breaker'], 'h-plate': ['charger', 'kettle'], 'h-load': ['plug', 'outlet'], 'h-megger': ['cable'], 'h-clamp': ['cable'],
  'p-ohm': ['bulb', 'battery'], 'p-series': ['bulb', 'battery'], 'p-kirchhoff': ['cable'], 'p-resistor': ['led'], 'p-capacitor': ['capacitor', 'led'], 'p-emag': ['electromagnet', 'relay', 'bell'], 'p-induce': ['shakelight', 'generator', 'transformer'], 'p-inductor': ['inductor', 'bell'], 'p-diode': ['bulb', 'battery'], 'p-acdc': ['battery', 'outlet'], 'p-timing': ['capacitor', 'led'], 'p-read': T3, 'p-bread': ['led', 'battery'], 'p-cablesize': ['cable'], 'p-batteries': ['battery'], 'p-transformer': ['transformer'], 'p-generator': ['generator', 'bulb'], 'p-car': ['lithium', 'bldc', 'evcharger'],
  'c-relay': ['relay', 'bulb'], 'c-startstop': ['button', 'contactor'], 'c-control': ['button'], 'c-handauto': ['button'], 'c-logic': ['relay'], 'c-timer': ['switch', 'bulb'], 'c-sensor': ['prox'], 'c-conveyor': ['conveyor', 'prox'], 'c-plc': ['button', 'bulb'],
  'w-single': ['switch', 'bulb', 'board'], 'w-stairs': ['twoway', 'bulb', 'board'], 'w-corridor': ['twoway', 'inter', 'bulb'], 'w-bell': ['bell', 'transformer', 'button'], 'w-fan': ['fan', 'capacitor'], 'w-pir': ['relay', 'bulb'], 'w-heater': ['switch', 'board'], 'w-double': ['switch', 'bulb', 'board'], 'w-sockets': ['outlet', 'plug', 'breaker'], 'w-photo': ['relay', 'bulb'], 'w-timer': ['button', 'relay', 'bulb'],
};
export const partsOf = (id, g) => { const s = new Set(MORE[id] || MORE_KIT[id] || CTRL_KIT[id] || CABLE_KIT[id] || STAR_KIT[id]); g.traverse(o => { if (o.userData.prop) s.add(o.userData.prop); }); return [...s].slice(0, 6); };
