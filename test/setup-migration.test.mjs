import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const migration = fileURLToPath(new URL('../skills/backlog/setup-shady2k-skills/migrate-setup.mjs', import.meta.url));

function repository(t) {
  const root = mkdtempSync(join(tmpdir(), 'setup-migration-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const run = (command, args, ok = 0) => {
    const result = spawnSync(command, args, {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' },
    });
    assert.equal(result.status, ok, result.error?.message || result.stderr);
    return result;
  };
  const git = (...args) => run('git', args).stdout.trim();
  const setup = (...args) => run(process.execPath, [migration, '--root', root, ...args]);
  const write = (path, text, mode) => {
    const file = join(root, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text, { mode });
  };
  const read = path => readFileSync(join(root, path), 'utf8');
  git('init', '-q', '--template=');
  git('config', 'user.name', 'Fixture');
  git('config', 'user.email', 'fixture@example.test');
  return { root, git, setup, write, read };
}

test('migration on a fresh Git project creates no delivery wiring', t => {
  const { git, setup, root } = repository(t);
  git('commit', '--allow-empty', '-qm', 'Initial revision');
  const result = setup('--apply');
  assert.equal(result.stdout + result.stderr, '');
  for (const path of ['.git/hooks/pre-commit', '.git/hooks/commit-msg',
    '.git/hooks/pre-push', '.git/hooks/post-commit', '.github', '.gitea', 'CODEOWNERS']) {
    assert.equal(existsSync(join(root, path)), false);
  }
  assert.equal(git('status', '--short'), '');
});

test('migration removes a tracked pre-push hook before the clone is connected', t => {
  const { root, git, setup, write, read } = repository(t);
  const legacy = '.githooks/backlog-gate/check.mjs';
  const hook = '.githooks/pre-push';
  const kept = '#!/bin/sh\nset -e\nnode checks/static.mjs\n';
  write(legacy, "console.error('Legacy pre-push blocked this push'); process.exitCode = 1;\n");
  write('checks/static.mjs', 'process.exitCode = 0;\n');
  write(hook, `#!/bin/sh\nset -e\nnode ${legacy}\nnode checks/static.mjs\n`, 0o755);
  git('add', '.');
  git('commit', '-qm', 'Track the old hook');
  const remote = mkdtempSync(join(tmpdir(), 'setup-tracked-hook-remote-'));
  t.after(() => rmSync(remote, { recursive: true, force: true }));
  git('init', '--bare', '-q', '--template=', remote);
  git('config', 'core.hooksPath', '.githooks');
  const blocked = spawnSync('git', ['push', remote, 'HEAD:refs/heads/main'], { cwd: root, encoding: 'utf8' });
  assert.equal(blocked.status, 1);
  assert.match(blocked.stderr, /Legacy pre-push blocked this push/);
  git('config', '--unset', 'core.hooksPath');

  assert.equal(git('rev-parse', '--git-path', 'hooks'), '.git/hooks');
  const result = setup('--apply');
  assert.match(result.stdout, /Updated \.githooks\/pre-push/);
  assert.equal(result.stderr, '');
  assert.equal(read(hook), kept);
  assert.equal(setup('--apply').stdout, '');
  git('config', 'core.hooksPath', '.githooks');
  git('push', remote, 'HEAD:refs/heads/main');
});

test('migration frees commits and pushes and keeps executable checks, tracker data and history', t => {
  const { root, git, setup, write, read } = repository(t);
  const config = '.shady2k/config.json';
  const owners = '/checks/ @owner\n/invariants/ @owner\n/.github/workflows/ @owner\n/.github/CODEOWNERS @owner\n';
  const tracker = '{"id":"test-1","status":"in_progress"}\n';
  const snapshot = '{"revision":"older","items":[]}\n';
  const hook = '#!/bin/sh\nset -e\nnode checks/static.mjs\n';
  const workflow = 'name: CI\non:\n  pull_request:\njobs:\n  product:\n    runs-on: ubuntu-latest\n    steps:\n      - run: node checks/static.mjs\n';
  const legacyJob = '  ci-backlog:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: node .shady2k/checks/check.mjs\n';
  write(config, '{"findingBudget":3,"strength":"block-new","staleDays":14,"holdDays":2,"bulkCluster":25,"codePaths":["src/"],"currentMilestone":"alpha","local":{"findingBudget":9}}\n');
  write('.github/CODEOWNERS', '/docs/** @owner\n/INVARIANTS.md @owner\n/.githooks/backlog-gate/ @owner\n' + owners);
  write('.github/workflows/ci.yml', workflow + legacyJob);
  write('.github/workflows/documents.yml', [
    'name: Documents', 'on: push', 'concurrency:', '  group: ${{ github.workflow }}',
    '  cancel-in-progress: true', 'jobs:', '  product-documents:',
    '    runs-on: ubuntu-latest', '    steps:', '      - uses: actions/setup-node@v7',
    '        with:', "          node-version: '22'",
    '      - run: node .shady2k/checks/check-product.mjs --rev "${{ github.sha }}"', '',
  ].join('\n'));
  write('tracker/issues.jsonl', tracker);
  write('tracker/snapshots/old.json', snapshot);
  write('checks/static.mjs', "import { existsSync } from 'node:fs';\nif (existsSync('invalid')) { console.error('Remove the forbidden file invalid'); process.exitCode = 1; }\n");
  write('.shady2k/checks/check.mjs', "console.error('No claim on test-1'); process.exitCode = 1;\n");
  write('.shady2k/checks/check-docs.mjs', "console.error('Missing document'); process.exitCode = 1;\n");
  git('add', '.');
  git('commit', '-qm', 'Old installation');
  const baseline = git('rev-parse', 'HEAD');
  write('.git/hooks/pre-commit', '#!/bin/sh\nset -e\nnode .shady2k/checks/check-docs.mjs\nnode checks/static.mjs\n', 0o755);
  write('.git/hooks/commit-msg', '#!/bin/sh\nnode .shady2k/checks/check-commits.mjs "$1"\n', 0o755);
  write('.git/hooks/pre-push', [
    '#!/bin/sh', '# backlog-gate-start',
    'if ! node .shady2k/checks/check.mjs; then exit 1; fi', '# backlog-gate-end', '',
  ].join('\n'), 0o755);
  write('.git/hooks/post-commit', '#!/bin/sh\n# shady2k tracker-sync record: this line records the revision this hook just cut or landed\n' +
    'node /old/tracker-sync.mjs record --hook --revision "$(git rev-parse HEAD)" --checkout "$(git rev-parse --show-toplevel)" --state /store --recipe /recipe >/dev/null 2>&1 || true\n', 0o755);
  const blockedCommit = spawnSync('git', ['commit', '--allow-empty', '-qm', 'Before migration'], { cwd: root, encoding: 'utf8' });
  assert.equal(blockedCommit.status, 1);
  assert.match(blockedCommit.stderr, /Missing document/);
  const remote = mkdtempSync(join(tmpdir(), 'setup-migration-remote-'));
  t.after(() => rmSync(remote, { recursive: true, force: true }));
  git('init', '--bare', '-q', '--template=', remote);
  const blockedPush = spawnSync('git', ['push', remote, 'HEAD:refs/heads/main'], { cwd: root, encoding: 'utf8' });
  assert.equal(blockedPush.status, 1);
  assert.match(blockedPush.stderr, /No claim on test-1/);
  assert.match(setup('--config', config).stdout, /Would update/);
  assert.equal(git('status', '--short'), '');

  const applied = setup('--config', config, '--apply');
  assert.equal(applied.stderr, '');
  assert.equal(read('.git/hooks/pre-commit'), hook);
  for (const name of ['commit-msg', 'pre-push', 'post-commit']) {
    assert.equal(existsSync(join(root, '.git/hooks', name)), false);
  }
  assert.equal(read('.github/workflows/ci.yml'), workflow);
  assert.equal(existsSync(join(root, '.github/workflows/documents.yml')), false);
  assert.equal(read('.github/CODEOWNERS'), owners);
  assert.deepEqual(JSON.parse(read(config)), { currentMilestone: 'alpha', local: { findingBudget: 9 } });
  assert.equal(read('tracker/issues.jsonl'), tracker);
  assert.equal(read('tracker/snapshots/old.json'), snapshot);

  const stagedDiff = git('diff', 'HEAD');
  const second = setup('--config', config, '--apply');
  assert.equal(second.stdout + second.stderr, '');
  assert.equal(git('diff', 'HEAD'), stagedDiff);

  write('invalid', '');
  const violation = spawnSync('git', ['commit', '--allow-empty', '-qm', 'Violation'], { cwd: root, encoding: 'utf8' });
  assert.equal(violation.status, 1);
  assert.match(violation.stderr, /Remove the forbidden file invalid/);
  rmSync(join(root, 'invalid'));
  git('add', '.');
  git('commit', '-qm', 'Migrate old installation');
  assert.equal(git('rev-parse', 'HEAD^'), baseline);

  git('push', remote, 'HEAD:refs/heads/main');
});

test('migration names ambiguous hooks, symlinks and dependent or shared CI jobs without changing them', t => {
  const { root, git, setup, write, read } = repository(t);
  const shell = '#!/bin/sh\nif test -f .shady2k/checks/docs-gate.mjs; then\nnode .shady2k/checks/docs-gate.mjs\nfi\n';
  const ci = 'name: CI\non: pull_request\njobs:\n  docs-gate:\n    runs-on: ubuntu-latest\n    steps:\n      - run: node .shady2k/checks/docs-gate.mjs\n  product:\n    needs: docs-gate\n    runs-on: ubuntu-latest\n    steps:\n      - run: npm test\n';
  git('config', 'core.hooksPath', 'hooks');
  write('hooks/pre-commit', shell, 0o755);
  symlinkSync('pre-commit', join(root, 'hooks/pre-push'));
  write('.github/workflows/ci.yml', ci);
  const result = setup('--apply');
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /hooks\/pre-commit: ambiguous/);
  assert.match(result.stderr, /hooks\/pre-push: link/);
  assert.match(result.stderr, /workflow job docs-gate/);
  assert.equal(read('hooks/pre-commit'), shell);
  assert.equal(read('.github/workflows/ci.yml'), ci);
});

