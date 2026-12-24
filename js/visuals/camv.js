// الكاميرات والدخول: كم بكسل على كل متر؟ وماذا يفعل القفل حين تنقطع الكهرباء؟
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const D = { 5: ['تعرف من هو', 256], 10: ['تميز شخصًا تعرفه', 128], 20: ['تصف ملابسه', 64], 40: ['ترى أن هناك شخصًا', 32] };
export default function () {
  const s = { m: 'c', d: '5', p: '1' };
  const door = (x, k) => `<rect x="${x - 62}" y="60" width="124" height="182" fill="#0e1a2e" stroke="var(--draw)" stroke-width="5"/><path class="${k}" stroke="var(--draw)" stroke-width="4" fill="#c89b66"/>`;
  const el = board('تفاصيل الصورة وحالة القفل', `<g class="cam"><g data-part="cam"><path d="M560 60h50v34h-50z" fill="#dfe6ee" stroke="var(--draw)" stroke-width="4"/><circle cx="558" cy="77" r="13" fill="#0e1a2e"/></g><path d="M548 80L70 40V236z" fill="#ffd24a" fill-opacity=".22"/><path d="M40 238H610" stroke="var(--draw)" stroke-width="4"/>
    <g class="man" data-part="man"><circle cx="0" cy="-92" r="18" fill="#e0a878" stroke="var(--draw)" stroke-width="3"/><path d="M-20-70h40v40h-8V0h-24v-30h-8z" fill="#2f7de0" stroke="var(--draw)" stroke-width="3"/></g>
    <g data-part="px"><svg x="40" y="52" width="130" height="130" viewBox="0 0 130 130"><rect width="130" height="130" fill="#e9dfcc"/><g class="gx"></g><rect x="2" y="2" width="126" height="126" fill="none" stroke="var(--draw)" stroke-width="4"/></svg></g></g>
    <g class="lk"><g data-part="safe">${door(470, 'd1')}<text class="mid" x="470" y="288" text-anchor="middle">يفتح عند الانقطاع</text></g><g data-part="secure">${door(170, 'd2')}<text class="mid" x="170" y="288" text-anchor="middle">يقفل عند الانقطاع</text></g></g>
    <text class="big m1" x="320" y="342" text-anchor="middle"></text><text class="mid m2" x="320" y="386" text-anchor="middle"></text>`);
  const cm = choice('اعرض', [['c', 'الكاميرا'], ['l', 'قفل الباب']], s.m, v => { s.m = v; }), cd = choice('بعد الشخص', [['5', '5m'], ['10', '10m'], ['20', '20m'], ['40', '40m']], s.d, v => { s.d = v; }), cp = choice('كهرباء القفل', [['1', 'موصولة'], ['0', 'مقطوعة']], s.p, v => { s.p = v; });
  // وجه مبسط يُقرأ بعدد مربعات يقل مع البعد
  const face = (x, y) => { const r = Math.hypot(x - 0.5, (y - 0.52) * 0.85); return y < 0.3 && r < 0.42 ? '#3a2a20' : Math.hypot(Math.abs(x - 0.5) - 0.15, y - 0.46) < 0.05 ? '#111' : Math.abs(y - 0.72) < 0.03 && Math.abs(x - 0.5) < 0.14 ? '#a33' : r < 0.38 ? '#e0a878' : '#8fb4d8'; };
  let last = '';
  return {
    el, controls: [cm, cd, cp], set(o) { Object.assign(s, o); s.d = String(s.d); s.p = String(s.p); cm.set(s.m); cd.set(s.d); cp.set(s.p); },
    frame() {
      const c = s.m === 'c', [say, ppm] = D[s.d], on = s.p === '1'; $('.cam', el).style.display = c ? '' : 'none'; $('.lk', el).style.display = c ? 'none' : '';
      $('.man', el).setAttribute('transform', `translate(${{ 5: 480, 10: 400, 20: 310, 40: 230 }[s.d]} 236) scale(${{ 5: 1.15, 10: 1, 20: 0.85, 40: 0.7 }[s.d]})`);
      if (last !== s.d) { last = s.d; const n = { 5: 26, 10: 13, 20: 7, 40: 3 }[s.d], w = 130 / n; $('.gx', el).innerHTML = Array.from({ length: n * n }, (_, i) => { const x = i % n, y = Math.floor(i / n); return `<rect x="${(x * w).toFixed(2)}" y="${(y * w).toFixed(2)}" width="${(w + 0.4).toFixed(2)}" height="${(w + 0.4).toFixed(2)}" fill="${face((x + 0.5) / n, (y + 0.5) / n)}"/>`; }).join(''); }
      const shut = x => `M${x - 60} 62h120v178h-120z`, open = x => `M${x + 60} 62l-46 22v178l46-22z`; $('.d1', el).setAttribute('d', on ? shut(470) : open(470)); $('.d2', el).setAttribute('d', shut(170));
      text(el, c ? { '.m1': say, '.m2': `${ppm} بكسل على كل متر` } : { '.m1': on ? 'البابان مقفلان، والبطاقة تفتح' : 'باب انفتح وباب بقي مقفلًا', '.m2': on ? 'اقطع الكهرباء لترى الفرق' : 'طريق الهروب من الأول، وغرفة الخوادم من الثاني' });
    },
  };
}
