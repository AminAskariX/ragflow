import test from 'node:test';
import assert from 'node:assert/strict';
import { missingEntries, mergeBatch } from './persian-translation-batch.mjs';
const en = { common: { save: 'Save', count: '{{count}} items', help: '<code>email</code>', empty: '' }, chat: { empty: 'Empty' } };
const fa = { common: { save: 'ذخیره' } };
test('reports exact missing keys and group filters', () => {
  assert.deepEqual(Object.keys(missingEntries(en, fa)), ['common.count', 'common.help', 'common.empty', 'chat.empty']);
  assert.deepEqual(Object.keys(missingEntries(en, fa, 'chat')), ['chat.empty']);
});
test('merges valid batches without mutating existing translations', () => {
  const result = mergeBatch(en, fa, {'common.count': '{{count}} مورد', 'common.help': '<code>email</code>', 'common.empty': '', 'chat.empty': 'خالی'});
  assert.equal(result.common.count, '{{count}} مورد');
  assert.equal(result.common.save, 'ذخیره');
  assert.equal(fa.common.count, undefined);
  assert.deepEqual(missingEntries(en, result), {});
});
test('rejects unknown keys, overwrite, missing placeholders, wrong characters, markup loss, and unsafe paths', () => {
  for (const batch of [{'x':'متن'}, {'common.save':'ثبت'}, {'common.count':'مورد'}, {'chat.empty':'خالي'}, {'common.help':'ایمیل'}, {'__proto__.polluted':'متن'}, {'chat.empty':'   '}]) {
    assert.throws(() => mergeBatch(en, fa, batch));
  }
});
