import ts from 'typescript';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const visibleAttributes = new Set(['aria-label', 'aria-description', 'placeholder', 'title', 'alt', 'label', 'description']);
const dateFunctions = new Set(['formatDate', 'formatPureDate', 'formatStandardDate', 'formatIsoDateTime']);

export function auditSource(text, file = 'source.tsx') {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const hits = [];
  const report = (node, kind, value) => {
    const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
    hits.push({ file, line: line + 1, column: character + 1, kind, value });
  };
  const literal = (node) => {
    if (!node) return undefined;
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
    if (ts.isJsxExpression(node)) return literal(node.expression);
    return undefined;
  };
  const visible = (value) => typeof value === 'string' && /[A-Za-z]{2,}/.test(value)
    && !/^\s*(https?:\/\/|data:|\/)/i.test(value);
  // Only inspect branches that can become rendered values. Conditions, translation
  // keys, callback bodies and arbitrary function arguments are not UI strings.
  function visibleValues(node) {
    if (!node) return [];
    if (ts.isParenthesizedExpression(node) || ts.isJsxExpression(node)) {
      return visibleValues(node.expression);
    }
    const value = literal(node);
    if (visible(value)) return [{ node, value }];
    if (ts.isConditionalExpression(node)) {
      return [...visibleValues(node.whenTrue), ...visibleValues(node.whenFalse)];
    }
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken) return visibleValues(node.right);
      if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
        return [...visibleValues(node.left), ...visibleValues(node.right)];
      }
    }
    if (ts.isTemplateExpression(node)) {
      const fragments = [node.head.text, ...node.templateSpans.map(span => span.literal.text)];
      if (fragments.some(visible)) {
        return [{ node, value: fragments.join('${…}') }];
      }
    }
    return [];
  }
  function visit(node) {
    if (ts.isJsxText(node)) {
      const value = node.getText(source).trim().replace(/\s+/g, ' ');
      if (visible(value)) report(node, 'jsx-text', value);
    } else if (ts.isJsxAttribute(node) && visibleAttributes.has(node.name.getText(source))) {
      for (const hit of visibleValues(node.initializer)) {
        report(hit.node, 'jsx-attribute:' + node.name.getText(source), hit.value);
      }
    } else if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent)) {
      for (const hit of visibleValues(node.expression)) report(hit.node, 'jsx-expression', hit.value);
    } else if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      if (node.tagName.getText(source).split('.').at(-1) === 'DatePicker') {
        const attrs = node.attributes.properties.filter(ts.isJsxAttribute);
        const picker = attrs.find(attr => attr.name.getText(source) === 'picker');
        const calendar = attrs.find(attr => attr.name.getText(source) === 'calendarSystem');
        const spread = node.attributes.properties.some(ts.isJsxSpreadAttribute);
        report(node, 'date-picker', JSON.stringify({
          picker: picker ? literal(picker.initializer) ?? 'dynamic' : 'date',
          calendarSystem: calendar ? literal(calendar.initializer) ?? 'dynamic' : 'auto',
          spread,
        }));
      }
    } else if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && dateFunctions.has(node.expression.text)) {
      report(node, 'date-call', node.expression.text);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return hits;
}

async function walk(dir, base, results) {
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a,b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['locales', '__tests__', '__mocks__', 'fixtures', 'node_modules'].includes(entry.name)) await walk(path, base, results);
    } else if (/\.tsx?$/.test(entry.name) && !/\.(test|spec|stories|d)\.tsx?$/.test(entry.name)) {
      const file = relative(base, path).replaceAll('\\', '/');
      results.push(...auditSource(await readFile(path, 'utf8'), file));
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '../src');
  const results = [];
  await walk(root, root, results);
  const counts = {};
  for (const result of results) counts[result.kind] = (counts[result.kind] ?? 0) + 1;
  console.log(JSON.stringify({ disclaimer: 'Heuristic candidates only; includes technical text and intentional literals. No source changes.', counts, results }, null, 2));
}
