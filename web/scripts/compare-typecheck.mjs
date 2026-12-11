import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Ignore line offsets, but preserve file, diagnostic code, full message,
// and multiplicity. Continuation lines carry important type information.
export function diagnostics(log) {
  const clean = log.replace(/\x1b\[[0-9;]*m/g, '').replace(/\r/g, '');
  const lines = clean.split('\n');
  const results = [];
  let current;
  for (const line of lines) {
    const m = /^(.*?)\(\d+,\d+\): error (TS\d+): (.*)$/.exec(line);
    const global = /^error (TS\d+): (.*)$/.exec(line);
    if (m || global) {
      current = m ? m[1].replaceAll('\\', '/').replace(/^\.\//, '') + ': ' + m[2] + ': ' + m[3] : 'global: ' + global[1] + ': ' + global[2];
      results.push(current);
    } else if (current && /^\s+\S/.test(line)) {
      results[results.length - 1] += '\n' + line.trim();
    } else {
      current = undefined;
    }
  }
  return results;
}

export function compareDiagnostics(baseline, candidate) {
  const counts = new Map();
  for (const item of baseline) counts.set(item, (counts.get(item) ?? 0) + 1);
  const added = [];
  for (const item of candidate) {
    const count = counts.get(item) ?? 0;
    if (count) counts.set(item, count - 1);
    else added.push(item);
  }
  const removed = Array.from(counts, ([item, count]) => Array(count).fill(item)).flat();
  return { baseline: baseline.length, candidate: candidate.length, added, removed };
}

export function validateRun(log, status) {
  if (!Number.isInteger(status) || status < 0 || status > 2) throw Error('Unexpected compiler exit status: ' + status);
  const result = diagnostics(log);
  if (status !== 0 && result.length === 0) throw Error('Compiler failed without parseable diagnostics');
  if (status === 0 && result.length) throw Error('Compiler exited successfully despite reported diagnostics');
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [baseLog, baseStatus, forkLog, forkStatus] = process.argv.slice(2);
  if (!forkStatus) throw Error('Expected baseline log/status and candidate log/status paths');
  const load = (log, status) => {
    const raw = readFileSync(status, 'utf8').trim();
    if (!/^[0-2]$/.test(raw)) throw Error('Invalid compiler status file: ' + status);
    return validateRun(readFileSync(log, 'utf8'), Number(raw));
  };
  const report = compareDiagnostics(load(baseLog, baseStatus), load(forkLog, forkStatus));
  console.log(JSON.stringify(report, null, 2));
  if (report.added.length) process.exitCode = 1;
}
