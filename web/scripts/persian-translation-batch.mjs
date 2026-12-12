import assert from 'node:assert/strict';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const flatten = (value, prefix = '') => Object.entries(value).flatMap(([key, item]) =>
  typeof item === 'string' ? [[prefix + key, item]] :
    item && typeof item === 'object' ? flatten(item, prefix + key + '.') : []);
const placeholders = value => (value.match(/\{\{[^{}]+\}\}|\{[a-zA-Z_][\w.-]*\}/g) ?? []).sort();
const markup = value => (value.match(/<\/?(?:b|strong|i|em|code|br|a|span|p|ul|ol|li)(?:\s[^>]*?)?\s*\/?>/gi) ?? []).sort();
const safeSegment = key => key && !['__proto__', 'constructor', 'prototype'].includes(key);

export function missingEntries(source, target, group = '') {
  const existing = new Map(flatten(target));
  return Object.fromEntries(flatten(source).filter(([key]) =>
    !existing.has(key) && (!group || key === group || key.startsWith(group + '.'))));
}

export function mergeBatch(source, target, batch) {
  assert.ok(batch && typeof batch === 'object' && !Array.isArray(batch), 'Expected a flat JSON object');
  const sourceMap = new Map(flatten(source));
  const existing = new Map(flatten(target));
  const result = structuredClone(target);
  for (const [key, value] of Object.entries(batch)) {
    const parts = key.split('.');
    assert.ok(parts.every(safeSegment), 'Unsafe path: ' + key);
    assert.ok(sourceMap.has(key), 'Unknown source key: ' + key);
    assert.ok(!existing.has(key), 'Already translated: ' + key);
    assert.ok(typeof value === 'string' && (value.trim() || sourceMap.get(key) === ''), 'Empty or invalid translation: ' + key);
    assert.ok(!/[يك]/u.test(value), 'Arabic yeh/kaf: ' + key);
    assert.deepEqual(placeholders(value), placeholders(sourceMap.get(key)), 'Placeholder mismatch: ' + key);
    assert.deepEqual(markup(value), markup(sourceMap.get(key)), 'Markup mismatch: ' + key);
    let node = result;
    for (const part of parts.slice(0, -1)) {
      if (!Object.hasOwn(node, part)) node[part] = {};
      assert.ok(node[part] && typeof node[part] === 'object', 'Path collision: ' + key);
      node = node[part];
    }
    assert.ok(!Object.hasOwn(node, parts.at(-1)), 'Path collision: ' + key);
    node[parts.at(-1)] = value;
  }
  return result;
}

async function main() {
  const [command = 'report', arg, flag, extra] = process.argv.slice(2);
  assert.ok(!extra, 'Too many arguments');
  const en = (await import('../src/locales/en.ts')).default;
  const fa = (await import('../src/locales/fa.ts')).default;
  const source = en.translation;
  const target = fa.translation;
  if (command === 'report') {
    const missing = missingEntries(source, target, arg || '');
    const groups = {};
    for (const key of Object.keys(missing)) {
      const group = key.split('.')[0];
      groups[group] = (groups[group] || 0) + 1;
    }
    console.log(JSON.stringify({ total: flatten(source).length, translated: flatten(target).length, missing: Object.keys(missing).length, groups }, null, 2));
  } else if (command === 'export') {
    console.log(JSON.stringify(missingEntries(source, target, arg || ''), null, 2));
  } else if (command === 'apply') {
    assert.ok(arg && (!flag || flag === '--write'), 'Usage: apply translations.json [--write]');
    const batch = JSON.parse(await readFile(resolve(arg), 'utf8'));
    const next = mergeBatch(source, target, batch);
    console.log(JSON.stringify({ added: Object.keys(batch).length, total: flatten(next).length, remaining: Object.keys(missingEntries(source, next)).length, mode: flag === '--write' ? 'write' : 'dry-run' }, null, 2));
    if (flag === '--write') {
      const path = fileURLToPath(new URL('../src/locales/fa.ts', import.meta.url));
      const tmp = path + '.tmp';
      await writeFile(tmp, '/** Persian community translation. Missing keys fall back to English. */\nexport default ' + JSON.stringify({ ...fa, translation: next }, null, 2) + ';\n', { encoding: 'utf8', flag: 'wx' });
      await rename(tmp, path);
    }
  } else throw new Error('Usage: report [group] | export [group] | apply batch.json [--write]');
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
