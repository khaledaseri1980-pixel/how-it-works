// التأريض: غسالة لمس فيها سلك الطور الهيكل، مع أرضي أو من دونه، وفي نظام TN أو TT.
import { choice } from '../ui.js';
import { flow, text } from './kit.js';
import { make } from '../ui.js';

export default function () {
  const s = { fault: 0, pe: 1, sys: 'tn', rcd: 1 };
  let t = 0;
  const el = make(`<svg class="visual" viewBox="0 0 640 440" role="img" aria-label="محوّل يغذي غسالة، مع مسار تيار العطل عبر سلك الأرضي أو عبر جسم إنسان">
    <g data-part="source"><rect class="gap" x="20" y="70" width="90" height="120" rx="8"/><path class="coilw" fill="none" stroke="var(--or)" stroke-width="4" d="M66 86q22 10 0 20q22 10 0 20q22 10 0 20q22 10 0 20"/><text class="sm" x="65" y="60" text-anchor="middle">230 V</text><path class="wire" d="M66 170V330"/><path class="wire" d="M44 330H88M52 338H80M60 346H72"/></g>
    <g data-part="device"><rect class="gap" x="170" y="64" width="92" height="116" rx="8"/><text class="sm dv" x="216" y="56" text-anchor="middle"></text><path class="wire brk" d=""/><path class="wire" d="M66 86H190M242 86H400"/><path class="wire" d="M66 166H400"/></g>
    <g data-part="chassis"><rect class="body steel" x="400" y="60" width="130" height="190" rx="10"/><circle class="gap" cx="465" cy="165" r="42"/><rect class="lcd" x="414" y="74" width="60" height="22" rx="3"/><path class="spark" fill="#ffd23f" stroke="var(--bad)" stroke-width="2" d="M412 78l5 12 12-4-6 10 8 7-12 1-2 12-7-10"/></g>
    <g data-part="pe"><path class="pew" fill="none" stroke="#3a9b4b" stroke-width="5" stroke-dasharray="14 6"/><text class="sm pet" x="250" y="222"></text></g>
    <g data-part="rod"><path class="wire rodw" d="M480 338V392" stroke-width="6"/><path class="wire" d="M20 338H620" stroke-dasharray="2 8"/><text class="sm rt" x="494" y="380"></text></g>
    <g data-part="person"><g fill="none" stroke="var(--draw)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><circle cx="590" cy="150" r="17" stroke-width="4"/><path d="M590 170V250M590 188L532 178M590 188L606 232M590 250L576 334M590 250L606 334"/></g></g>
    <path class="wire dotflow ci fl" d=""/>
    <text class="mid st" x="320" y="418" text-anchor="middle"></text></svg>`);
  const cf = choice('حالة الجهاز', [[0, 'سليم'], [1, 'الطور لمس الهيكل']], s.fault, v => { s.fault = +v; });
  const cp = choice('سلك الأرضي', [[1, 'موصول'], [0, 'مقطوع']], s.pe, v => { s.pe = +v; });
  const cs = choice('النظام', [['tn', 'TN'], ['tt', 'TT']], s.sys, v => { s.sys = v; });
  const cr = choice('قاطع التسرب 30 mA', [[1, 'موجود'], [0, 'غير موجود']], s.rcd, v => { s.rcd = +v; });
  return {
    el, controls: [cf, cp, cs, cr],
    set(o) { Object.assign(s, o); cf.set(s.fault); cp.set(s.pe); cs.set(s.sys); cr.set(s.rcd); },
    frame(dt) {
      t += dt;
      const tn = s.sys === 'tn', I = !s.fault ? 0 : s.pe ? (tn ? 460 : 230 / 25) : 0.23, trip = s.fault && (I > 160 || s.rcd);
      const man = s.fault && !s.pe, pe = !s.pe ? 'M400 220H380' : tn ? 'M400 220H140V186H66' : 'M400 220H380V300H480V338', q = s => el.querySelector(s);
      q('.pew').setAttribute('d', pe); q('.brk').setAttribute('d', trip ? 'M190 86L236 66' : 'M190 86H242'); q('.spark').style.opacity = s.fault ? 1 : 0; q('.rodw').style.opacity = !tn && s.pe ? 1 : 0.2;
      q('.fl').setAttribute('d', !s.fault ? (trip ? '' : 'M66 86H400M400 166H66') : man ? 'M66 86H412V180H590V334M590 338H66V170' : tn ? 'M66 86H412V220H140V186H66' : 'M66 86H412V220H380V300H480V392M480 392H66V170');
      q('.fl').style.stroke = s.fault ? 'var(--bad)' : ''; q('.body').style.stroke = s.fault && !trip ? 'var(--bad)' : '';
      flow(el, t * (trip ? 0 : 55)); q('.fl').style.opacity = trip ? 0.35 : 1;
      text(el, { '.dv': trip ? 'فصل' : 'يعمل', '.pet': s.pe ? 'PE' : 'PE مقطوع', '.rt': tn ? '' : s.pe ? '20 Ω' : '', '.st': !s.fault ? 'التيار يذهب في الطور ويعود في التعادل، والهيكل بلا جهد' : man ? (trip ? 'مر 230 mA في الجسم لحظة، ثم فصل قاطع التسرب' : 'خطر: 230 mA تمر في جسم الإنسان ولا شيء يفصل') : tn ? 'تيار العطل نحو 460 A، فيفصل القاطع فورًا' : trip ? 'تيار العطل نحو 9 A، ففصل قاطع التسرب' : 'خطر: 9 A لا تكفي لفصل القاطع، والهيكل مكهرب' });
      q('.st').style.fill = s.fault && !trip ? 'var(--bad)' : '';
    },
  };
}
