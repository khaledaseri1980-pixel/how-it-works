// كهرباء القمر الصناعي: الشمس والظل، والارتفاع، والدوران بلا هواء.
import { $, choice, slider } from '../ui.js';
import { board, text } from './kit.js';

export default function () {
  const s = { m: 'orb', p: 50, h: 400, w: 0 }; let t = 0, b = 70, a = 0, wa = 0;
  const sat = '<rect x="-46" y="-8" width="30" height="16" fill="#2f5fd0" stroke="var(--draw)" stroke-width="2.5"/><rect x="16" y="-8" width="30" height="16" fill="#2f5fd0" stroke="var(--draw)" stroke-width="2.5"/><path d="M-16 0H16" stroke="var(--draw)" stroke-width="4"/><rect x="-12" y="-13" width="24" height="26" rx="4" fill="#ffd24a" stroke="var(--draw)" stroke-width="3"/>';
  const earth = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3f8fe0" stroke="var(--draw)" stroke-width="4"/><path d="M${x - r * 0.6} ${y - r * 0.2}Q${x - r * 0.2} ${y - r * 0.8} ${x + r * 0.2} ${y - r * 0.4}T${x + r * 0.1} ${y + r * 0.3}T${x - r * 0.6} ${y - r * 0.2}Z" fill="#49b96b"/>`;
  const el = board('محطة كهرباء في السماء', `
    <g class="v-orb"><g data-part="sun"><circle cx="14" cy="130" r="44" fill="#ffd24a" stroke="#ff9a1f" stroke-width="5"/></g><path data-part="shade" d="M250 82H450V178H250Z" fill="#0e1a2e" fill-opacity=".35"/>${earth(250, 130, 48)}<ellipse cx="250" cy="130" rx="150" ry="100" fill="none" stroke="var(--soft,#8fa0b8)" stroke-width="2.5" stroke-dasharray="6 6"/><g class="st" data-part="panel">${sat}</g><g data-part="bat"><rect x="520" y="50" width="70" height="160" rx="8" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/><rect x="540" y="38" width="30" height="12" fill="var(--draw)"/><rect class="bl" x="526" width="58"/></g><text class="big bt" x="555" y="242" text-anchor="middle"></text></g>
    <g class="v-alt">${earth(320, 132, 26)}<circle class="oc" cx="320" cy="132" fill="none" stroke="var(--or)" stroke-width="3" stroke-dasharray="7 6"/><g class="sa" data-part="orbit">${sat}</g><path class="st0" d="M320 132V108" stroke="#e03a2f" stroke-width="5" stroke-linecap="round"/><text class="big hv" x="96" y="70" text-anchor="middle"></text><text class="big tv" x="540" y="70" text-anchor="middle"></text></g>
    <g class="v-rot"><g data-part="wheel" transform="translate(154 62) scale(.52)"><g class="bd"><rect x="60" y="106" width="150" height="50" fill="#2f5fd0" stroke="var(--draw)" stroke-width="4"/><rect x="430" y="106" width="150" height="50" fill="#2f5fd0" stroke="var(--draw)" stroke-width="4"/><path d="M210 131H430" stroke="var(--draw)" stroke-width="8"/><rect x="236" y="52" width="168" height="158" rx="12" fill="var(--sheet)" stroke="var(--draw)" stroke-width="5"/></g><g class="wh"><circle cx="320" cy="131" r="56" fill="#ffb020" stroke="var(--draw)" stroke-width="5"/><path d="M320 80V182M269 131H371" stroke="var(--draw)" stroke-width="6"/></g></g></g>
    <text class="big m1" x="320" y="306" text-anchor="middle"></text><text class="mid m2" x="320" y="346" text-anchor="middle"></text><text class="mid m3" x="320" y="382" text-anchor="middle"></text>`);
  const go = m => { s.m = m; cm.set(m); };
  const cm = choice('اعرض', [['orb', 'شمس وظل'], ['alt', 'الارتفاع'], ['rot', 'كيف يلتفت؟']], s.m, v => { s.m = v; }), cp = slider('استهلاك القمر', '%', 20, 100, 5, s.p, v => { s.p = +v; go('orb'); }), ch = slider('الارتفاع', 'km', 400, 36000, 100, s.h, v => { s.h = +v; go('alt'); }), cw = slider('سرعة العجلة', '%', -100, 100, 10, s.w, v => { s.w = +v; go('rot'); });
  return {
    el, controls: [cm, cp, ch, cw],
    set(o) { Object.assign(s, o); cm.set(s.m); cp.set(s.p); ch.set(s.h); cw.set(s.w); },
    frame(dt) {
      t += dt; for (const k of ['orb', 'alt', 'rot']) $('.v-' + k, el).style.display = s.m === k ? '' : 'none'; const T = $('.m1', el); T.style.fill = '';
      if (s.m === 'orb') {
        const q = t * 0.55, x = 250 + 150 * Math.cos(q), y = 130 + 100 * Math.sin(q), dark = x > 250 && Math.abs(y - 130) < 48; b = Math.max(0, Math.min(100, b + dt * ((dark ? 0 : 9) - s.p * 0.1))); $('.st', el).setAttribute('transform', `translate(${x} ${y})`); $('.bl', el).setAttribute('y', 204 - 1.48 * b); $('.bl', el).setAttribute('height', 1.48 * b); $('.bl', el).style.fill = b < 25 ? '#e03a2f' : '#35c46a'; if (b < 2) T.style.fill = 'var(--bad)';
        text(el, { '.bt': `${Math.round(b)}%`, '.m1': b < 2 ? 'فرغت البطارية: صمت القمر' : dark ? 'في ظل الأرض: يعيش على البطارية' : 'في الشمس: يعمل ويشحن', '.m2': 'القريب من الأرض يدخل الظل كل ساعة ونصف تقريبًا', '.m3': 'فتصنع ألواحه نحو ضعف ما يستهلك' });
      } else if (s.m === 'alt') {
        const r = 6371 + s.h, P = 2 * Math.PI * Math.sqrt(r ** 3 / 398600) / 3600, R = 40 + 78 * s.h / 36000, geo = Math.abs(P - 23.93) < 0.35, c = t * 0.25, q = c * 23.93 / P - 1.57; $('.oc', el).setAttribute('r', R); $('.sa', el).setAttribute('transform', `translate(${320 + R * Math.cos(q)} ${132 + R * Math.sin(q)}) scale(.6)`); $('.st0', el).setAttribute('transform', `rotate(${c * 57.3} 320 132)`);
        text(el, { '.hv': `${s.h} km`, '.tv': P < 3 ? `${Math.round(P * 60)} دقيقة` : `${P.toFixed(1)} ساعة`, '.m1': geo ? 'ثابت فوق المكان نفسه دائمًا' : s.h < 2000 ? 'سريع وقريب: يمر فوقك دقائق ويغيب' : 'كلما ارتفع أبطأ', '.m2': 'الخط الأحمر أنت على الأرض، فقارن دورانك بدورانه', '.m3': 'عند 35786 كم يساوي يومه يومك، وهناك أقمار البث' });
      } else {
        wa += dt * s.w * 5; a -= dt * s.w * 0.25; $('.wh', el).setAttribute('transform', `rotate(${wa % 360} 320 131)`); $('.bd', el).setAttribute('transform', `rotate(${a % 360} 320 131)`);
        text(el, { '.m1': s.w ? 'العجلة تدور يمينًا فيدور القمر يسارًا'.replace(/يمينًا(.*)يسارًا/, s.w > 0 ? 'يمينًا$1يسارًا' : 'يسارًا$1يمينًا') : 'العجلة واقفة، والقمر ثابت', '.m2': 'لا هواء يدفعه ولا أرض يتكئ عليها', '.m3': 'محرك كهربائي داخله يدير عجلة، بلا قطرة وقود' });
      }
    },
  };
}
