// رموز الأجهزة والمكونات، وشبكة الدليل المبوّبة التي تعرضها.
import { SYMBOLS } from '../engine/symbols.js';
import { $, $$, esc, make } from '../ui.js';

// رموز للعرض فقط لا يملكها المحاكي
const EXTRA = {
  earth: '<path d="M0 -24V0M-18 0H18M-11 7H11M-4 14H4"/>',
  pot: '<path d="M-50 0H-22M22 0H50M-16 22L18 -20m-10 1l10 -1l-1 10"/><rect x="-22" y="-8" width="44" height="16"/>',
  zener: '<path d="M-50 0H50M9 -11V11M9 -11h-6M9 11h6"/><path class="fill" d="M-9 -11L9 0L-9 11z"/>',
  npn: '<circle r="24"/><path d="M-50 0H-9M-9 -13V13M-9 -6L10 -18V-36M-9 6L10 18V36M1 15l8 2l-3 -8"/>',
  generator: '<path d="M-50 0H-18M18 0H50"/><circle r="18"/><text class="in" y="5">G</text>',
  chassis: '<path d="M0 -26V0M-20 0H20M-16 0l-7 12M0 0l-7 12M16 0l-7 12"/>',
  junction: '<path d="M-50 0H50M0 -34V34"/><circle class="fill" r="4.500"/>',
  crossing: '<path d="M-50 0H50M0 -34V34"/>',
  ntc: '<path d="M-50 0H-22M22 0H50M-26 20h9L18 -20"/><rect x="-22" y="-8" width="44" height="16"/><text class="in" x="32" y="-14">−t°</text>',
  ldr: '<path d="M-50 0H-22M22 0H50M-22 -34l12 18m-7 -3l7 3l0 -7M-6 -34l12 18m-7 -3l7 3l0 -7"/><rect x="-22" y="-8" width="44" height="16"/>',
  thyristor: '<path d="M-50 0H50M9 -11V11M9 4L24 18V34"/><path class="fill" d="M-9 -11L9 0L-9 11z"/>',
  bridge: '<path d="M0 -30L30 0L0 30L-30 0zM-50 0H-30M30 0H50M0 -40V-30M0 30V40M-18 0H18M7 -8V8"/><path class="fill" d="M-7 -8L7 0L-7 8z"/>',
  opto: '<rect x="-36" y="-30" width="72" height="60"/><path d="M-50 -20H-22V-7M-22 7V20H-50M-31 7H-13M-8 -4l12 0m-5 -3l5 3l-5 3M-8 5l12 0m-5 -3l5 3l-5 3M12 -13V13M12 -6L24 -14V-20H50M12 6L24 14V20H50M16 14l8 0l-3 -7"/><path class="fill" d="M-31 -7H-13L-22 7z"/>',
  'contactor-main': '<path d="M-50 0H-16M16 0H50M-16 0L14 -14M16 0a6 6 0 0 0 -12 0"/>',
  isolator: '<path d="M-50 0H-16M16 0H50M-16 0L14 -14M16 -7V7"/>',
  prox: '<path d="M-50 0H-16M16 0H50M-16 0L14 -14M0 -16V-7M0 -36L10 -26L0 -16L-10 -26z"/>',
  rcd: '<path d="M-50 0H-16M16 0H50M-16 0L14 -14M12 -4l8 8M12 4l8 -8M32 12V28H0"/><path stroke-dasharray="3 3" d="M0 28V-7"/><ellipse cx="32" rx="5" ry="12"/><text class="in" x="-16" y="32">IΔ</text>',
  ct: '<path d="M-50 0H50M-7 12V34M7 12V34"/><circle r="12"/>',
  transformer: '<path d="M-50 -24H-13a8 8 0 0 1 0 16a8 8 0 0 1 0 16a8 8 0 0 1 0 16H-50M50 -24H13a8 8 0 0 0 0 16a8 8 0 0 0 0 16a8 8 0 0 0 0 16H50M-2 -26V26M2 -26V26"/>',
};
const REAL = { 'button-no': ['button'], 'button-nc': ['button', { nc: true }, true], 'contact-no': ['contact'], 'contact-nc': ['contact', { nc: true }, true], timer: ['coil', { delay: 1 }] };
export function symbol(id) {
  let body = EXTRA[id];
  if (!body) {
    const [t, p = {}, closed = false] = REAL[id] || [id], { h, draw } = SYMBOLS[t];
    body = `<path d="M-50 0H${-h}M${h} 0H50"/>${draw(p, closed, 0)}`;
  }
  return `<svg class="circuit symsvg" viewBox="-60 -42 120 84" aria-hidden="true"><g class="sym">${body}</g></svg>`;
}

