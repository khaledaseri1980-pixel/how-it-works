// رموز كهربائية وفق أسلوب IEC 60617. المركز (0,0) والمحور الأفقي هو اتجاه التيار.
// h: نصف طول الجسم الذي تبدأ بعده أطراف التوصيل.
const line = (...a) => `<path d="${a.join('')}"/>`;
const up = (a, t) => `<text class="in" transform="rotate(${-a})" y="5">${t}</text>`;
const arm = (closed, nc) => {
  const end = nc ? (closed ? '18 -9' : '13 -21') : (closed ? '16 0' : '14 -14');
  return `<path class="arm" d="M-16 0L${end}"/>` + (nc ? '<path d="M16 0V-12"/>' : '');
};

export const SYMBOLS = {
  resistor: { h: 22, draw: () => '<rect x="-22" y="-8" width="44" height="16"/>' },
  battery: { h: 4, draw: () => line('M-4 -15V15') + '<path d="M4 -7V7" stroke-width="5"/>' + line('M-17 -12h8M-13 -16v8') },
  ac: { h: 17, draw: (p, on, a) => `<circle r="17"/><path transform="rotate(${-a})" d="M-10 0q5 -12 10 0t10 0"/>` },
  lamp: { h: 15, draw: () => '<circle class="glow" r="30"/><circle r="15"/>' + line('M-10.600 -10.600L10.600 10.600M-10.600 10.600L10.600 -10.600') },
  capacitor: { h: 4, draw: () => line('M-4 -15V15M4 -15V15') },
  inductor: { h: 24, draw: () => line('M-24 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0a6 6 0 0 1 12 0') },
  diode: { h: 9, draw: () => '<path class="fill" d="M-9 -11L9 0L-9 11z"/>' + line('M9 -11V11') },
  led: { h: 9, draw: () => '<circle class="glow" r="26"/><path class="fill" d="M-9 -11L9 0L-9 11z"/>' + line('M9 -11V11M0 -13l7 -9m-5 1l5 -1l0 5M9 -14l7 -9m-5 1l5 -1l0 5') },
  nmos: { h: 14, draw: () => line('M-14 0V12H14V0M-14 20H14M0 20V40M0 12V-2') + '<path class="fill" d="M-5 5L0 12L5 5z" transform="translate(0 -5)"/>' },
  switch: { h: 16, draw: (p, on) => arm(on) },
  button: { h: 16, draw: (p, on) => arm(on, p.nc) + `<path stroke-dasharray="3 3" d="M0 ${p.nc ? -8 : on ? 0 : -8}V-26"/>` + line('M-8 -20V-26H8V-20') },
  contact: { h: 16, draw: (p, on) => arm(on, p.nc) },
  overload: { h: 16, draw: (p, on) => arm(on, true) + line('M0 -8V-15M-7 -15h5v-6h5v6h5') },
  breaker: { h: 16, draw: (p, on) => arm(on) + line('M12 -4l8 8M12 4l8 -8') },
  fuse: { h: 22, draw: p => '<rect x="-22" y="-8" width="44" height="16"/>' + (p.s?.blown ? line('M-22 0h14M8 0h14M-5 -5l4 4M5 5l-4 -4') : line('M-22 0H22')) },
  coil: { h: 10, draw: p => '<rect x="-10" y="-20" width="20" height="40"/>' + (p.delay ? '<path d="M-10 20h20v12h-20zM-10 20l20 12M10 20l-20 12"/>' : '') },
  buzzer: { h: 16, draw: () => '<path d="M-16 8A16 16 0 0 1 16 8Z"/>' + line('M-16 0V8M16 0V8M-16 0h0') },
  heater: { h: 22, draw: () => '<rect x="-22" y="-9" width="44" height="18"/>' + line('M-11 -9V9M0 -9V9M11 -9V9') },
  motor: { h: 18, draw: (p, on, a) => '<circle r="18"/>' + up(a, 'M') },
  ammeter: { h: 15, draw: (p, on, a) => '<circle r="15"/>' + up(a, 'A') },
  voltmeter: { h: 15, draw: (p, on, a) => '<circle r="15"/>' + up(a, 'V') },
};
