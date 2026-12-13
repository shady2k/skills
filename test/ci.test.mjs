import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
// The one place the workflow and the test script could drift apart is a
// segment of `npm test` that CI stops running. The set has been there: a check
// that ran for the author and not for the pull request is a check the branch
// never had. So this reads the two files as text -- package.json's scripts and
// .github/workflows/test.yml -- and says, without a YAML parser to trust, that
// every segment of `npm test` is a step of some job, that the one job to
// require waits for all of them, and that the proofs run every shard the
// script defines.
const root = resolve(import.meta.dirname, '..');
const read = (f) => readFileSync(resolve(root, f), 'utf8');

const segments = (scripts) => {
  const test = scripts.test;
  assert.ok(test, 'package.json must carry `test`');
  const names = [];
  for (const part of test.split('&&').map((s) => s.trim())) {
    const m = /^npm run ([a-zA-Z0-9:-]+)$/.exec(part);
    assert.ok(m, '`test` must be composed of npm scripts alone, so every segment has a name CI can run: ' + part);
    names.push(m[1]);
  }
  for (const name of names) assert.ok(scripts[name], '`test` names ' + name + ', which package.json does not define');
  return names;
};

// A job is a two-space key under `jobs:`; its own lines carry `needs:` and the
// steps, `- run: ...`, whatever their indentation.
function jobs(workflow) {
  const lines = workflow.split('\n');
  const at = lines.findIndex((l) => /^jobs:\s*$/.test(l));
  assert.ok(at >= 0, 'the workflow must have a jobs: section');
  const found = [];
  let current = null;
  for (const line of lines.slice(at + 1)) {
    const job = /^ {2}([a-zA-Z0-9_-]+):\s*$/.exec(line);
    if (job) {
      current = { name: job[1], needs: [], runs: [], matrix: [] };
      found.push(current);
      continue;
    }
    if (!current) continue;
    const needs = /^\s+needs:\s*\[([^\]]*)\]/.exec(line) || /^\s+needs:\s*([a-zA-Z0-9_-]+)\s*$/.exec(line);
    if (needs) current.needs.push(...needs[1].split(',').map((s) => s.trim()).filter(Boolean));
    const run = /^\s*-\s+run:\s*(.+)$/.exec(line);
    if (run) current.runs.push(run[1].trim());
    const matrix = /^\s+shard:\s*\[([^\]]*)\]/.exec(line);
    if (matrix) current.matrix.push(...matrix[1].split(',').map((s) => s.trim()).filter(Boolean));
  }
  return found;
}

function problems(scripts, workflow) {
  const errors = [];
  let names;
  try {
    names = segments(scripts);
  } catch (e) {
    return [e.message];
  }
  const listed = jobs(workflow);
  const runs = (segment) => listed.filter((j) => j.runs.some((r) => r.includes('npm run ' + segment + ' ' ) || r.endsWith('npm run ' + segment)));
  const carriers = new Set();
  for (const segment of names) {
    const found = runs(segment);
    if (!found.length) { errors.push('no job of the workflow runs `npm run ' + segment + '`'); continue; }
    for (const job of found) carriers.add(job.name);
  }
  const gate = listed.find((j) => j.name === 'test');
  if (!gate) errors.push('the workflow must keep a job named `test`: it is the one check a branch requires');
  else {
    for (const name of carriers) if (!gate.needs.includes(name)) errors.push('the `test` job does not wait for `' + name + '`, so a red segment would not block a merge');
    for (const segment of names) if (gate.runs.some((r) => r.includes(segment))) errors.push('the `test` job runs `' + segment + '` itself instead of waiting for the job that does');
  }
  // The proofs run in groups, and a group the workflow does not start is a
  // group that proves nothing: the shard count must be the script's.
  const source = read('test/tracker-sync-proof.mjs');
  const table = source.slice(source.indexOf('const SHARDS = {'));
  const defined = [...table.slice(0, table.indexOf('\n};')).matchAll(/^ {2}(\d+): \[/gm)].map((m) => Number(m[1]));
  const proofs = listed.find((j) => j.runs.some((r) => r.includes('npm run test:proofs')));
  if (proofs) {
    const counts = new Set();
    for (const r of proofs.runs) {
      const m = /--shard\s+\$\{\{\s*matrix\.shard\s*\}\}\/(\d+)/.exec(r);
      if (m) counts.add(Number(m[1]));
    }
    if (counts.size !== 1) errors.push('the proofs step must carry its shard count as `${{ matrix.shard }}/<n>`');
    else {
      const n = [...counts][0];
      if (n !== defined.length) errors.push('the workflow runs ' + n + ' shards and the script defines ' + defined.length + '; a group would not run');
      if (proofs.matrix.length !== n) errors.push('the matrix lists ' + proofs.matrix.length + ' shards and the step asks for ' + n);
    }
  }
  return errors;
}

const scripts = JSON.parse(read('package.json')).scripts;
const workflow = read('.github/workflows/test.yml');

test('the workflow runs every segment of `npm test`, and `test` waits for them all', () => {
  assert.deepEqual(problems(scripts, workflow), []);
});

test('a segment of `npm test` that the workflow stops running is caught by name', () => {
  const dropped = workflow.replace(/ {2}proofs:\n[\s\S]*?\n {2}test:/, '  test:');
  assert.ok(dropped.includes('npm run test:static') && !dropped.includes('npm run test:proofs'), 'the proofs job must be gone from the text');
  assert.ok(problems(scripts, dropped).some((e) => e.includes('test:proofs')));
  // and a segment added to `test` without a step to run it is caught the same way
  const grown = { ...scripts, test: scripts.test + ' && npm run test:mutation' };
  assert.ok(problems(grown, workflow).some((e) => e.includes('test:mutation')));
});

test('a job that runs a segment but is not awaited by `test` is caught', () => {
  const changed = workflow.replace('needs: [static, tracker, proofs]', 'needs: [static, tracker]');
  assert.ok(problems(scripts, changed).some((e) => e.includes('does not wait for `proofs`')));
});

test('a shard count the script does not define is caught', () => {
  assert.ok(problems(scripts, workflow.replace('--shard ${{ matrix.shard }}/4', '--shard ${{ matrix.shard }}/5')).length);
  assert.ok(problems(scripts, workflow.replace('shard: [1, 2, 3, 4]', 'shard: [1, 2, 3]')).length);
});