// رسوم الأجهزة بترتيب content/library/devices.json، على مربع 48×48
const DEVICE = [
  '<path d="M14 16h18l3 24H11zM18 16c0-6 10-6 10 0M35 20c7 0 8 14-1 14M14 20l-6-3M23 9V6"/><path class="hot" d="M16 35h14"/>',
  '<path d="M7 20h34v18a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3zM41 25h4v6"/><path class="hot" d="M14 20v-9a4 4 0 0 1 4-3h12a4 4 0 0 1 4 3v9"/>',
  '<path d="M7 6h34v36H7zM7 15h34M12 21h24v15H12z"/><circle cx="14" cy="10.500" r="1.500"/><circle cx="21" cy="10.500" r="1.500"/><path class="hot" d="M17 32h14M17 25h14"/>',
  '<path d="M4 11h40v26H4zM34 11v26M39 18v.1M39 24v.1M39 30v.1"/><path class="hot" d="M11 19q4-4 8 0t8 0M11 25q4-4 8 0t8 0M11 31q4-4 8 0t8 0"/>',
  '<path d="M5 8h38v32H5zM20 36h8"/><circle cx="16" cy="21" r="7"/><circle cx="33" cy="21" r="6"/><circle class="hot" cx="16" cy="21" r="3"/><circle class="hot" cx="33" cy="21" r="2.500"/>',
  '<path d="M12 4h24v38H12zM12 18h24M17 9v5M17 23v8M15 42v2M33 42v2"/><path class="cold" d="M28 24v10M23.700 26.500l8.600 5M32.300 26.500l-8.600 5"/>',
  '<path d="M15 5h18l-3 23H18zM17 28h14l3 14H14zM33 10h5v12h-6"/><circle cx="24" cy="36" r="2"/><path class="hot" d="M19 24l5-3 5 3"/>',
  '<path d="M7 5h34v38H7zM7 13h34M12 9h6"/><circle cx="19" cy="28" r="7"/><path d="M31 21v14M35 21v14"/><path class="cold" d="M13 39q3-2 6 0t6 0 6 0 5 0"/>',
  '<path d="M8 4h32v40H8zM8 13h32M13 8.500h7"/><circle cx="34" cy="8.500" r="1.500"/><circle cx="24" cy="28" r="11"/><path class="cold" d="M14 29q5-4 10 0t10 0"/>',
  '<path d="M8 4h32v40H8zM8 13h32M13 8.500h7"/><circle cx="24" cy="28" r="11"/><path class="hot" d="M19 33q-3-3 0-5t0-5M24 33q-3-3 0-5t0-5M29 33q-3-3 0-5t0-5"/>',
  '<path d="M5 42h12l-3-6H8zM11 36L20 9q2-5 7-4 5 2 5 9v8"/><path d="M22 38v-8a8 8 0 0 1 16 0h2a4 4 0 0 1 4 4v4z"/><circle cx="28" cy="40" r="3"/><circle cx="40" cy="40" r="2.500"/>',
  '<path d="M4 37c2-11 9-16 20-16h12l7 16zM17 21c0-7 4-10 10-10h9v10"/><path class="hot" d="M10 42h.1M18 42h.1M26 42h.1M34 42h.1"/>',
  '<path d="M30 9H16a9 9 0 0 0 0 18h14zM30 12l8-2v16l-8-2M15 27l3 15h7l-3-15"/><circle cx="17" cy="18" r="3"/><path class="hot" d="M42 13h3M42 18h4M42 23h3"/>',
  '<path d="M13 5h22a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3zM18 37v7M30 37v7"/><circle cx="24" cy="29" r="3"/><path class="hot" d="M24 11q5 5 0 11q-5-6 0-11"/>',
  '<path d="M4 9h40v15H4zM9 19h30M37 13.500h2"/><path class="cold" d="M13 30q-4 4 0 10M24 30v10M35 30q4 4 0 10"/>',
  '<path d="M4 9h40v13H4zM9 17h30"/><path class="cold" d="M5 30c8 0 8 12 16 12h22"/><path d="M5 45h38"/>',
  '<path d="M7 6h34v30H7zM12 12h24M12 18h24M12 24h24M12 30h24M11 36v7M37 36v7"/><path class="cold" d="M20 39q-3 4 0 5 3-1 0-5M29 39q-3 4 0 5 3-1 0-5"/>',
  '<circle cx="24" cy="19" r="15"/><circle cx="24" cy="19" r="2.500"/><path class="cold" d="M24 16.500q-6-8 1-10 5 4-1 10M26.200 20.300q10-1 8 6-6 2-8-6M21.800 20.300q-4 9-9 4 1-6 9-4"/><path d="M24 34v9M15 43h18"/>',
  '<path d="M4 12h27v26H4zM35 16v18M7 38v4M28 38v4"/><circle cx="17" cy="25" r="8"/><path d="M17 17v16M9 25h16"/><path class="hot" d="M39 17h6l-2-2M45 17l-2 2"/><path class="cold" d="M45 32h-6l2-2M39 32l2 2"/>',
  '<path d="M18 33c0-6-7-8-7-16a13 13 0 0 1 26 0c0 8-7 10-7 16zM19 38h10M21 43h6"/><path class="hot" d="M20 33l-2-13 3 3 3-3 3 3 3-3-2 13"/>',
  '<path d="M12 20a12 12 0 0 1 24 0zM12 20l5 13h14l-3 0 8-13M20 38h8M22 43h4"/><path class="hot" d="M24 3v2M9 8l2 1.500M39 8l-2 1.500M18 15h.1M24 13h.1M30 15h.1"/>',
  '<path d="M9 17h30v9H9zM5 19h4v5H5zM39 19h4v5h-4zM4 10h40v3H4z"/><path class="hot" d="M14 32l-2 5M24 32v6M34 32l2 5"/>',
  '<path d="M11 14h20v21H11zM17 14V6M25 14V6M21 35v3q0 5 6 5h10"/><path class="hot" d="M22 18l-4 7h6l-3 6"/>',
  '<path d="M5 15h38v25H5zM10 15v-5h7v5M31 15v-5h7v5"/><path class="cold" d="M10 24h7"/><path class="hot" d="M31 24h7M34.500 20.500v7"/><path d="M5 32h38"/>',
  '<path d="M14 9h20v34H14zM20 9V5h8v4"/><path class="ok" d="M19 38h10M19 32h10M19 26h10"/><path d="M19 20h10"/>',
  '<path d="M12 5h24v38H12zM17 11h14v7H17z"/><circle cx="24" cy="24" r="1.500"/><path class="hot" d="M25 28l-4 6h6l-3 5"/>',
  '<path d="M12 18h28l4 18H4zM10 24h31M7 30h35M21 18l-3 18M31 18l1 18M24 36v7M17 43h14"/><path class="hot" d="M9 10a5 5 0 0 1 10 0M14 2v.1M5 6l1 .5M23 6l-1 .5"/>',
  '<path d="M4 10h40v28H4zM30 10L18 38"/><path d="M8 18h10M8 22h2M12 22h2M16 22h2"/><path class="hot" d="M28 30q3.500-7 6.500 0t6.500 0"/>',
  '<path d="M9 6h30v36H9zM14 28h20M14 33h20M14 38h20"/><path d="M14 22a10 10 0 0 1 20 0z"/><path class="hot" d="M24 22l5-6"/>',
  '<path d="M20 32H5v-9l5-3 5-8h13l7 8 5 2v10h-3M14 20h18"/><circle cx="13" cy="33" r="4"/><circle cx="32" cy="33" r="4"/><path class="ok" d="M24 41v3h16q5 0 5-6V14M42 14h6M43 10v4M47 10v4"/>',
  '<circle cx="19" cy="27" r="11"/><path d="M19 16h14V9M8 27H3M12 38v5h14v-5"/><path class="cold" d="M19 21v12M13 27h12M29 5h8M33 5v4M41 9q-3 4 0 6 3-2 0-6"/>',
  '<path d="M9 13h25v22H9zM34 20h4v8h-4zM38 24h7M13 35v5M30 35v5"/><path class="hot" d="M4 19h5M6.500 16.500v5"/><path class="cold" d="M4 30h5"/>',
  '<circle cx="24" cy="24" r="19"/><circle cx="24" cy="24" r="6"/><path d="M24 5v8M24 35v8M7.500 14.500l7 4M33.500 29.500l7 4M7.500 33.500l7-4M33.500 18.500l7-4"/><path class="hot" d="M20 13h8M20 35h8"/>',
  '<path d="M8 8h32v32H8zM12 12h.1M36 12h.1M12 36h.1M36 36h.1"/><circle cx="24" cy="24" r="11"/><path class="hot" d="M24 24V13M24 24l7.800-7.800"/><circle cx="24" cy="24" r="2"/>',
  '<path d="M8 21h26v20H8zM4 27h4M34 27h4"/><circle cx="26" cy="21" r="4"/><path class="hot" d="M26 21L12 8M31 7q9 3 9 13M40 20l-3-3M40 20l3-3"/>',
  '<path d="M9 5h30v38H9zM15 38h18"/><path d="M14 10v21h21"/><path class="hot" d="M15 30q7 0 9-9t10-9"/>',
  '<path d="M9 4h30v40H9zM24 14v30M9 14h30"/><path class="hot" d="M20 11l4-5 4 5"/><path d="M19 26v6M29 26v6"/>',
  '<path d="M4 16h20v22H4zM8 22h8M9 16v-4h10v4M24 32q8 0 8-9l8-14"/><path class="hot" d="M30 30l-3 6M34 29l1 7M38 27l5 5M26 42h19"/>',
  '<path d="M8 4h32v40H8zM13 9h22v10H13z"/><path class="hot" d="M17 12v4M22 12v4M27 12v4M31 12v4"/><circle cx="24" cy="31" r="7"/><path d="M24 31l4-4"/>',
  '<path d="M6 8h36l-4 11H10zM19 13h10"/><path class="hot" d="M16 26q-4 4 0 8t0 8M24 26q-4 4 0 8t0 8M32 26q-4 4 0 8t0 8"/>',
  '<path d="M9 35c5-4 4-9 4-15a11 11 0 0 1 22 0c0 6-1 11 4 15zM20 39a4 4 0 0 0 8 0M24 9V5"/><path class="hot" d="M5 12q-2 5 0 10M43 12q2 5 0 10"/>',
  '<path d="M9 21h30v22H9zM15 21v-6a9 9 0 0 1 18 0v6"/><path class="hot" d="M25 25l-5 7h8l-4 7"/>',
  '<path d="M6 18h8l12-10v32L14 30H6z"/><path class="hot" d="M31 18q4 6 0 12M36 13q8 11 0 22"/>',
  '<path d="M4 8h40v27H4zM14 42h20M24 35v7M19 12l-8 8"/><path class="hot" d="M20 16l10 5.500-10 5.500z"/>',
  '<path d="M5 27h38v12H5zM11 27V9M37 27V9M11 33h.1M17 33h.1M23 33h.1M32 33h6"/><path class="cold" d="M17 14q7-6 14 0M20 19q4-3 8 0M24 23v.1"/>',
  '<path d="M12 18V5h24v13M5 18h38v17h-7M12 35H5V18M12 28h24v15H12zM37 23h.1"/><path class="hot" d="M17 33h14M17 38h9"/>',
  '<path d="M10 15a14 11 0 0 1 28 0v26H10zM10 24h28M20 31h8v5h-8zM20 36v7M28 36v7"/><path class="hot" d="M17 18q3.500-4 7 0t7 0"/>',
  '<path d="M8 5h32v10H8zM8 15v28h32M8 43V5M19 15v5h13v-5M32 18h10M20 31h11v6a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4z"/><path class="hot" d="M23.500 23v4M27.500 23v4"/>',
  '<path d="M5 8h10v24H5zM19 8h10v24H19zM7 5h6v3H7zM21 5h6v3h-6zM15 12h4M29 12h5q6 0 6 7v4h-4"/><path class="cold" d="M38 28q-6 8 0 11 6-3 0-11M8 16h4M8 21h4M8 26h4M22 16h4M22 21h4M22 26h4"/>',
  '<path d="M4 14l30-7 4 14-30 7zM38 11l5-1 2 9-5 1M16 26l3 8H8M8 27v16"/><circle cx="31" cy="15.500" r="3.500"/><path class="hot" d="M30 28q5 2 5 8M35 25q7 3 7 11"/>',
  '<path d="M7 8h34v30H7zM12 38v5M36 38v5"/><path class="hot" d="M12 16h24M12 23h24M12 30h24"/>',
  '<path d="M19 4h10v14H19zM6 30l13-12h10l13 12v6H6z"/><path class="cold" d="M15 44v-5M24 44v-5M33 44v-5"/>',
  '<path d="M10 20h28v17a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5zM10 20q14-10 28 0M24 15v-3"/><circle class="hot" cx="24" cy="31" r="3"/><path class="hot" d="M18 9q-3-3 0-5M30 9q3-3 0-5"/>'
];
// المكونات بترتيب content/library/parts.json: اسم رمز قياسي، أو رسم خاص على 120×84
const own = b => ({ b }), chip = t => own(`<path d="M-34 -18H-24M-34 0H-24M-34 18H-24M24 -18H34M24 0H34M24 18H34"/><rect x="-24" y="-28" width="48" height="56" rx="3"/><text class="in" y="6">${t}</text>`);
const PART = ['resistor', 'pot', 'ntc', own('<path d="M-50 0H-22M22 0H50M-28 20h9L18 -20"/><rect x="-22" y="-8" width="44" height="16"/><text class="in" x="34" y="-14">U</text>'), 'ldr',
  own('<path d="M-50 0H-22M22 0H50M-16 -8V-26M16 -8V-26"/><rect x="-22" y="-8" width="44" height="16"/><text class="in" y="-20">mV</text>'),
  'capacitor', own('<path d="M-50 0H-7M7 0H50M-7 -20V20M-26 -16h10M-21 -21v10"/><path d="M14 -20Q0 0 14 20"/>'), own('<path d="M-50 0H-7M7 0H50M-7 -16V16M7 -16V16"/><circle r="30" style="fill:none"/><text class="in" x="44" y="-20">M</text>'),
  own('<path d="M-50 0H-14M-2 0H2M14 0H50M-14 -18V18M-2 -18V18M2 -18V18M14 -18V18"/>'), 'inductor', own('<path d="M-50 0H50"/><rect x="-20" y="-15" width="40" height="30" rx="8"/><path d="M-20 0H20"/>'),
  own('<path d="M-50 0H-17M17 0H50M-17 -16V16M17 -16V16"/><rect x="-9" y="-20" width="18" height="40"/>'), 'diode', 'bridge', 'zener',
  own('<path d="M-50 0H50M9 -13V13M9 -13h7v5M9 13h-7v-5"/><path class="fill" d="M-9 -11L9 0L-9 11z"/>'), 'led', own('<path d="M-50 0H50M0 -13V13M0 -13l-6 -5M0 13l6 5"/><path class="fill" d="M-20 -11L0 0L-20 11zM20 -11L0 0L20 11z"/>'),
  'npn', 'nmos', own('<circle r="26"/><path d="M-50 0H-14M-14 -13V13M-7 -13V13M-7 -7L10 -18V-38M-7 7L10 18V38M1 16l8 1l-3 -8"/>'), own('<path d="M-50 0H50M0 -24V24M12 12L26 26H40"/><path class="fill" d="M-14 -22L0 -11L-14 0zM14 0L0 11L14 22z"/>'), 'opto', chip('7805'),
  own('<rect x="-34" y="-26" width="68" height="52" rx="3"/><path d="M-34 26L34 -26M-50 0H-34M34 0H50"/><text class="in" x="-16" y="-6">12</text><text class="in" x="18" y="18">5</text>'),
  own('<path d="M-26 -28V28L28 0zM-48 -13H-26M-48 13H-26M28 0H50M-20 -13h8M-16 -17v8M-20 13h8"/>'), own('<path d="M-26 -28V28L28 0zM-48 -13H-26M-48 13H-26M28 0H50M-14 6h8v-12h8"/>'), chip('555'),
  own('<path d="M-22 -24H0A24 24 0 0 1 0 24H-22zM-46 -12H-22M-46 12H-22M24 0H46"/>'), chip('CPU'), own('<path d="M-32 -26H18L38 0L18 26H-32zM-50 0H-32M38 0H50"/><text class="in" x="-2" y="6">A/D</text>'),
  own('<path d="M-46 -18H-6L22 0L-6 18H-46"/><circle class="fill" cx="22" r="6"/>'), own('<rect x="-20" y="-20" width="40" height="40"/><path d="M-20 -20L20 20M-20 20L20 -20M-44 0H-20M20 0H44M0 -34V-20M0 20V34"/>'),
  own('<rect x="-44" y="-24" width="26" height="48" rx="3"/><path d="M-8 -10Q2 0 -8 10M6 -18Q22 0 6 18M22 -26Q44 0 22 26"/>'), own('<path d="M0 -34L34 0L0 34L-34 0z"/><path d="M-24 -18l14 14M10 4l14 14M10 -4l14 -14M-24 18l14 -14" stroke-width="6"/>'),
  own('<circle r="32"/><circle r="7"/><path d="M0 -26V-16M0 16V26M-26 0H-16M16 0H26M-18 -18l7 7M11 11l7 7M-18 18l7 -7M11 -11l7 -7"/>'), own('<path d="M-50 10H-16M16 10H50M-16 10L16 -8M0 1V-14"/><circle cy="-22" r="8"/>'),
  own('<path d="M-52 0H-6M6 0H52M-6 0L12 -7"/><rect x="-36" y="-14" width="72" height="28" rx="14" style="fill:none"/>'), own('<path d="M-24 -26A26 26 0 0 1 -24 26zM-46 -10H-24M-46 10H-24M14 -14Q24 0 14 14M26 -22Q42 0 26 22"/>'),
  own('<rect x="-24" y="-36" width="48" height="72" rx="3"/><path d="M-10 -24H10M12 -20V-4M12 4V20M-10 24H10M-12 4V20M-12 -20V-4M-10 0H10" stroke-width="5"/>'),
  own('<path d="M-50 0H-28M28 0H50"/><rect x="-28" y="-20" width="56" height="40"/><path d="M-16 8q4 -14 8 0t8 0t8 0t8 0"/>'),
  own('<path d="M-50 0H-28M28 0H50"/><rect x="-28" y="-20" width="56" height="40"/><path d="M-4 -12V12M4 -12V12M-16 0H-4M4 0H16"/>'),
  own('<circle cx="-34" r="12"/><circle cx="34" r="12"/><path d="M-20 0H20M12 -6l8 6l-8 6"/>'),
  own('<circle cx="-34" r="12"/><path d="M-20 -6H26M26 6H-20M-12 1l-8 5l8 5M32 -20V20M32 -20l8 6l-8 7l8 6l-8 7l8 7l-8 7"/>'),
  own('<circle cx="-30" r="12"/><path d="M-16 -6H22M22 6L-16 6M-8 1l-8 5l8 5"/><rect x="26" y="-22" width="16" height="44"/>'),
  own('<path d="M-30 -18H30M-20 -18A20 20 0 0 0 20 -18M0 6V34M-14 4L-28 30M14 4L28 30"/>'),
  own('<path d="M-50 0H-22M22 0H50M-28 24h9L18 -24"/><rect x="-22" y="-9" width="44" height="18"/><text class="in" x="34" y="-16">Pt</text>'),
  own('<path d="M-50 10H-18M18 10H50M-18 10L16 -8M0 1V20"/><circle cy="28" r="8"/>'),
  own('<path d="M-50 10H-18M18 10H50M-18 10L16 -8M0 1V16M-14 30A14 14 0 0 1 14 30z"/>'),
  own('<path d="M-50 10H-18M18 10H50M-18 10L16 -8M0 1V18"/><path d="M-20 30H16M8 24l8 6l-8 6"/>'),
  own('<path d="M-50 10H-18M18 10H50M-18 10L16 -8M0 1V-10h-6v-8h12v-8h-6v-8"/>'),
  own('<path d="M-38 -34V34M38 -34V34M-36 -24H36M-36 -8H36M-36 8H36M-36 24H36" />'),
  own('<rect x="-24" y="-24" width="48" height="48"/><circle r="13"/><path d="M0 0V-9M0 0l6 4M-50 0H-24M24 0H50"/>'),
  own('<circle r="26"/><path d="M0 0V-17M0 0l12 8M-50 0H-26M26 0H50"/>'),
  own('<rect x="-34" y="-18" width="68" height="36" rx="3"/><text class="in" y="7">123</text><path d="M-50 0H-34M34 0H50"/>'),
  own('<rect x="-24" y="-26" width="48" height="52"/><text class="in" y="6">3~</text><path d="M-14 -40V-26M0 -40V-26M14 -40V-26M0 26V40"/>'),
  own('<rect x="-30" y="-26" width="60" height="52" rx="3"/><text class="in" y="-3">PV</text><text class="in" y="18">SV</text><path d="M-50 0H-30M30 0H50"/>'),
  own('<rect x="-28" y="-26" width="56" height="52"/><path d="M-50 -12H-28M-50 12H-28M28 0H50M-12 -2l8 9l16 -18" />'),
  own('<path d="M-34 -20V28H34V-20M-34 4H34M-16 -34V22M0 -34V8M16 -34V-8"/>'),
  own('<rect x="-24" y="-24" width="48" height="48"/><path d="M-12 10h10V-10h12M-50 0H-24M24 0H50"/>'),
  own('<path d="M-50 12H-16M16 12H50M-16 12L18 12M0 12V-6M-18 -6A18 16 0 0 1 18 -6z"/>'),
  own('<circle r="24"/><path d="M-10 14L12 -16M-34 -28l6 6M34 -28l-6 6M0 -38v8"/>'),
  own('<circle r="22"/><path d="M-15.500 -15.500L15.500 15.500M-15.500 15.500L15.500 -15.500M-50 0H-22M22 0H50"/>'),
  own('<path d="M-34 6V30L0 18zM34 6V30L0 18zM0 18V-6M-16 -30H16V-6H-16zM-16 -6L16 -30"/>'),
  own('<path d="M-50 10H-18M18 10H50M-18 10L18 10M0 10V-8M-20 -8H20V-28H-20z"/>')];

