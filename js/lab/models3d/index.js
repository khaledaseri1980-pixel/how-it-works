export { layout, T } from './kit.js';
import * as basic from './basic.js';
import * as parts from './parts.js';
import * as protect from './protect.js';
import * as machines from './machines.js';
import * as systems from './systems.js';
export const BUILD = { ...basic, switch: basic.wallswitch, ...parts, ...protect, ...machines, ...systems };
