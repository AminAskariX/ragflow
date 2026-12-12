import assert from 'node:assert/strict';
import en from '../src/locales/en.ts';
import fa from '../src/locales/fa.ts';
import { formatPersianDate, isPersianLocale, normalizePersianDigits } from '../src/utils/persian-locale.ts';
const leaves=(o,p='')=>Object.entries(o).flatMap(([k,v])=>typeof v==='string'?[[p+k,v]]:v&&typeof v==='object'?leaves(v,p+k+'.'):[]);
const source=new Map(leaves(en.translation)),target=new Map(leaves(fa.translation));
const placeholders=s=>(s.match(/\{\{[^{}]+\}\}|\{[a-zA-Z_][\w.-]*\}/g)??[]).sort();
for(const [k,v] of target){
 assert.ok(source.has(k),'Unexpected key '+k);assert.ok(v.trim() || source.get(k)==='','Blank '+k);
 assert.deepEqual(placeholders(v),placeholders(source.get(k)),'Placeholder mismatch '+k);
 assert.ok(!/[يك]/.test(v),'Arabic yeh/kaf '+k);
}
assert.equal(formatPersianDate(new Date('2024-03-19T20:29:59Z'),'Asia/Tehran'),'۱۴۰۲/۱۲/۲۹ ۲۳:۵۹:۵۹');
assert.equal(formatPersianDate(new Date('2024-03-19T20:30:00Z'),'Asia/Tehran'),'۱۴۰۳/۰۱/۰۱ ۰۰:۰۰:۰۰');
assert.equal(formatPersianDate(new Date(NaN)),'');
assert.equal(normalizePersianDigits('۰۱۲٣٤۵۶۷۸۹'),'0123456789');
assert.equal(isPersianLocale('fa-IR'),true);assert.equal(isPersianLocale('en'),false);
if (process.argv.includes('--missing')) {
  const missing = [...source].filter(([key]) => !target.has(key));
  console.log(JSON.stringify(Object.fromEntries(missing), null, 2));
  process.exit(0);
}
if (process.argv.includes('--require-complete')) {
  assert.deepEqual([...source.keys()].filter(k=>!target.has(k)), [], 'Missing Persian locale keys');
}
console.log(JSON.stringify({translated:target.size,total:source.size,missing:source.size-target.size,coverage:Math.round(10000*target.size/source.size)/100,calendar:'pass',placeholders:'pass'},null,2));
