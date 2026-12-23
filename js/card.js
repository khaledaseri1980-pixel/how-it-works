// بطاقة للمشاركة: صورة PNG ترسمها الصفحة على الجهاز نفسه، ثم تفتح قائمة المشاركة أو تُحفظ. لا يُرسل شيء إلى الموقع.
import { icon, make } from './ui.js';
const W = 1080, PAD = 72, C = { bg: '#ffffff', ink: '#10294f', soft: '#51617a', tint: '#f2f4f8', or: '#f57c14', deep: '#b04f00', rule: '#d8dee8' };
/** الارتفاع يتبع المحتوى: ترويسة، أرقام كبيرة، صفوف، ملاحظة، ذيل. */
export const height = ({ big = [], rows = [], note }, lines = 0) => 250 + big.length * 176 + (rows.length ? 40 + rows.length * 88 : 0) + (note ? 40 + lines * 52 : 0) + 130;
/** يقسم النص أسطرًا لا يتجاوز عرض كل منها max. width دالة قياس. */
export function wrap(text, max, width) {
  const out = []; let l = '';
  for (const w of text.split(/\s+/)) { const t = l ? l + ' ' + w : w; if (l && width(t) > max) { out.push(l); l = w; } else l = t; }
  return l ? [...out, l] : out;
}
export async function draw(d) {
  const H = "Alexandria, 'IBM Plex Sans Arabic', sans-serif", B = "'IBM Plex Sans Arabic', sans-serif";
  await Promise.all([`700 60px ${H}`, `500 40px ${B}`, `600 40px ${B}`].map(f => document.fonts.load(f, 'أA1'))).catch(() => {});
  const c = document.createElement('canvas'), x = c.getContext('2d'), R = W - PAD;
  const say = (t, px, y, font, col, al = 'right', dir = 'rtl', max) => { x.font = font; x.fillStyle = col; x.textAlign = al; x.direction = dir; x.fillText(t, px, y, max); };
  x.font = `500 34px ${B}`; const lines = d.note ? wrap(d.note, W - PAD * 2, t => x.measureText(t).width) : [];
  c.width = W; c.height = height(d, lines.length);
  x.fillStyle = C.bg; x.fillRect(0, 0, W, c.height); x.fillStyle = C.ink; x.fillRect(0, 0, W, 180); x.fillStyle = C.or; x.fillRect(0, 180, W, 8);
  say(d.title, R, 112, `700 54px ${H}`, '#ffffff', 'right', 'rtl', W - PAD * 2);
  let y = 230;
  for (const [n, v] of d.big || []) { x.fillStyle = C.tint; x.fillRect(PAD, y, W - PAD * 2, 152); say(n, R - 32, y + 92, `500 40px ${B}`, C.soft, 'right', 'rtl', 420); say(v, PAD + 32, y + 100, `700 68px ${H}`, C.deep, 'left', 'ltr', 460); y += 176; }
  if (d.rows?.length) {
    y += 20;
    for (const [n, v, k] of d.rows) { say(n, R, y + 44, `500 38px ${B}`, C.ink, 'right', 'rtl', 520); say(v, PAD, y + 44, `600 38px ${B}`, C.ink, 'left', 'ltr', 380); x.fillStyle = C.rule; x.fillRect(PAD, y + 66, W - PAD * 2, k === undefined ? 2 : 8); if (k) { x.fillStyle = C.or; x.fillRect(R - (W - PAD * 2) * k, y + 66, (W - PAD * 2) * k, 8); } y += 88; }
    y += 20;
  }
  if (lines.length) { y += 20; for (const l of lines) { say(l, R, y + 36, `500 34px ${B}`, C.soft); y += 52; } }
  const f = c.height - 60; x.fillStyle = C.rule; x.fillRect(PAD, f - 56, W - PAD * 2, 2);
  say('How It Works', R, f, `700 32px ${H}`, C.ink, 'right', 'ltr'); say((location.host + location.pathname).replace(/index\.html$|\/$/g, ''), PAD, f, `500 26px ${B}`, C.soft, 'left', 'ltr', 620);
  return c;
}
/** زر يرسم البطاقة عند الضغط. get تعيد بياناتها وقت الضغط، أو null إن لم توجد نتيجة. */
export function cardButton(get) {
  const b = make(`<button type="button" class="btn quiet cardb">${icon('image')}<span>أرسلها صورة</span></button>`), t = b.lastElementChild, say = s => { t.textContent = s; clearTimeout(b.tm); b.tm = setTimeout(() => { t.textContent = 'أرسلها صورة'; }, 2400); };
  b.addEventListener('click', async () => {
    const d = get(); if (!d || b.disabled) return; b.disabled = true;
    try {
      const blob = await draw(d).then(c => new Promise((ok, no) => c.toBlob(v => v ? ok(v) : no(new Error('blob')), 'image/png'))), file = new File([blob], 'how-it-works.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: d.title }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      const a = document.createElement('a'), u = URL.createObjectURL(blob); a.href = u; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); say('حُفظت الصورة');
    } catch { say('تعذّر إنشاء الصورة'); } finally { b.disabled = false; }
  });
  return b;
}