/** رمز عنصر في الدليل حسب موضعه في ملفه. */
export function glyph(kind, i) {
  if (kind === 'devices') return `<svg class="dev" viewBox="0 0 48 48" aria-hidden="true">${DEVICE[i]}</svg>`;
  const p = PART[i];
  return p.b ? `<svg class="circuit symsvg" viewBox="-60 -42 120 84" aria-hidden="true"><g class="sym">${p.b}</g></svg>` : symbol(p);
}
export const COUNT = { devices: DEVICE.length, parts: PART.length };

const picked = {};
/** تبويب لكل فئة وتحته محتواها فقط. groups: [[العنوان، العناصر]]، وmem يحفظ الفئة المفتوحة عند الرجوع، وlist لعناصر <li>. */
export function chips(label, cats, cls, item, mem, list = false) {
  // «الكل» أولًا، وتُفتح وحدها إن كانت العناصر قليلة حتى لا تطول الصفحة
  const all = cats.flatMap(g => g[1]), groups = list || cats.length < 2 ? cats : [['الكل', all], ...cats], first = groups !== cats && all.length > 24 ? 1 : 0;
  const many = groups.length > 8, pick = many ? `<select class="gsel" aria-label="${esc(label)}">${groups.map(([g, l], k) => `<option value="${k}">${esc(g)} (${l.length})</option>`).join('')}</select>` : '';
  const el = make(`<div>${pick}<div class="gtabs${many ? ' many' : ''}" role="tablist" aria-label="${esc(label)}">${groups.map(([g, l], k) => `<button type="button" role="tab" id="g-${k}" aria-controls="gbody">${esc(g)}<small>${l.length}</small></button>`).join('')}</div><div class="${list ? '' : cls}" id="gbody" role="tabpanel"></div></div>`);
  const tabs = $$('.gtabs button', el), body = $('#gbody', el), bar = $('.gtabs', el), sel = $('.gsel', el);
  const center = (k, behavior) => { const r = tabs[k].getBoundingClientRect(), q = bar.getBoundingClientRect(); bar.scrollBy({ left: r.left + r.width / 2 - q.left - q.width / 2, behavior }); };
  const go = (k, user) => {
    picked[mem] = k; if (sel) sel.value = k;
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', j === k); b.tabIndex = j === k ? 0 : -1; });
    body.setAttribute('aria-labelledby', 'g-' + k);
    const html = groups[k][1].map(item).join('');
    body.innerHTML = list ? `<ul class="${cls}">${html}</ul>` : html;
    if (user) { tabs[k].focus({ preventScroll: true }); center(k, 'smooth'); }
  };
  sel?.addEventListener('change', () => go(+sel.value));
  tabs.forEach((b, k) => {
    b.addEventListener('click', () => go(k, true));
    b.addEventListener('keydown', e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (s) { e.preventDefault(); go((k + s + tabs.length) % tabs.length, true); } });
  });
  go(picked[mem] ?? first);
  if (picked[mem]) requestAnimationFrame(() => center(picked[mem], 'auto'));
  return el;
}
/** شبكة الدليل: بطاقات متساوية برموزها تحت تبويب فئتها. */
export function guideGrid(kind, meta, items) {
  const cats = [...new Set(items.map(x => x.cat))].map(c => [c, items.flatMap((x, i) => x.cat === c ? [[x, i]] : [])]);
  const el = make(`<section class="guide"><div class="gtop"><h2 class="sub">${esc(meta.title)}</h2><a href="${meta.href}">عرض الكل (${items.length})</a></div></section>`);
  el.append(chips('فئات ' + meta.title, cats, 'ggrid', ([x, i]) => `<a href="${meta.href}-${i}"><span class="gic">${glyph(kind, i)}</span><b>${esc(x.name)}</b></a>`, kind));
  if (kind === 'devices') el.append(make('<p class="to3d"><a class="btn quiet" href="#lab-3d">فكّك الأجهزة ثلاثية الأبعاد</a></p>'));
  return el;
}
