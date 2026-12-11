import test from 'node:test';
import assert from 'node:assert/strict';
import { diagnostics, compareDiagnostics, validateRun } from './compare-typecheck.mjs';

test('line shifts do not count as regressions', () => {
  const a = diagnostics('src/a.ts(1,2): error TS2322: Type A is not assignable to B.\n');
  const b = diagnostics('src/a.ts(99,20): error TS2322: Type A is not assignable to B.\n');
  assert.deepEqual(compareDiagnostics(a,b), {baseline:1,candidate:1,added:[],removed:[]});
});
test('new files and duplicate errors are regressions', () => {
  const a = diagnostics('src/a.ts(1,2): error TS2322: Bad type\n');
  const b = diagnostics('src/a.ts(1,2): error TS2322: Bad type\nsrc/a.ts(3,4): error TS2322: Bad type\nsrc/b.ts(1,1): error TS2322: Bad type\n');
  assert.equal(compareDiagnostics(a,b).added.length,2);
});
test('preserves diagnostic continuation text', () => {
  const a = diagnostics('src/a.ts(1,2): error TS2322: Bad type\n  Missing x\n');
  const b = diagnostics('src/a.ts(1,2): error TS2322: Bad type\n  Missing y\n');
  assert.equal(compareDiagnostics(a,b).added.length,1);
});
test('tracks removed errors', () => {
  assert.deepEqual(compareDiagnostics(['x','x','y'],['x']).removed,['x','y']);
});
test('rejects infrastructure failures and inconsistent outputs', () => {
  assert.throws(() => validateRun('npm ERR! failed',1));
  assert.throws(() => validateRun('',127));
  assert.throws(() => validateRun('error TS5055: Bad output',0));
  assert.deepEqual(validateRun('',0),[]);
  assert.equal(validateRun('error TS5055: Bad output',2).length,1);
});
