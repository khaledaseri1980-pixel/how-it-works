// أعمدة الإنارة وإشارة المرور: حساس ضوء يشغل، ومراقب يمنع أخضرين معًا.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const M = { day: ['نهار: كل الأعمدة مطفأة', 'الحساس يرى ضوء الشمس فيفتح الدائرة'], eve: ['غروب: إضاءة كاملة', 'خف الضوء فأغلق الحساس الدائرة'], late: ['بعد منتصف الليل: نصف الإضاءة', 'الشارع خالٍ، فتخفض الوحدة قدرة LED'], ns: ['طريق أخضر والآخر أحمر', 'بينهما أصفر ثم لحظة حمراء للجميع'], bad: ['عطل: وميض أحمر للجميع', 'رأى المراقب أخضرين معًا فأوقف البرنامج'] };
export default function () {
  const s = { m: 'eve' }; let t = 0;
  const P = [560, 420, 280], sig = (x, c) => `<g class="${c}"><path d="M${x} 262V214" stroke="var(--draw)" stroke-width="8"/><rect x="${x - 26}" y="84" width="52" height="132" rx="12" fill="#23272e" stroke="var(--draw)" stroke-width="3"/><circle class="r" cx="${x}" cy="110" r="15"/><circle class="y" cx="${x}" cy="150" r="15"/><circle class="g" cx="${x}" cy="190" r="15"/></g>`;
  const el = board('إنارة الشارع وإشارة المرور', `<g class="st"><rect class="sky" x="20" y="16" width="600" height="250" rx="12"/><path d="M20 262H620" stroke="var(--draw)" stroke-width="6"/>
    <g data-part="lamp">${P.map(x => `<path class="cn" d="M${x - 44} 84L${x - 110} 260H${x + 24}z" fill="#ffe28a"/><path d="M${x} 262V70h-46" fill="none" stroke="#8d949c" stroke-width="8"/><rect class="hd" x="${x - 72}" y="64" width="46" height="14" rx="5" stroke="var(--draw)" stroke-width="3"/>`).join('')}</g>
    <g data-part="eye"><rect x="110" y="128" width="64" height="134" rx="6" fill="#dfe6ee" stroke="var(--draw)" stroke-width="4"/><circle class="ey" cx="142" cy="112" r="15" stroke="var(--draw)" stroke-width="4"/></g><g data-part="node"><rect x="124" y="160" width="36" height="26" rx="4" fill="#2f7de0"/><path d="M130 206h24M130 220h24" stroke="var(--steel)" stroke-width="4"/></g></g>
    <g class="tr"><path d="M20 262H620" stroke="var(--draw)" stroke-width="6"/><g data-part="sig">${sig(480, 's1')}${sig(330, 's2')}</g><g data-part="mon"><rect x="80" y="120" width="140" height="142" rx="8" fill="#dfe6ee" stroke="var(--draw)" stroke-width="4"/><circle class="mo" cx="150" cy="166" r="20" stroke="var(--draw)" stroke-width="4"/><path d="M104 214h92M104 234h92" stroke="var(--steel)" stroke-width="6"/></g><text class="mid" x="150" y="106" text-anchor="middle">المراقب</text><text class="mid" x="480" y="66" text-anchor="middle">طريق 1</text><text class="mid" x="330" y="66" text-anchor="middle">طريق 2</text></g>
    <text class="big m1" x="320" y="326" text-anchor="middle"></text><text class="mid m2" x="320" y="372" text-anchor="middle"></text>`);
  const c = choice('شاهد', [['day', 'نهار'], ['eve', 'غروب'], ['late', 'آخر الليل'], ['ns', 'إشارة تعمل'], ['bad', 'عطل إشارة']], s.m, v => { s.m = v; t = 0; });
  return {
    el, controls: [c], set(o) { Object.assign(s, o); c.set(s.m); t = 0; },
    frame(dt) {
      t += dt; const tr = s.m === 'ns' || s.m === 'bad'; $('.st', el).style.display = tr ? 'none' : ''; $('.tr', el).style.display = tr ? '' : 'none';
      const k = { day: 0, eve: 1, late: 0.45 }[s.m] ?? 0; $('.sky', el).style.fill = { day: '#cfe8ff', eve: '#34406b', late: '#0b1328' }[s.m] || ''; el.querySelectorAll('.cn').forEach(q => { q.style.opacity = k * 0.6; }); el.querySelectorAll('.hd').forEach(q => { q.style.fill = k ? '#ffe28a' : '#8d949c'; }); $('.ey', el).style.fill = s.m === 'day' ? '#ffd24a' : '#23272e';
      if (tr) { const p = t % 12, bad = s.m === 'bad', a = p < 4 ? 'g' : p < 5.2 ? 'y' : 'r', b = p < 6 ? 'r' : p < 10 ? 'g' : p < 11.2 ? 'y' : 'r', bl = Math.sin(t * 5) > 0; for (const [q, v] of [['.s1', a], ['.s2', b]]) for (const [n, col] of [['r', '#ff4a3d'], ['y', '#ffd24a'], ['g', '#35d07a']]) $(`${q} .${n}`, el).style.fill = (bad ? n === 'r' && bl : v === n) ? col : '#454c57'; $('.mo', el).style.fill = bad ? '#ff4a3d' : '#35d07a'; }
      text(el, { '.m1': M[s.m][0], '.m2': M[s.m][1] });
    },
  };
}
