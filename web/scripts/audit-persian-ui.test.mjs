import test from 'node:test';
import assert from 'node:assert/strict';
import { auditSource } from './audit-persian-ui.mjs';

test('finds visible literal text and labels, not translation calls or CSS', () => {
  const hits = auditSource(`const UI = () => <div className="text-sm" aria-label="Open menu"><p>Hello world</p><input placeholder={'Search files'} /><span>{t('common.save')}</span><span>{'Fixed text'}</span></div>;`);
  assert.deepEqual(hits.map(x => x.kind), ['jsx-attribute:aria-label', 'jsx-text', 'jsx-attribute:placeholder', 'jsx-expression']);
});
test('reports date picker period configuration and date formatting candidates', () => {
  const hits = auditSource(`const UI = () => <><DatePicker picker="year" calendarSystem="persian" /><DatePicker {...props} />{formatDate(value)}</>;`);
  assert.equal(hits.length, 3);
  assert.deepEqual(JSON.parse(hits[0].value), { picker: 'year', calendarSystem: 'persian', spread: false });
  assert.equal(JSON.parse(hits[1].value).spread, true);
  assert.equal(hits[2].kind, 'date-call');
});
test('does not classify a URL as a visible translation candidate', () => {
  assert.deepEqual(auditSource(`const UI = () => <a title="https://example.com" href="/path">۱۲۳</a>;`), []);
});

test('finds conditional display values and fallback labels without reporting condition literals', () => {
  const hits = auditSource(`const UI = () => <div title={mode === 'internal' ? 'Open file' : t('common.close')} aria-label={t('common.search') || 'Search files'}>{ready && 'Ready to view'}{state === 'draft' ? 'Draft item' : 'Published item'}</div>;`);
  assert.deepEqual(hits.map(x => x.value), ['Open file', 'Search files', 'Ready to view', 'Draft item', 'Published item']);
});
test('finds visible template fragments but not callback bodies or URL templates', () => {
  const hits = auditSource('const UI = () => <><span>{`${count} files`}</span><button onClick={() => notify("Not a label")}>{t("common.save")}</button><a title={`https://example.com/${id}`}/></>;');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].value, '${…} files');
});
