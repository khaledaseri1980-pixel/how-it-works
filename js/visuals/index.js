// سجل الرسوم المتحركة. لإضافة رسم: أنشئ ملفًا يصدّر دالة ترجع {el, controls, set, frame} ثم سجّله هنا.
// كل رسم مبني على معادلاته، وعناصره تحمل data-part ليُبرزها شرح الخطوات والأجزاء.
import { $, $$, esc, icon, loop, make, reduced, rich } from '../ui.js';

const REG = {
  earthing: () => import('./earthing.js'),
  cable: () => import('./cable.js'),
  battery: () => import('./battery.js'),
  ev: () => import('./ev.js'),
  ohm: () => import('./ohm.js'),
  relay: () => import('./relay.js'),
  motor: () => import('./motor.js'),
  meter: () => import('./meter.js'),
  tank: () => import('./tank.js'),
  resistor: () => import('./resistor.js'),
  capacitor: () => import('./capacitor.js'),
  inductor: () => import('./inductor.js'),
  magnet: () => import('./magnet.js'),
  induce: () => import('./induce.js'),
  lux: () => import('./lux.js'),
  travel: () => import('./travel.js'),
  harm: () => import('./harm.js'),
  verify: () => import('./verify.js'),
  alarm: () => import('./alarm.js'),
  sheet: () => import('./sheet.js'),
  bus: () => import('./bus.js'),
  thev: () => import('./thev.js'),
  reson: () => import('./reson.js'),
  smotor: () => import('./smotor.js'),
  solder: () => import('./solder.js'),
  snd: () => import('./snd.js'),
  radio: () => import('./radio.js'),
  pixel: () => import('./pixel.js'),
  sensors: () => import('./sensors.js'),
  limits: () => import('./limits.js'),
  prelay: () => import('./prelay.js'),
  ats: () => import('./ats.js'),
  homeplan: () => import('./homeplan.js'),
  arcf: () => import('./arcf.js'),
  car12: () => import('./car12.js'),
  loto: () => import('./loto.js'),
  wetz: () => import('./wetz.js'),
  rewv: () => import('./rewv.js'),
  condv: () => import('./condv.js'),
  brdg: () => import('./brdg.js'),
  rlcv: () => import('./rlcv.js'),
  magc: () => import('./magc.js'),
  heatv: () => import('./heatv.js'),
  ffind: () => import('./ffind.js'),
  dbel: () => import('./dbel.js'),
  zloop: () => import('./zloop.js'),
  coast: () => import('./coast.js'),
  ctest: () => import('./ctest.js'),
  atest: () => import('./atest.js'),
  bwire: () => import('./bwire.js'),
  eres: () => import('./eres.js'),
  burnt: () => import('./burnt.js'),
  etools: () => import('./etools.js'),
  rescue: () => import('./rescue.js'),
  homenet: () => import('./homenet.js'),
  subst: () => import('./subst.js'),
  prel: () => import('./prel.js'),
  isc: () => import('./isc.js'),
  exz: () => import('./exz.js'),
  pidv: () => import('./pidv.js'),
  robo: () => import('./robo.js'),
  bms: () => import('./bms.js'),
  emcv: () => import('./emcv.js'),
  adcv: () => import('./adcv.js'),
  serial: () => import('./serial.js'),
  cpuv: () => import('./cpuv.js'),
  dsheet: () => import('./dsheet.js'),
  pcbv: () => import('./pcbv.js'),
  genv: () => import('./genv.js'),
  storev: () => import('./storev.js'),
  hvdcv: () => import('./hvdcv.js'),
  medv: () => import('./medv.js'),
  superv: () => import('./superv.js'),
  esys: () => import('./esys.js'),
  spdv: () => import('./spdv.js'),
  pqv: () => import('./pqv.js'),
  sldv: () => import('./sldv.js'),
  loadv: () => import('./loadv.js'),
  maintv: () => import('./maintv.js'),
  trtest: () => import('./trtest.js'),
  syncv: () => import('./syncv.js'),
  coordv: () => import('./coordv.js'),
  mvgear: () => import('./mvgear.js'),
  hvins: () => import('./hvins.js'),
  windv: () => import('./windv.js'),
  convv: () => import('./convv.js'),
  commv: () => import('./commv.js'),
  lightsys: () => import('./lightsys.js'),
  bmsv: () => import('./bmsv.js'),
  stdv: () => import('./stdv.js'),
  arcsafe: () => import('./arcsafe.js'),
  encv: () => import('./encv.js'),
  hospv: () => import('./hospv.js'),
  dcpow: () => import('./dcpow.js'),
  railv: () => import('./railv.js'),
  weldv: () => import('./weldv.js'),
  shipav: () => import('./shipav.js'),
  efield: () => import('./efield.js'),
  magmat: () => import('./magmat.js'),
  smartg: () => import('./smartg.js'),
  fourv: () => import('./fourv.js'),
  liftv: () => import('./liftv.js'),
  hvacv: () => import('./hvacv.js'),
  biov: () => import('./biov.js'),
  chemv: () => import('./chemv.js'),
  fastv: () => import('./fastv.js'),
  radv: () => import('./radv.js'),
  smhome: () => import('./smhome.js'),
  natv: () => import('./natv.js'),
  hvcable: () => import('./hvcable.js'),
  dcsv: () => import('./dcsv.js'),
  thermov: () => import('./thermov.js'),
  waterv: () => import('./waterv.js'),
  blackout: () => import('./blackout.js'),
  satv: () => import('./satv.js'),
  estat: () => import('./estat.js'),
  matv: () => import('./matv.js'),
  metro: () => import('./metro.js'),
  chipv: () => import('./chipv.js'),
  gridearth: () => import('./gridearth.js'),
  emwave: () => import('./emwave.js'),
  seav: () => import('./seav.js'),
  farmv: () => import('./farmv.js'),
  skinv: () => import('./skinv.js'),
  flowv: () => import('./flowv.js'),
  advcv: () => import('./advcv.js'),
  airv: () => import('./airv.js'),
  madev: () => import('./madev.js'),
  oilv: () => import('./oilv.js'),
  portv: () => import('./portv.js'),
  futv: () => import('./futv.js'),
  enrv: () => import('./enrv.js'),
  secv: () => import('./secv.js'),
  relv: () => import('./relv.js'),
  projv: () => import('./projv.js'),
  phsv: () => import('./phsv.js'),
  linev: () => import('./linev.js'),
  agev: () => import('./agev.js'),
  lessv: () => import('./lessv.js'),
  phase3: () => import('./phase3.js'),
  grid: () => import('./grid.js'),
  pv: () => import('./pv.js'),
  upsv: () => import('./upsv.js'),
  dcm: () => import('./dcm.js'),
  mono: () => import('./mono.js'),
  esd: () => import('./esd.js'),
  triac: () => import('./triac.js'),
  vreg: () => import('./vreg.js'),
  opamp: () => import('./opamp.js'),
  gates: () => import('./gates.js'),
  mcu: () => import('./mcu.js'),
  diode: () => import('./diode.js'),
  transistor: () => import('./transistor.js'),
  contactor: () => import('./contactor.js'),
  breaker: () => import('./breaker.js'),
  sensor: () => import('./sensor.js'),
  power: () => import('./power.js'),
  acdc: () => import('./acdc.js'),
  pf: () => import('./pf.js'),
  timer: () => import('./timer.js'),
  stardelta: () => import('./stardelta.js'),
  loop4: () => import('./loop4.js'),
  plc: () => import('./plc.js'),
  generator: () => import('./generator.js'),
  transformer: () => import('./transformer.js'),
  fridge: () => import('./fridge.js'),
  smps: () => import('./smps.js'),
  clamp: () => import('./clamp.js'),
  oscope: () => import('./oscope.js'),
  megger: () => import('./megger.js'),
  conveyor: () => import('./conveyor.js'),
  vfd: () => import('./vfd.js'),
  board: () => import('./board.js'),
  circuit: () => import('./circuit.js'),
  jointv: () => import('./jointv.js'),
  cookv: () => import('./cookv.js'),
  hpumpv: () => import('./hpumpv.js'),
  camv: () => import('./camv.js'),
  streetv: () => import('./streetv.js'),
  emfv: () => import('./emfv.js'),
  amiv: () => import('./amiv.js'),
  recyv: () => import('./recyv.js'),
  nukev: () => import('./nukev.js'),
  damv: () => import('./damv.js'),
  gturbv: () => import('./gturbv.js'),
  hydrov: () => import('./hydrov.js'),
  mgridv: () => import('./mgridv.js'),
  mktv: () => import('./mktv.js'),
  autov: () => import('./autov.js'),
  seqv: () => import('./seqv.js'),
  arcweldv: () => import('./arcweldv.js'),
  platev: () => import('./platev.js'),
  cathv: () => import('./cathv.js'),
  softv: () => import('./softv.js'),
  minev: () => import('./minev.js'),
  stagev: () => import('./stagev.js'),
  iotv: () => import('./iotv.js'),
  laserv: () => import('./laserv.js'),
  piezov: () => import('./piezov.js'),
  dspv: () => import('./dspv.js'),
};

