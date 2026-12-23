// يولّد sw.js: قائمة ملفات الموقع مع بصمة كل ملف، ورقم إصدار يتغير بتغيّر أي منها.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url), sha = x => createHash('sha256').update(x).digest('hex').slice(0, 10);

export function build() {
  const files = ['index.html', 'manifest.json'];
  for (const d of ['css', 'js', 'content', 'fonts', 'icons', 'img', 'vendor']) for (const f of readdirSync(new URL(d, root), { recursive: true, withFileTypes: true })) {
    if (f.isFile() && !f.name.endsWith('.txt')) files.push((f.parentPath + '/' + f.name).slice(fileURLToPath(root).length));
  }
  const map = Object.fromEntries(files.sort().map(f => [f, sha(readFileSync(new URL(f, root)))]));
  const tpl = readFileSync(new URL('sw-template.js', import.meta.url), 'utf8');
  return tpl.replace('/*FILES*/{}', () => JSON.stringify(map, null, 1)).replace("/*VERSION*/''", `'${sha(JSON.stringify(map) + tpl)}'`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(new URL('sw.js', root), build()); console.log('sw.js جاهز'); }
