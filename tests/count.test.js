import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
test('رمز العدّاد وسياسة الأمان متطابقان', () => {
  const code = read('js/count.js').match(/CODE = '([a-z0-9-]*)'/)[1], csp = read('index.html').match(/connect-src ([^;]+)/)[1];
  const fire = /apiKey/.test(read('js/firebase-config.js')) ? ['identitytoolkit', 'securetoken', 'firestore'].map(x => ` https://${x}.googleapis.com`).join('') : '', seen = fire && code ? ` https://${code}.goatcounter.com/counter/` : '';
  assert.equal(csp, (code ? `'self' https://${code}.goatcounter.com/count` : "'self'") + seen + fire);
});