export async function visual(ref, { isStatic } = {}) {
  const [name, arg] = ref.split(':');
  if (!REG[name]) throw new Error('رسم غير معروف: ' + name);
  const v = await (await REG[name]()).default(arg);
  v.highlight = key => {
    v.el.classList.toggle('focus', !!key);
    $$('[data-part]', v.el).forEach(g => g.classList.toggle('hl', g.dataset.part.split(' ').includes(key)));
  };
  v.ref = ref;
  v.frame(0);
  if (!isStatic) { v.ctl = loop(v.el, v.frame); v.ctl.paused = reduced(); }
  return v;
}

/** بطاقة الرسم الرئيسية: الشكل، التحكم، والخطوات. */
export function visualPanel(v, steps) {
  const el = make(`<div class="vpanel"><div class="sheet"><button class="btn icon play" type="button"></button></div><div class="ctrls"></div>
    ${steps ? `<div class="steps"><ol>${steps.map((s, i) => `<li><button type="button" aria-label="الخطوة ${i + 1}: ${esc(s.t)}">${i + 1}</button></li>`).join('')}</ol>
    <div class="step" aria-live="polite"><h3></h3><p></p></div><div class="nav"><button class="btn quiet prev" type="button">السابق</button><button class="btn next" type="button">الخطوة التالية</button></div></div>` : ''}</div>`);
  el.stepList = steps; el.ref = v.ref;   // للطباعة
  $('.sheet', el).prepend(v.el);
  $('.ctrls', el).append(...v.controls);
  const play = $('.play', el);
  const paint = () => { play.innerHTML = icon(v.ctl.paused ? 'play' : 'pause') + (v.ctl.paused ? 'تشغيل الحركة' : 'إيقاف الحركة'); };
  play.addEventListener('click', () => { v.ctl.paused = !v.ctl.paused; paint(); });
  // مع إيقاف الحركة تبقى المنزلقات تعمل
  $('.ctrls', el).addEventListener('input', () => { if (v.ctl.paused) v.frame(0); });
  $('.ctrls', el).addEventListener('click', () => { if (v.ctl.paused) v.frame(0); });
  paint();
  if (steps) {
    let i = 0;
    const lis = $$('.steps li', el), prev = $('.prev', el), next = $('.next', el);
    const go = (n, apply = true) => {
      i = n; const s = steps[i];
      $('.step h3', el).textContent = s.t; $('.step p', el).innerHTML = rich(s.d);
      lis.forEach((li, k) => { li.className = k < i ? 'past' : k === i ? 'now' : ''; });
      prev.disabled = !i; next.disabled = i === steps.length - 1;
      if (apply) { v.highlight(s.hl); if (s.set) v.set(s.set); if (v.ctl.paused) v.frame(0); }
    };
    lis.forEach((li, k) => $('button', li).addEventListener('click', () => go(k)));
    prev.addEventListener('click', () => go(i - 1)); next.addEventListener('click', () => go(i + 1));
    go(0, false);
  }
  return el;
}
