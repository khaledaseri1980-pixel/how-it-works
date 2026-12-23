// المصعد: توازن العربة والثقل، والمكبح عند انقطاع الكهرباء، ومنظم السرعة.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'run', p: 20, d: 'up' }; let t = 0, y = 150, v = 0;
  const el = board('كيف يتوازن المصعد', `
    <path d="M150 20H410V256H150z" fill="none" stroke="var(--steel)" stroke-width="5"/><path data-part="rail" d="M172 60V250M268 60V250" stroke="var(--draw)" stroke-width="4"/>
    <g data-part="rope"><path class="r1" stroke="var(--draw)" stroke-width="4"/><path class="r2" stroke="var(--draw)" stroke-width="4"/></g><path class="gv" d="M160 40V250" stroke="var(--blue)" stroke-width="3" stroke-dasharray="6 5"/>
    <g data-part="motor"><circle cx="290" cy="40" r="34" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><path class="sp" d="M290 12V68M262 40H318" stroke="var(--draw)" stroke-width="4"/></g>
    <g data-part="brake"><path class="bk" d="M250 22Q238 40 250 58" fill="none" stroke-width="11" stroke-linecap="round"/><path class="bk b2" d="M330 22Q342 40 330 58" fill="none" stroke-width="11" stroke-linecap="round"/></g>
    <g data-part="gov"><circle class="gc" cx="160" cy="36" r="15" stroke="var(--draw)" stroke-width="4"/></g>
    <g class="car"><rect data-part="car" x="182" y="0" width="76" height="66" rx="5" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><g class="pp">${[0, 1, 2, 3, 4, 5].map(i => `<g transform="translate(${194 + i * 11} 0)"><circle cx="0" cy="30" r="5" fill="#c98a5a"/><rect x="-5" y="36" width="10" height="26" rx="4" fill="var(--blue)"/></g>`).join('')}</g><g data-part="safe" class="sf"><rect x="165" y="50" width="16" height="16" rx="3"/><rect x="259" y="50" width="16" height="16" rx="3"/></g></g>
    <g class="cw" data-part="cw"><rect x="310" y="0" width="52" height="70" rx="4" fill="#5b6470" stroke="var(--draw)" stroke-width="4"/><path d="M314 18H358M314 35H358M314 52H358" stroke="var(--draw)" stroke-width="2"/></g>
    <g class="pw"><path d="M480 150H600" stroke="var(--draw)" stroke-width="4"/><rect class="pb" x="510" width="60" rx="4"/><text class="mid pt1" x="540" y="42" text-anchor="middle">يسحب</text><text class="mid" x="540" y="250" text-anchor="middle">يعيد</text></g>
    <text class="big m1" x="320" y="308" text-anchor="middle"></text><text class="mid m2" x="320" y="348" text-anchor="middle"></text><text class="mid m3" x="320" y="384" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('الحالة', [['run', 'يعمل'], ['cut', 'انقطعت الكهرباء'], ['over', 'سرعة زائدة']], s.m, x => { s.m = x; v = x === 'over' ? 30 : v; }), cp = slider('حمولة العربة', '%', 0, 100, 5, s.p, x => { s.p = +x; go('run'); }), cd = choice('الاتجاه', [['up', 'صعود'], ['dn', 'نزول']], s.d, x => { s.d = x; go('run'); });
  return {
    el, controls: [cm, cp, cd],
    set(o) { Object.assign(s, o); if (s.m === 'over') { v = 30; y = 80; } cm.set(s.m); cp.set(s.p); cd.set(s.d); },
    frame(dt) {
      t += dt; const sg = s.d === 'up' ? -1 : 1, W = (s.p - 45) * -sg; let grip = false;
      if (s.m === 'run') { v += (sg * 26 - v) * Math.min(1, dt * 3); if (y < 82 && sg < 0) y = 176; if (y > 178 && sg > 0) y = 84; } else if (s.m === 'cut') v *= Math.max(0, 1 - dt * 7); else if (y < 128) v = Math.min(95, v + dt * 40); else { v *= Math.max(0, 1 - dt * 12); grip = true; }
      y = Math.max(78, Math.min(182, y + v * dt)); const c = 260 - y; $('.car', el).setAttribute('transform', `translate(0 ${y.toFixed(1)})`); $('.cw', el).setAttribute('transform', `translate(0 ${c.toFixed(1)})`);
      $('.r1', el).setAttribute('d', `M256 40H258M256 40L220 60V${y.toFixed(1)}`); $('.r1', el).setAttribute('fill', 'none'); $('.r2', el).setAttribute('d', `M324 40L336 60V${c.toFixed(1)}`); $('.r2', el).setAttribute('fill', 'none');
      $('.sp', el).setAttribute('transform', `rotate(${(-y * 1.7).toFixed(1)} 290 40)`); el.querySelectorAll('.bk').forEach(n => { n.style.stroke = s.m === 'run' ? '#35c46a' : '#e03a2f'; }); el.querySelectorAll('.pp>g').forEach((n, i) => { n.style.display = i < Math.round(s.p / 100 * 6) ? '' : 'none'; }); $('.sf', el).style.fill = grip ? '#e03a2f' : 'var(--steel)'; $('.gc', el).style.fill = s.m === 'over' ? '#ffb020' : 'var(--sheet)';
      $('.pw', el).style.display = s.m === 'run' ? '' : 'none'; const h = Math.abs(W) * 1.5; $('.pb', el).setAttribute('y', W >= 0 ? 150 - h : 150); $('.pb', el).setAttribute('height', h); $('.pb', el).style.fill = W >= 0 ? 'var(--or)' : '#35c46a';
      text(el, s.m === 'run' ? { '.m1': W > 5 ? 'المحرك يرفع الفرق فقط' : W < -5 ? 'المحرك صار مولدًا' : 'متوازن: لا يكاد يحتاج طاقة', '.m2': `العربة ${s.p > 45 ? 'أثقل من' : s.p < 45 ? 'أخف من' : 'بوزن'} الثقل المقابل`, '.m3': 'الثقل يوازن العربة ونحو 45% من حمولتها' } : s.m === 'cut' ? { '.m1': 'توقف في مكانه', '.m2': 'الكهرباء تفتح المكبح، والنوابض تغلقه', '.m3': 'لذلك انقطاعها يوقفه ولا يسقطه' } : { '.m1': grip ? 'أمسكت الفكوك بالقضبان' : 'السرعة تزيد…', '.m2': 'منظم السرعة يشد حبله، فتعض الفكوك القضيب', '.m3': 'آلية ميكانيكية لا تحتاج كهرباء. الرسم مبطأ' });
    },
  };
}
