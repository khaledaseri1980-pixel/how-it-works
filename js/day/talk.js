// الكلام في «كهربائي الحي»: سطر يُسمع ويُقرأ، وفكرة لسعد مرة واحدة، ومشهد من أسطر، وأسئلة يختار منها اللاعب. مشترك بين كل المهمات.
import { GATES, across } from './gate.js';
import { speak } from './audio.js';
import { mutter } from './mutter.js';
import { esc } from '../ui.js';
/** يختار صيغة من صيغ المعنى نفسه. */
export const any = l => Array.isArray(l[0]) ? l[Math.floor(Math.random() * l.length)] : l;
/** أسماء المقاطع الصوتية في قائمة أسطر، لتُحمّل قبل الحاجة إليها. */
export const clipsOf = l => [...JSON.stringify(l).matchAll(/"([a-z]+_[a-z0-9_]+)"/g)].map(x => x[1]);
export const wait = ms => new Promise(f => setTimeout(f, ms));
/** house: بيت المهمة، who: اسم صاحبه، calling: هل الكلام الآن على الجوال؟ THINK: أفكار سعد. */
export function talker(G, { house, who: host, calling, THINK }) {
  const box = G.el.querySelector('.dytalk'), said = new Set(); let dead = false, turn = 0, skip = null, voice = null, idea = Promise.resolve();
  /** يعرض سطرًا وينتظر نهايته أو ضغطة. bg: يسمعه اللاعب وهو يعمل. */
  async function line([who, text, clip], bg) {
    const me = ++turn; voice?.stop(); voice = null; box.innerHTML = `<b>${esc(who)}</b><p>${esc(text)}</p>${bg ? '' : '<small>المس للمتابعة</small>'}`; box.classList.toggle('bg', !!bg); G.el.classList.toggle('dysub', !!bg); box.hidden = false; let next; const pressed = new Promise(f => { next = f; }); if (!bg) skip = next;
    const w = G.world(house), spot = who === host && w && !calling() ? G.here === house ? w.mover.at() : G.gate === house ? across(GATES[house], w.mover.at(), 1) : null : null, v = clip ? await speak(clip, spot).catch(() => null) : null; if (dead || me !== turn) { v?.stop(); return; }
    voice = v && Object.assign(v, { who }); await Promise.race([v ? v.end.then(() => wait(350)) : wait((bg ? 1400 : 2200) + text.length * 65), pressed]); if (me !== turn) return; voice?.stop(); voice = null; skip = null; box.hidden = true;
  }
  const onBox = () => { if (skip) skip(); }; box.addEventListener('click', onBox);
  const murmur = mutter(G, (text, clip) => { if (box.hidden && !dead) idea = line(['سعد', text, clip], true); });
  return {
    /** كلام سعد مع نفسه وهو يمشي. لا يقاطع حوارًا ولا عملًا. */
    murmur(dt, kind) { murmur(dt, dead || !box.hidden || G.busy || (G.focus && !G.focus.out) ? '' : kind); },
    box, said, line, get dead() { return dead; }, get idea() { return idea; }, set idea(p) { idea = p; }, get level() { return voice?.who === host ? voice.level() : 0; }, skip: () => skip?.(),
    /** فكرة بصوت سعد، مرة واحدة لكل معنى. البقية صيغ أخرى له. */
    think(key, ...more) { if (said.has(key) || dead) return; said.add(key); const clip = any([[key], ...more.map(k => [k])])[0]; idea = line(['سعد', THINK[clip], clip], true); },
    async scene(list) { G.busy = true; for (const l of list) { await line(any(l)); if (dead) return false; } G.busy = false; return true; },
    pick(list) { box.classList.remove('bg'); turn++; box.innerHTML = '<b>سعد</b><div></div>'; const d = box.lastElementChild; G.busy = true; return new Promise(f => { for (const [t, v] of list) { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', e => { e.stopPropagation(); box.hidden = true; G.busy = false; f(v); }); d.append(b); } box.hidden = false; d.firstElementChild.focus({ preventScroll: true }); }); },
    stop() { dead = true; turn++; voice?.stop(); skip?.(); box.removeEventListener('click', onBox); box.hidden = true; G.el.classList.remove('dysub'); },
  };
}
/** نتيجة المهمة: النجوم والأجر، ثم ما كان سيحدث لو تُرك العطل. يُضاف الأجر إلى الرصيد هنا. */
export function reward(G, { id, title, r, why, left, safe, craft, log, home, again }) {
  const old = G.set[id] || { n: 0, stars: 0 }, k = [1, 0.5, 0][Math.min(2, old.n)], got = Math.max(0, Math.round(r.coins * k)); G.set[id] = { n: old.n + 1, stars: Math.max(old.stars, r.count) }; G.earn(got, log); G.changed();
  const star = (ok, t, no) => `<div><dt>${t}</dt><dd>${ok ? '★' : `☆ <small>${no}</small>`}</dd></div>`;
  G.open(`<h2>${title}</h2><p>${why}</p><p><b>لو تُرك العطل:</b> ${left}</p><dl class="dystars">${star(true, 'الإصلاح')}${star(r.stars.safe, 'السلامة', safe)}${star(r.stars.craft, 'الإتقان', !r.stars.safe ? 'تُحسب مع نجمة السلامة' : craft)}<div><dt>الأجر${k < 1 ? (k ? ' (نصفه عند الإعادة)' : ' (الإعادة للنجوم فقط)') : ''}</dt><dd>${G.coins(Math.round(r.pay * k))}</dd></div><div><dt>المكافأة</dt><dd>${G.coins(Math.round(r.bonus * k))}</dd></div>${r.lost ? `<div><dt>قطع أتلفتها</dt><dd>-${Math.round(r.lost * k)}</dd></div>` : ''}<div><dt>رصيدك</dt><dd>${G.coins(G.set.coins)}</dd></div></dl>`, [['ارجع إلى بيتك', home], ['أعد المهمة بعطل آخر', again]]);
}
