// أمن أنظمة التحكم: شبكة واحدة مفتوحة أو مناطق بينها أبواب، والدخول عن بعد.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { z: '0', r: 'pw' }; let t = 0;
  const pc = (x, y, k, n) => `<g data-part="${k}"><rect class="d-${k}" x="${x - 48}" y="${y - 34}" width="96" height="62" rx="8" fill="#9cc9ff" stroke="var(--draw)" stroke-width="4"/><path d="M${x - 22} ${y + 38}h44" stroke="var(--draw)" stroke-width="6"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="fill:#0e1a2e;font-size:19px;font-weight:800">${n}</text></g>`;
  const el = board('هل يصل المتسلل إلى المضخة؟', `
    <rect class="zn" x="12" y="24" width="206" height="226" rx="14" fill="none" stroke="var(--steel)" stroke-width="3" stroke-dasharray="9 7"/><rect class="zn" x="422" y="24" width="206" height="226" rx="14" fill="none" stroke="var(--ok)" stroke-width="3" stroke-dasharray="9 7"/>
    <path d="M66 74V194H574V74" fill="none" stroke="var(--draw)" stroke-width="5"/><path d="M164 130V194M476 130V194" stroke="var(--draw)" stroke-width="5"/>
    ${pc(66, 74, 'net', 'إنترنت')}${pc(164, 110, 'office', 'مكتب')}${pc(476, 110, 'hmi', 'شاشة')}${pc(574, 74, 'plc', 'PLC')}
    <g data-part="wall"><g class="wl"><rect x="258" y="150" width="124" height="88" rx="8" fill="#e0683a" stroke="var(--draw)" stroke-width="4"/><path d="M258 180h124M258 209h124M300 150v30M342 150v30M280 180v29M320 180v29M360 180v29M300 209v29M342 209v29" stroke="#fff" stroke-width="3"/></g><text class="mid wt" x="320" y="134" text-anchor="middle"></text></g>
    <g data-part="pump"><circle class="d-pump" cx="574" cy="222" r="24" stroke="var(--draw)" stroke-width="4"/><path class="fan" d="M574 204V240M556 222H592" stroke="#0e1a2e" stroke-width="5"/></g>
    <circle class="bug" r="11" fill="#e03a2f" stroke="#fff" stroke-width="3"/>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const cz = choice('الشبكة', [['0', 'شبكة واحدة'], ['1', 'مناطق وجدار']], s.z, v => { s.z = v; t = 0; }), cr = choice('الدخول عن بعد', [['pw', 'كلمة سر فقط'], ['mfa', 'عاملان وموافقة']], s.r, v => { s.r = v; t = 0; });
  const way = [[66, 74], [66, 194], [320, 194], [574, 194], [574, 110]];
  const at = p => { const q = Math.min(p, way.length - 1.001), i = Math.floor(q), f = q - i; return way[i].map((v, k) => v + (way[i + 1][k] - v) * f); };
  return {
    el, controls: [cz, cr],
    set(o) { Object.assign(s, o); cz.set(s.z); cr.set(s.r); t = 0; },
    frame(dt) {
      t += dt; const z = s.z === '1', m = s.r === 'mfa', stop = m ? 0.45 : z ? 1.72 : 4, p = Math.min(t * 1.1, stop), [x, y] = at(p), hit = p >= 3.95, b = $('.bug', el);
      b.setAttribute('cx', x); b.setAttribute('cy', y + (p >= stop ? Math.sin(t * 9) * 2 : 0)); el.querySelectorAll('.zn').forEach(n => { n.style.display = z ? '' : 'none'; }); $('.wl', el).style.display = z ? '' : 'none';
      const c = (k, bad, ok = '#9cc9ff') => { $('.d-' + k, el).style.fill = bad ? '#ff8a80' : ok; };
      c('net', true); c('office', !m && p > 1.3); c('hmi', p > 2.7); c('plc', hit); c('pump', hit, '#7fd99a'); $('.fan', el).setAttribute('transform', `rotate(${hit ? 20 : t * 260 % 360} 574 222)`);
      $('.m1', el).style.fill = hit ? 'var(--bad)' : '';
      text(el, { '.wt': z ? 'جدار ومنطقة عازلة' : 'لا شيء بينهما', '.m1': hit ? 'وصل إلى المضخة وأوقفها' : m ? 'الباب الأول لم يفتح' : z ? 'المكتب أصيب، والمصنع يعمل' : 'ينتقل من جهاز إلى جهاز…', '.m2': m ? 'كلمة السر المسروقة وحدها لا تكفي' : z ? 'لا يمر إلا ما نعرفه ونحتاجه' : 'كل الأجهزة على سلك واحد، فمن دخل واحدًا رأى الباقي', '.m3': 'رسم مبسط: الأمان طبقات، ولا يكفي باب واحد' });
    },
  };
}
