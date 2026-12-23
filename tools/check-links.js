// يفحص روابط المراجع: يفشل عند 404 أو 410 أو نطاق اختفى. الحجب (403 و429) ليس عطلًا، فبعض المواقع يرفض الفحص الآلي.
import { readFileSync } from 'node:fs';
const { items } = JSON.parse(readFileSync(new URL('../content/library/sources.json', import.meta.url))), list = [...items], dead = [], blocked = [];
const one = async x => {
  for (let n = 0; n < 2; n++) try {
    const r = await fetch(x.url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; link-check)' } }); r.body?.cancel();
    if ([404, 410].includes(r.status)) return dead.push(`${r.status} ${x.name}: ${x.url}`); if (!r.ok) blocked.push(`${r.status} ${x.url}`); return;
  } catch (e) { if (n) (e.cause?.code === 'ENOTFOUND' ? dead : blocked).push(`${e.cause?.code || e.name} ${x.name}: ${x.url}`); }
};
await Promise.all(Array.from({ length: 8 }, async () => { for (let x; (x = list.pop());) await one(x); }));
console.log(`فُحص ${items.length} رابطًا. معطلة: ${dead.length}، لم يُتحقق منها: ${blocked.length}`); if (blocked.length) console.log('\nلم يُتحقق منها:\n' + blocked.join('\n'));
if (dead.length) { console.error('\nمعطلة:\n' + dead.join('\n')); process.exit(1); }
