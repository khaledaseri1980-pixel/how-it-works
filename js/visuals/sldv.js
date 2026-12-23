// المخطط الأحادي: ثلاثة أسلاك تصير خطًا، وشجرة قواطع، ثم حلقة الجهد المتوسط.
import { $, choice } from '../ui.js';
import { board, put, text } from './kit.js';

const brk = (c, x, y, n) => `<g class="${c}"><path class="bl" d="M${x} ${y}V${y + 30}" stroke="var(--draw)" stroke-width="5"/><rect class="bb" x="${x - 11}" y="${y + 3}" width="22" height="24" fill="var(--sheet)" stroke="var(--draw)" stroke-width="3"/><text x="${x + 18}" y="${y + 21}">${n}</text></g>`;
export default function () {
  const s = { m: 'sld', w: '1', b: 'none', r: 'ok' }; let t = 0;
  const el = board('مخطط أحادي للوحات التوزيع وحلقة الجهد المتوسط', `
    <g class="v-s"><g data-part="tr"><path class="w0 w" d="M320 6V26"/><circle cx="320" cy="38" r="14" stroke="var(--draw)" stroke-width="4"/><circle cx="320" cy="58" r="14" stroke="var(--draw)" stroke-width="4"/><text x="344" y="34">13.8 kV</text><text x="344" y="68">400 V</text></g>
      <path class="w0 w" d="M320 72V82"/><g data-part="acb">${brk('acb', 320, 82, 'ACB')}</g><g data-part="mdb"><path class="w1 bus" d="M90 122H560"/><text class="mid" x="66" y="112" text-anchor="middle">MDB</text></g><path class="w1 w" d="M320 112V122M140 122V136M320 122V136M500 122V136"/>
      <g data-part="mccb">${brk('q1', 140, 136, 'MCCB')}${brk('q2', 320, 136, 'MCCB')}${brk('q3', 500, 136, 'MCCB')}</g>
      <path class="w2 w" d="M140 166V184"/><path class="w3 w" d="M320 166V184"/><path class="w4 w" d="M500 166V262"/><g data-part="smdb"><path class="w2 bus" d="M84 184H196"/><path class="w2 w" d="M104 184V198M176 184V198"/>${brk('c1', 104, 198, '')}${brk('c2', 176, 198, 'MCB')}<path class="w5 w" d="M104 228V244"/><path class="w2 w" d="M176 228V244"/><circle class="l1" cx="104" cy="256" r="13" stroke="var(--draw)" stroke-width="3"/><circle class="l2" cx="176" cy="256" r="13" stroke="var(--draw)" stroke-width="3"/></g>
      <g data-part="mcc"><path class="w3 bus" d="M262 184H378"/><path class="w3 w" d="M284 184V242M356 184V242"/><circle class="k1" cx="284" cy="256" r="16" stroke="var(--draw)" stroke-width="3"/><circle class="k1" cx="356" cy="256" r="16" stroke="var(--draw)" stroke-width="3"/><text x="284" y="262" text-anchor="middle">M</text><text x="356" y="262" text-anchor="middle">M</text><text x="320" y="212" text-anchor="middle">MCC</text></g><circle class="k2" cx="500" cy="270" r="16" stroke="var(--draw)" stroke-width="3"/><text x="526" y="276">مصعد</text></g>
    <g class="v-w"><g data-part="wires"><path d="M60 70H580" stroke="var(--bad)" stroke-width="6"/><path d="M60 104H580" stroke="#f2b632" stroke-width="6"/><path d="M60 138H580" stroke="var(--blue)" stroke-width="6"/><path d="M60 172H580" stroke="var(--draw)" stroke-width="4"/><path d="M60 206H580" stroke="#3a9b4b" stroke-width="4"/></g><g class="one"><path d="M60 138H580M300 154L322 122M314 154L336 122M328 154L350 122" stroke="var(--draw)" stroke-width="6"/></g></g>
    <g class="v-r"><g data-part="ring"><path class="ra" d="M110 60H40V230H110" stroke-width="7"/><path class="rb" d="M170 230H290" stroke-width="7"/><path class="rc" d="M350 230H470" stroke-width="7"/><path class="rd" d="M530 230H600V60H530" stroke-width="7"/><rect x="110" y="34" width="420" height="52" rx="8" fill="var(--steel)" stroke="var(--draw)" stroke-width="4"/><text class="mid" x="320" y="67" text-anchor="middle">محطة التحويل 13.8 kV</text></g>${[140, 320, 500].map((x, i) => `<g data-part="rmu"><rect class="h${i}" x="${x - 30}" y="200" width="60" height="60" rx="8" stroke="var(--draw)" stroke-width="4"/><path d="M${x - 14} 228L${x} 214L${x + 14} 228M${x - 10} 226V244H${x + 10}V226" stroke="var(--draw)" stroke-width="3"/></g>`).join('')}<g class="nop"><circle cx="410" cy="230" r="13" fill="var(--sheet)" stroke="var(--draw)" stroke-width="4"/><path class="np" stroke="var(--draw)" stroke-width="5"/></g><path class="x" d="M218 218l24 24m0 -24l-24 24" stroke="var(--bad)" stroke-width="7"/></g>
    <text class="big m1" x="320" y="328" text-anchor="middle"></text><text class="mid m2" x="320" y="366" text-anchor="middle"></text><text class="mid m3" x="320" y="400" text-anchor="middle"></text>`);
  const cm = choice('المشهد', [['wire', 'لماذا خط واحد؟'], ['sld', 'شجرة اللوحات'], ['ring', 'الحلقة']], s.m, v => { s.m = v; }), go = m => { s.m = m; cm.set(m); };
  const cw = choice('الرسم', [['5', 'كل الأسلاك'], ['1', 'خط واحد']], s.w, v => { s.w = v; go('wire'); }), cb = choice('افتح قاطعًا', [['none', 'لا شيء'], ['mcb', 'MCB'], ['m1', 'MCCB'], ['acb', 'ACB']], s.b, v => { s.b = v; go('sld'); }), cr = choice('الحلقة', [['ok', 'سليمة'], ['cut', 'كابل تعطل'], ['fix', 'بعد التحويل']], s.r, v => { s.r = v; go('ring'); });
  el.querySelectorAll('.w').forEach(n => n.setAttribute('stroke-width', 5)); el.querySelectorAll('.bus').forEach(n => n.setAttribute('stroke-width', 9));
  return {
    el, controls: [cm, cw, cb, cr],
    set(o) { Object.assign(s, o); s.w = String(s.w); cm.set(s.m); cw.set(s.w); cb.set(s.b); cr.set(s.r); },
    frame(dt) {
      t += dt; for (const [k, m] of [['s', 'sld'], ['w', 'wire'], ['r', 'ring']]) $('.v-' + k, el).style.display = s.m === m ? '' : 'none';
      const live = 'var(--or)', off = 'color-mix(in srgb,var(--draw) 30%,transparent)', lit = 'color-mix(in srgb,#ffd23d 75%,var(--sheet))';
      if (s.m === 'sld') {
        const A = s.b !== 'acb', M = A && s.b !== 'm1', L = M && s.b !== 'mcb', on = { w0: 1, w1: A, w2: M, w3: A, w4: A, w5: L }; for (const k in on) el.querySelectorAll('.v-s .' + k).forEach(n => { n.style.stroke = on[k] ? live : off; });
        for (const [c, o] of [['acb', A], ['q1', s.b !== 'm1'], ['c1', s.b !== 'mcb']]) $(`.${c} .bb`, el).style.fill = o ? '' : 'var(--bad)'; for (const [c, o] of [['l1', L], ['l2', M], ['k1', A], ['k2', A]]) el.querySelectorAll('.' + c).forEach(n => { n.style.fill = o ? lit : 'var(--sheet)'; });
        text(el, { '.m1': { none: 'من المحول إلى اللمبة في رسم واحد', mcb: 'انطفأت لمبة واحدة', m1: 'انطفأت لوحة كاملة', acb: 'انطفأ المبنى كله' }[s.b], '.m2': { none: 'كلما نزلت صغر القاطع وقل ما يخدمه', mcb: 'MCB حتى نحو 125 A، للدوائر النهائية', m1: 'MCCB حتى نحو 1600 A، للوحات والمحركات', acb: 'ACB من نحو 800 إلى 6300 A، بعد المحول' }[s.b], '.m3': s.b === 'none' ? 'افتح قاطعًا وانظر من ينطفئ تحته' : 'العطل الصغير يجب أن يفصله أقرب قاطع إليه' });
      } else if (s.m === 'wire') {
        const one = s.w === '1'; $('.one', el).style.opacity = one ? 1 : 0; el.querySelectorAll('.v-w [data-part] path').forEach(n => { n.style.opacity = one ? 0.12 : 1; }); text(el, { '.m1': one ? 'خط واحد وثلاث شرطات' : 'خمسة أسلاك لكل دائرة', '.m2': one ? 'الشرطات المائلة تعني ثلاثة أطوار' : 'ثلاثة أطوار ونيوترال وأرضي', '.m3': one ? 'فتتسع ورقة واحدة لمبنى كامل' : 'ارسم عشرين دائرة هكذا ولن يقرأها أحد' });
      } else {
        const c = s.r !== 'ok', f = s.r === 'fix', st = { ra: 1, rb: !c, rc: f, rd: 1 }; for (const k in st) $('.' + k, el).style.stroke = st[k] ? live : k === 'rc' && s.r === 'ok' ? live : off; if (s.r === 'cut') $('.rc', el).style.stroke = off; $('.x', el).style.opacity = c ? 1 : 0; [1, !c || f, 1].forEach((o, i) => { $('.h' + i, el).style.fill = o ? lit : 'var(--sheet)'; }); put(el, '.np', { d: f ? 'M397 230H423' : 'M410 217V243' });
        text(el, { '.m1': { ok: 'حلقة مفتوحة عند نقطة واحدة', cut: 'انقطع الحي الأوسط', fix: 'عاد الحي قبل إصلاح الكابل' }[s.r], '.m2': { ok: 'الحي الأوسط يتغذى من اليسار', cut: 'الكابل بين الأول والثاني تعطل', fix: 'عُزل الكابل، ثم أُغلقت النقطة المفتوحة' }[s.r], '.m3': { ok: 'النقطة المفتوحة NOP تنتظر يوم الحاجة', cut: 'في شبكة شعاعية ينتظر حتى الإصلاح', fix: 'هذا عمل وحدة الحلقة RMU في كل حي' }[s.r] });
      }
    },
  };
}
