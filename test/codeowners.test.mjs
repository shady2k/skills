import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';

const guide = readFileSync(new URL(
  '../skills/backlog/setup-shady2k-skills/references/codeowners.md', import.meta.url), 'utf8');

function readPatterns(host) {
  const section = guide.split(`## ${host}`)[1]?.split('\n## ')[0];
  const template = section?.match(/```text\n([\s\S]*?)\n```/)?.[1];
  assert.ok(template, `missing ${host} template`);
  return template.split('\n').map(line => {
    const [pattern, owner, extra] = line.trim().split(/\s+/);
    assert.equal(owner, '@OWNER', line);
    assert.equal(extra, undefined, line);
    return pattern;
  });
}

test('CODEOWNERS templates cover nested paths, deleted and moved files, and their own rules', t => {
  const root = mkdtempSync(join(tmpdir(), 'skills-codeowners-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const git = (args, input) => execFileSync('git', args, {
    cwd: root,
    input,
    encoding: 'utf8',
    env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' },
  });
  const write = path => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), path);
  };
  const deleted = 'invariants/old.mjs';
  const movedFrom = 'invariants/archive/moved.mjs';
  const movedTo = 'docs/moved.mjs';
  git(['init', '-q', '--template=']);
  for (const path of [deleted, movedFrom]) write(path);
  git(['add', '.']);
  git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.test', 'commit', '-qm', 'base']);
  rmSync(join(root, deleted));
  mkdirSync(dirname(join(root, movedTo)), { recursive: true });
  renameSync(join(root, movedFrom), join(root, movedTo));
  git(['add', '-A']);
  const newTree = git(['write-tree']).trim();
  // Gitea uses this diff-tree form with rename detection off by default.
  const changed = git(['diff-tree', '--name-only', '--root', '--no-commit-id', '-r', '-z', 'HEAD', newTree])
    .split('\0').filter(Boolean);
  assert.deepEqual(changed.sort(), [deleted, movedFrom, movedTo].sort());

  const protectedOnBoth = [deleted, movedFrom, 'invariants/product/release.mjs',
    'fork-allowlist', 'checks/fixtures/bad-example.json'];
  const ordinary = [movedTo, 'src/index.js', 'docs/milestones/draft.md', 'docs/decisions/001-example.md', 'INVARIANTS.md', 'other/invariants/moved.mjs',
    'docs/milestones-old/draft.md', 'xgithooks/backlog-gate/config.json'];

  // The GitHub template uses the root-anchor and directory subset of gitignore.
  writeFileSync(join(root, '.gitignore'), readPatterns('GitHub').join('\n') + '\n');
  const githubProtected = [...protectedOnBoth, '.github/CODEOWNERS', '.github/workflows/subdir/check.yml'];
  const githubPaths = [...githubProtected, ...ordinary, '.github/workflows-old/check.yml', '.gitea/CODEOWNERS'];
  const ignored = git(['check-ignore', '--no-index', '-z', '--stdin'], githubPaths.join('\0') + '\0')
    .split('\0').filter(Boolean);
  assert.deepEqual(ignored, githubProtected);

  // Gitea 28.3.0 anchors the regex itself. JavaScript also supports the
  // anchors, character classes and dotall flag used by this template.
  const giteaPatterns = readPatterns('Gitea').map(pattern => pattern.startsWith('(?s)')
    ? new RegExp(`^${pattern.slice(4)}$`, 's')
    : new RegExp(`^${pattern}$`));
  const giteaProtected = [...protectedOnBoth, 'CODEOWNERS', 'docs/CODEOWNERS',
    '.gitea/CODEOWNERS', '.gitea/workflows/subdir/check.yml', 'invariants/two\nlines.mjs'];
  const giteaPaths = [...giteaProtected, ...ordinary, 'xgitea/CODEOWNERS',
    '.gitea/CODEOWNERS.bak', '.gitea/workflows-old/check.yml', '.github/CODEOWNERS'];
  assert.deepEqual(giteaPaths.filter(path => giteaPatterns.some(pattern => pattern.test(path))),
    giteaProtected);
});
