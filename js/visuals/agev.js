// أجيال الأجهزة: مفتاح الإلكترونيات، وضوء المصباح، ومفاتيح القدرة الكبيرة.
import { $, choice } from '../ui.js';
import { board, text } from './kit.js';

const G = {
  sw: ['المفتاح', [['صمام', 'مفرغ', '1904', 'زجاجة بفتيلة ساخنة. تسخن وتكبر وتحترق كالمصباح.', 78], ['ترانزستور', '', '1947', 'قطعة صلبة بلا فتيلة: أبرد وأصغر وأطول عمرًا.', 34], ['دائرة', 'متكاملة', '1959', 'مفاتيح كثيرة على رقاقة واحدة بلا أسلاك بينها.', 20], ['معالج', '', '1971', 'عقل حاسوب كامل على رقاقة واحدة.', 10]], 'حجم المفتاح الواحد يصغر'],
  li: ['الضوء', [['مصباح', 'فتيلة', '1879', 'نحو 15 لومن لكل واط. أغلب الطاقة حرارة.', 78], ['أنبوب', 'فلورسنت', '1938', 'غاز يضيء مسحوقًا. انتشر في المصانع والمكاتب.', 26], ['مصباح', 'موفّر CFL', '1976', 'الأنبوب نفسه ملفوفًا، نحو 67 لومن لكل واط.', 18], ['LED', '', 'اليوم', 'نحو 85 لومن لكل واط وأكثر، ويعيش أطول.', 13]], 'واط للضوء نفسه ينقص'],
  pw: ['مفتاح القدرة', [['قوس', 'زئبقي', '1902', 'وعاء فيه زئبق يمرر التيار باتجاه واحد.', 78], ['ثايرستور', '', '1956', 'يفتح بأمر، ولا يغلق حتى يمر التيار بالصفر.', 42], ['IGBT', '', 'الثمانينيات', 'يفتح ويغلق بأمر آلاف المرات في الثانية.', 22], ['كربيد', 'السيليكون', 'حديث', 'أسرع وأبرد، فيصغر الشاحن والعاكس.', 12]], 'الفقد وحجم الجهاز ينقصان'],
};
const X = [550, 396, 243, 90];
export default function () {
  const s = { m: 'sw', g: 0 };
  const el = board('كل جيل يحل عيب الذي قبله', `<path d="M40 176H600" stroke="var(--steel)" stroke-width="4"/>
    ${X.map((x, i) => `${['<g data-part="g0">', '<g data-part="g1">', '<g data-part="g2">', '<g data-part="g3">'][i]}<rect class="r${i}" x="${x - 66}" y="26" width="132" height="126" rx="12" stroke="var(--draw)"/><text class="mid a${i}" x="${x}" y="80" text-anchor="middle"></text><text class="mid b${i}" x="${x}" y="112" text-anchor="middle"></text><circle class="c${i}" cx="${x}" cy="176" r="9"/><text class="mid y${i}" x="${x}" y="212" text-anchor="middle"></text></g>`).join('')}
    <g data-part="bar"><rect x="60" y="232" width="520" height="24" rx="12" fill="var(--grid)"/><rect class="bb" x="60" y="232" height="24" rx="12" fill="#f57c14"/></g>
    <text class="big m1" x="320" y="302" text-anchor="middle"></text><text class="mid m2" x="320" y="342" text-anchor="middle"></text><text class="mid m3" x="320" y="380" text-anchor="middle"></text>`);
  const cm = choice('اعرض', Object.entries(G).map(([k, v]) => [k, v[0]]), s.m, v => { s.m = v; }), cg = choice('الجيل', [0, 1, 2, 3].map(i => [String(i), ['الأول', 'الثاني', 'الثالث', 'الرابع'][i]]), '0', v => { s.g = +v; });
  let w = 78;
  return {
    el, controls: [cm, cg], set(o) { Object.assign(s, o); s.g = +s.g; cm.set(s.m); cg.set(String(s.g)); },
    frame(dt) {
      const [, L, bar] = G[s.m], x = L[s.g], o = { '.m1': [x[0], x[1]].filter(Boolean).join(' '), '.m2': x[3], '.m3': bar }; w += (x[4] - w) * Math.min(1, dt * 4); $('.bb', el).setAttribute('width', (520 * w / 100).toFixed(1));
      L.forEach((g, i) => { const on = i === s.g, r = $('.r' + i, el); r.style.fill = on ? '#ffd24a' : 'var(--sheet, transparent)'; r.style.strokeWidth = on ? 6 : 3; $('.c' + i, el).style.fill = i <= s.g ? '#f57c14' : 'var(--steel)'; for (const k of 'ab') $('.' + k + i, el).style.fill = on ? '#0e1a2e' : ''; o['.a' + i] = g[0]; o['.b' + i] = g[1]; o['.y' + i] = g[2]; });
      text(el, o);
    },
  };
}
