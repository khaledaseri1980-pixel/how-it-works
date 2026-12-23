// ادفع 100 كيلوواط ساعة في ثلاثة مخازن، وانظر كم يعود منها. الناقص صار حرارة.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const K = { bat: ['بطارية ليثيوم', 85, 'ثوانٍ', 'ساعات', 'إلكترونات تنتقل، وأيونات تتحرك'], phs: ['ضخ مائي', 80, 'دقائق', 'أيام', 'نرفع الماء، ثم ننزله على توربين'], h2: ['هيدروجين', 35, 'دقائق', 'شهور', 'نشق الماء، ثم نجمعه في خلية وقود'] };
export default function () {
  const s = { m: 'bat', d: 'in' }; let t = 0, q = 0;
  const el = board('مخزن طاقة يُشحن ثم يُفرّغ', `
    <g data-part="src"><circle cx="70" cy="110" r="34" fill="#ffc53d" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="70" y="172" text-anchor="middle">فائض النهار</text></g>
    <g data-part="path"><path class="wire" d="M106 110H214M426 110H530"/><path class="wire dotflow a1" d="M106 110H214"/><path class="wire dotflow a2" d="M426 110H530"/></g>
    <g data-part="store"><rect x="214" y="22" width="212" height="190" rx="10" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><g class="ins"></g></g>
    <g data-part="home"><path d="M530 136V90L572 56L614 90V136z" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><rect class="win" x="560" y="92" width="24" height="24"/><text class="mid" x="572" y="172" text-anchor="middle">ليل البيت</text></g>
    <g data-part="loss"><text class="mid" x="66" y="266" text-anchor="middle">دخل</text><rect x="120" y="248" width="400" height="24" rx="4" fill="var(--blue)"/><text class="mid" x="572" y="266" text-anchor="middle">100</text><text class="mid" x="66" y="304" text-anchor="middle">عاد</text><rect class="o1" x="120" y="286" height="24" rx="4" fill="var(--ok,#1f9d61)"/><rect class="o2" y="286" height="24" rx="4" fill="var(--bad)" opacity=".55"/><text class="mid ov" x="572" y="304" text-anchor="middle"></text></g>
    <text class="big m1" x="320" y="352" text-anchor="middle"></text><text class="mid m2" x="320" y="386" text-anchor="middle"></text><text class="mid m3" x="320" y="418" text-anchor="middle"></text>`);
  const cm = choice('المخزن', Object.entries(K).map(([a, b]) => [a, b[0]]), s.m, v => { s.m = v; q = 0; }), cd = choice('الآن', [['in', 'اشحن'], ['hold', 'انتظر'], ['out', 'فرّغ']], s.d, v => { s.d = v; });
  return {
    el, controls: [cm, cd],
    set(o) { Object.assign(s, o); cm.set(s.m); cd.set(s.d); if (s.d !== 'in') q = Math.max(q, 0.9); },
    frame(dt) {
      t += dt; q = Math.max(0, Math.min(1, q + (s.d === 'in' ? 0.28 : s.d === 'out' ? -0.28 : 0) * dt)); const k = K[s.m], inn = s.d === 'in' && q < 1, out = s.d === 'out' && q > 0, B = [];
      if (s.m === 'bat') { B.push('<rect x="282" y="34" width="76" height="14" fill="var(--draw)"/><rect x="250" y="48" width="140" height="150" rx="8" fill="none" stroke="var(--draw)" stroke-width="4"/>'); for (let i = 0; i < 5; i++) B.push(`<rect x="260" y="${170 - i * 28}" width="120" height="21" rx="3" fill="${q > i / 5 + 0.04 ? 'var(--ok,#1f9d61)' : 'color-mix(in srgb,var(--draw) 10%,var(--sheet))'}"/>`); }
      else if (s.m === 'phs') { const h1 = q * 34, h2 = (1 - q) * 34, dy = (t * 60 % 20) * (inn ? -1 : 1); B.push(`<path d="M226 46V86H306V46M334 156V200H416V156" stroke="var(--draw)" stroke-width="4"/><rect x="228" y="${84 - h1}" width="76" height="${h1}" fill="var(--blue)" opacity=".7"/><rect x="336" y="${198 - h2}" width="78" height="${h2}" fill="var(--blue)" opacity=".7"/><path d="M290 88V180H334" stroke="var(--draw)" stroke-width="14"/><path d="M290 88V180H334" stroke="var(--sheet)" stroke-width="8"/>${inn || out ? `<path d="M290 88V180H334" stroke="var(--blue)" stroke-width="6" stroke-dasharray="10 10" stroke-dashoffset="${-dy}"/>` : ''}<circle cx="290" cy="150" r="18" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path transform="rotate(${(inn || out ? t * (inn ? -200 : 200) : 0) % 360} 290 150)" d="M276 150H304M290 136V164" stroke="var(--draw)" stroke-width="4"/>`); }
      else { B.push(`<rect x="226" y="126" width="62" height="70" rx="5" fill="color-mix(in srgb,var(--blue) 35%,var(--sheet))" stroke="var(--draw)" stroke-width="3"/><path d="M244 112V176M270 112V176" stroke="var(--draw)" stroke-width="6"/><rect x="298" y="62" width="50" height="134" rx="24" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><clipPath id="h2c"><rect x="301" y="65" width="44" height="128" rx="21"/></clipPath><rect clip-path="url(#h2c)" x="301" y="${193 - q * 128}" width="44" height="${q * 128}" fill="var(--or)" opacity=".7"/><text class="mid" x="323" y="50" text-anchor="middle">H2</text><rect x="360" y="126" width="54" height="70" rx="5" fill="var(--steel)" stroke="var(--draw)" stroke-width="3"/><path d="M380 134V188M394 134V188" stroke="var(--draw)" stroke-width="4"/>`); if (inn) for (let i = 0; i < 6; i++) B.push(`<circle cx="${i % 2 ? 270 : 244}" cy="${(180 - (t * 40 + i * 11) % 54).toFixed(1)}" r="4" fill="var(--sheet)" stroke="var(--draw)" stroke-width="1.5"/>`); }
      $('.ins', el).innerHTML = B.join(''); el.style.setProperty('--pc', (-t * 60 % 20).toFixed(1)); $('.a1', el).style.opacity = inn ? 1 : 0; $('.a2', el).style.opacity = out ? 1 : 0; put(el, '.win', { fill: out ? '#ffc53d' : 'var(--steel)' }); put(el, '.o1', { width: k[1] * 4 }); put(el, '.o2', { x: 120 + k[1] * 4, width: (100 - k[1]) * 4 });
      text(el, { '.ov': k[1], '.m1': `${k[0]}: يعود نحو ${k[1]} من كل 100`, '.m2': k[4], '.m3': `يستجيب خلال ${k[2]}، ويناسب تخزين ${k[3]}` });
    },
  };
}
