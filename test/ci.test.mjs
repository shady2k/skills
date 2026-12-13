import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';

const root = resolve(import.meta.dirname, '..');
const read = (f) => readFileSync(resolve(root, f), 'utf8');
const scripts = JSON.parse(read('package.json')).scripts;
const workflow = read('.github/workflows/test.yml');
const proofSource = read('test/tracker-sync-proof.mjs');
const gateCommand = `node -e 'const r = JSON.parse(process.env.RESULTS); if (!r.length || r.some(x => x !== "success")) process.exit(1)'`;

function problems(scripts, text) {
  const errors = [];
  let jobs;
  try { jobs = parse(text).jobs; } catch (e) { return [e.message]; }
  if (!jobs || typeof jobs !== 'object') return ['missing jobs'];
  const parts = (scripts.test || '').split('&&').map((s) => s.trim());
  const names = parts.map((p) => /^npm run ([\w:-]+)$/.exec(p)?.[1]);
  if (names.some((n) => !n || !scripts[n])) return ['invalid test segment'];
  const carriers = new Set();
  for (const name of names) {
    const expected = name === 'test:proofs'
      ? /^npm run test:proofs -- --shard \$\{\{ matrix\.shard \}\}\/(\d+)$/
      : new RegExp(`^npm run ${name}$`);
    const found = Object.entries(jobs).filter(([, j]) => Array.isArray(j.steps) && j.steps.some((s) => typeof s.run === 'string' && expected.test(s.run.trim()) && !s.if && !s['continue-on-error']));
    if (!found.length) { errors.push(`no job runs ${name}`); continue; }
    for (const [id, job] of found) {
      carriers.add(id);
      if (job.if || job['continue-on-error']) errors.push(`conditional carrier ${id}`);
      if (name === 'test:proofs') {
        const matrix = job.strategy?.matrix;
        const source = proofSource.slice(proofSource.indexOf('const SHARDS = {'));
        const defined = [...source.slice(0, source.indexOf('\n};')).matchAll(/^ {2}(\d+): \[/gm)].map((m) => Number(m[1])).sort((a,b) => a-b);
        const run = job.steps.find((s) => typeof s.run === 'string' && expected.test(s.run.trim())).run.trim();
        const count = Number(expected.exec(run)[1]);
        if (!matrix || Object.keys(matrix).length !== 1 || !Array.isArray(matrix.shard) || JSON.stringify([...matrix.shard].sort((a,b) => a-b)) !== JSON.stringify(defined) || count !== defined.length) errors.push('invalid proof shard matrix');
      }
    }
  }
  const gate = jobs.test;
  if (!gate) return [...errors, 'missing test gate'];
  const needs = Array.isArray(gate.needs) ? gate.needs : [gate.needs];
  for (const id of carriers) if (!needs.includes(id)) errors.push(`test does not wait for ${id}`);
  if (gate.if !== '${{ always() }}') errors.push('test must always run');
  if (!Array.isArray(gate.steps) || gate.steps.length !== 1 || gate.steps[0].if || gate.steps[0]['continue-on-error'] || gate.steps[0].run !== gateCommand || gate.steps[0].env?.RESULTS !== '${{ toJSON(needs.*.result) }}') errors.push('test must fail on non-success dependencies');
  return errors;
}

const mutate = (fn) => { const doc = parse(workflow); fn(doc); return JSON.stringify(doc); };
test('workflow runs all test segments and gates on their results', () => {
  assert.deepEqual(problems(scripts, workflow), []);
});
test('missing and merely printed commands are rejected', () => {
  assert.ok(problems(scripts, mutate((d) => { delete d.jobs.proofs; })).length);
  assert.ok(problems(scripts, mutate((d) => { d.jobs.tracker.steps.at(-1).run = 'cat <<EOF\n- run: npm run test:tracker\nEOF'; })).length);
  assert.ok(problems({ ...scripts, test: scripts.test + ' && npm run test:mutation' }, workflow).length);
});
test('gate must await every carrier and run on failed or skipped dependencies', () => {
  assert.ok(problems(scripts, mutate((d) => { d.jobs.test.needs = ['static', 'tracker']; })).length);
  assert.ok(problems(scripts, mutate((d) => { delete d.jobs.test.if; })).length);
  const cmd = parse(workflow).jobs.test.steps[0].run;
  for (const [results, expected] of [[['success','success','success'], 0], [['success','failure','success'], 1], [['success','skipped','success'], 1], [[], 1]]) {
    const r = spawnSync('sh', ['-c', cmd], { env: { ...process.env, RESULTS: JSON.stringify(results) } });
    assert.equal(r.status, expected, JSON.stringify(results));
  }
});
test('proof matrix must execute every shard exactly once without modifiers', () => {
  assert.ok(problems(scripts, mutate((d) => { d.jobs.proofs.strategy.matrix.shard = [1,2,3]; })).length);
  assert.ok(problems(scripts, mutate((d) => { d.jobs.proofs.strategy.matrix.exclude = [{ shard: 4 }]; })).length);
  assert.ok(problems(scripts, workflow.replace('/4', '/5')).length);
});
test('shard selection ignores inherited environment and rejects an empty flag', () => {
  const selection = proofSource.slice(proofSource.indexOf('const SHARD = (() => {'), proofSource.indexOf('\nfunction shardOf'));
  const evaluate = (args, env) => spawnSync(process.execPath, ['-e', `const SHARD_COUNT=4; ${selection}; console.log(JSON.stringify(SHARD));`, ...args], { env: { ...process.env, ...env }, encoding: 'utf8' });
  assert.equal(evaluate([], { PROOF_SHARD: '1/4' }).stdout.trim(), 'null');
  assert.equal(evaluate(['--', '--shard', ''], {}).status, 2);
  assert.equal(evaluate(['--', '--shard', '2/4'], {}).stdout.trim(), '{"index":2,"count":4}');
});