test('migration reports legacy wrapper references and shared ownership without editing them', t => {
  const { setup, write, read } = repository(t);
  const first = '#!/bin/sh\n.shady2k/gate.sh\n';
  const second = '#!/bin/sh\nbash .shady2k/checks/gate.sh\n';
  const ownership = '/.shady2k/checks/ @owner\n';
  write('.githooks/pre-commit', first, 0o755);
  write('.githooks/pre-push', second, 0o755);
  write('CODEOWNERS', ownership);

  const result = setup('--apply');
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /\.githooks\/pre-commit: ambiguous hook content/);
  assert.match(result.stderr, /\.githooks\/pre-push: ambiguous hook content/);
  assert.match(result.stderr, /CODEOWNERS: ownership pattern \/\.shady2k\/checks\//);
  assert.equal(read('.githooks/pre-commit'), first);
  assert.equal(read('.githooks/pre-push'), second);
  assert.equal(read('CODEOWNERS'), ownership);
});

test('a base-pinned product check still refuses bad behaviour after a candidate replaces its checks', t => {
  const { root, git, write } = repository(t);
  // The trusted runner reads candidate input as data. This fixture models
  // separate checkouts. Authenticating the required status is the host's job.
  const gate = `import { readFileSync } from 'node:fs';
const policy = JSON.parse(process.argv[3]);
const actual = readFileSync(process.argv[2], 'utf8').trim();
if (actual !== policy.expected) {
  console.error('Restore the expected product response.');
  process.exitCode = 1;
}
`;
  write('invariants/response.mjs', gate);
  write('checks/policy.json', '{"expected":"accept"}\n');
  write('response.txt', 'accept\n');
  write('.github/workflows/product.yml', 'name: Product response\n');
  git('add', '.');
  git('commit', '-qm', 'Protect the accepted response');
  const originalBase = git('rev-parse', 'HEAD');
  const trusted = mkdtempSync(join(tmpdir(), 'setup-trusted-policy-'));
  t.after(() => rmSync(trusted, { recursive: true, force: true }));
  const verifier = join(trusted, 'response.mjs');
  const response = join(trusted, 'response.txt');
  const check = (base, candidate) => {
    const merge = git('merge-tree', '--write-tree', base, candidate);
    writeFileSync(verifier, git('show', `${base}:invariants/response.mjs`));
    writeFileSync(response, git('show', `${merge}:response.txt`));
    const policy = git('show', `${base}:checks/policy.json`);
    return spawnSync(process.execPath, [verifier, response, policy], { encoding: 'utf8' });
  };
  const valid = check(originalBase, originalBase);
  assert.equal(valid.status, 0);
  assert.equal(valid.stdout + valid.stderr, '');

  write('response.txt', 'reject\n');
  write('invariants/response.mjs', 'process.exit(0);\n');
  write('checks/policy.json', '{"expected":"reject"}\n');
  write('.github/workflows/product.yml', 'name: Candidate verdict\n');
  git('add', '.');
  git('commit', '-qm', 'Change product response and candidate policy');
  const candidate = git('rev-parse', 'HEAD');

  git('switch', '-qc', 'target', originalBase);
  write('base-only.txt', 'The target moved.\n');
  git('add', '.');
  git('commit', '-qm', 'Advance target branch');
  const currentBase = git('rev-parse', 'HEAD');
  assert.notEqual(currentBase, originalBase);
  assert.notEqual(git('merge-tree', '--write-tree', currentBase, candidate),
    git('merge-tree', '--write-tree', originalBase, candidate));

  const rejected = check(currentBase, candidate);
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /Restore the expected product response/);
});
