#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { lstatSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { parseArgs } from 'node:util';

const usage = `Usage: node migrate-setup.mjs --root <git-root> [--config <project-config>] [--apply]

Preview removal of identifiable legacy delivery wiring. Add --apply to
make the listed edits. Other commands, tracker data and history are kept.
Review any remaining wiring before reconnecting the project.

Example: node migrate-setup.mjs --root . --config .shady2k/config.json`;

const retiredKeys = [
  'findingBudget', 'agreementExempt', 'exemptTasks', 'timeRecordsExempt',
  'lostTrackerSnapshots', 'presentAreas', 'presentIgnores', 'presentChurnCommits',
  'strength', 'staleDays', 'holdDays', 'bulkCluster', 'codePaths',
];

const retiredNames = String.raw`(?:check-(?:commits|docs|present|product|adr-identifiers)\.mjs|commit-links(?:\.mjs)?|docs-gate(?:\.mjs)?|ci-backlog(?:\.sh)?|tracker-gate(?:\.sh)?)`;
const backlogDirectory = String.raw`(?:\.githooks/backlog-gate|scripts/backlog)`;
const installedDirectory = String.raw`(?:\.shady2k(?:/checks)?|${backlogDirectory})`;
const legacyRunner = String.raw`(?:\./)?(?:${installedDirectory}/${retiredNames}|${backlogDirectory}/check\.mjs|\.shady2k/checks/check\.mjs)`;
const runnerPattern = new RegExp(String.raw`^(?:(?:node|bash|sh)[ \t]+)?(?:"${legacyRunner}"|${legacyRunner})(?:[ \t]+(?:[\w./:@=+-]+|"\$[1-9]"|'[\w./:@= +\-]+'))*[ \t]*$`);
const legacyReference = new RegExp(String.raw`${legacyRunner}|${retiredNames}|${backlogDirectory}|\.shady2k(?:/checks)?/gate\.sh|Tracker-Snapshot|tracker-sync\.mjs|(?:tracker\.mjs|tracker-home\.sh|\.shady2k/push\.mjs)`);
const syncMarker = /^# shady2k tracker-sync (?:record: this line records the revision this hook just cut or landed|relink: this line puts a checkout back on the store when a branch left a folder there)$/;
const syncArgument = String.raw`(?:'[^'\r\n]*'|[\w./:@=+-]+)`;
const syncCommand = new RegExp(String.raw`^node ${syncArgument} (?:record (?:--hook )?--revision "\$\(git rev-parse HEAD\)" )?(?:relink )?--checkout "\$\(git rev-parse --show-toplevel\)" --state ${syncArgument} --recipe ${syncArgument} (?:>/dev/null 2>&1 )?\|\| true$`);

const sharedCheckOwnership = /^\/?\.shady2k\/checks(?:\/|\/\*\*)?$/;
const oldOwnership = new Set([
  '/docs/**', 'docs/**', '/docs/', 'docs/', '/docs/milestones/', 'docs/milestones/',
  '/docs/decisions/', 'docs/decisions/', '/INVARIANTS.md', 'INVARIANTS.md',
  '/.githooks/backlog-gate/', '/.githooks/backlog-gate/**', '.githooks/backlog-gate/',
  '/scripts/backlog/', '/scripts/backlog/**', 'scripts/backlog/',
  '(?s)docs/.+', '(?s)docs/milestones/.+', '(?s)docs/decisions/.+',
  '(?s)[.]githooks/backlog-gate/.+', '(?s)scripts/backlog/.+',
]);

function git(root, ...args) {
  const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr?.trim() || 'Git could not read the checkout');
  return result.stdout.trimEnd();
}

function within(path, root) {
  const rel = relative(root, path);
  return rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel);
}

function fileInfo(path) {
  try {
    return lstatSync(path);
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

function stripHook(text, warn) {
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  const content = line => line?.replace(/\r?\n$/, '') ?? '';
  const shell = /^#!.*(?:\/|\s)(?:sh|bash|dash|ksh|zsh)(?:\s|$)/.test(lines[0] ?? '');
  const markerLines = lines.map(content);
  const from = markerLines.indexOf('# backlog-gate-start');
  const to = markerLines.indexOf('# backlog-gate-end');
  if (from !== -1 || to !== -1) {
    // The legacy installer reserved these delimiters and replaced the
    // complete block on every upgrade. Do not edit malformed markers.
    const block = lines.slice(from + 1, to).join('');
    if (!shell || from < 1 || to <= from ||
        from !== markerLines.lastIndexOf('# backlog-gate-start') ||
        to !== markerLines.lastIndexOf('# backlog-gate-end') ||
        !legacyReference.test(block)) {
      warn('ambiguous managed hook block');
      return text;
    }
    const retained = lines.slice(0, from).concat(lines.slice(to + 1)).join('');
    return /^#![^\n]*\n\s*$/.test(retained) ? null : stripHook(retained, warn);
  }
  const nontrivial = lines.map(content).filter(line => line.trim() && !line.trimStart().startsWith('#'));
  // Match simple scripts and exact generated command pairs. Removing the only
  // instruction in an if/then block could otherwise leave invalid shell.
  const retained = lines.filter((line, index) => {
    const current = content(line);
    const next = content(lines[index + 1]);
    const previous = content(lines[index - 1]);
    const generatedNext = syncMarker.test(current) && /tracker-sync\.mjs/.test(next) && syncCommand.test(next);
    const generatedPrevious = syncMarker.test(previous) && /tracker-sync\.mjs/.test(current) && syncCommand.test(current);
    if (shell && (generatedNext || generatedPrevious || (runnerPattern.test(current) &&
        nontrivial.every(command => runnerPattern.test(command) || /^(?:exit 0|set -e)$/.test(command) ||
          /^(?:node|npm|pnpm|yarn|bash|sh) [\w /.:@=+-]+$/.test(command))))) return false;
    if (legacyReference.test(current)) warn('ambiguous hook content');
    return true;
  }).join('');
  return retained !== text && /^#![^\n]*\n[\s]*$/.test(retained) ? null : retained;
}

function stripJobs(text, otherWorkflows, warn) {
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  const jobs = lines.findIndex(line => /^jobs:[ \t]*(?:#.*)?\r?\n$/.test(line));
  if (jobs < 0) {
    if (legacyReference.test(text)) warn('workflow structure');
    return text;
  }
  const afterJobs = lines.findIndex((line, index) => index > jobs && /^[^ \t#\r\n]/.test(line));
  const limit = afterJobs === -1 ? lines.length : afterJobs;
  const headers = [];
  for (let index = jobs + 1; index < limit; index++) {
    const match = /^  ([\w-]+):[ \t]*\r?\n$/.exec(lines[index]);
    if (match) headers.push({ name: match[1], start: index });
  }
  if (!headers.length && legacyReference.test(text)) warn('workflow job structure');
  let changed = false;
  for (let index = headers.length - 1; index >= 0; index--) {
    const { name, start } = headers[index];
    const end = headers[index + 1]?.start ?? limit;
    const block = lines.slice(start, end);
    if (!legacyReference.test(block.join(''))) continue;
    const runs = block.filter(line => /^      - run: /.test(line));
    const references = (lines.slice(0, start).concat(lines.slice(end)).join('') + '\n' + otherWorkflows)
      .replace(/^\s*#.*$/gm, '');
    const isolated = /^(?:ci-backlog|docs-gate|tracker-gate|documents|product-documents)$/.test(name)
      && runs.length === 1 && runnerPattern.test(runs[0].trim().slice(7).replace(/"\$\{\{ github\.sha \}\}"/g, 'REVISION'))
      && block.slice(1).every(line => /^(?:[ \t]*(?:#.*)?|    (?:name: [\w -]+|runs-on: [\w.-]+|steps:)|      - uses: actions\/(?:checkout|setup-node)@v[0-9]+|        with:|          node-version: (?:[0-9]+|'[0-9]+'|"[0-9]+")|      - run: .+)\r?\n?$/.test(line))
      && !new RegExp(String.raw`\b${name}\b`).test(references);
    if (isolated) {
      lines.fill('', start, end);
      changed = true;
    } else {
      warn(`workflow job ${name}`);
    }
  }
  if (!changed) return text;
  if (lines.slice(jobs + 1, limit).every(line => !line.trim() || line.trimStart().startsWith('#'))) {
    const plainWorkflow = lines.slice(0, jobs).every(line =>
      /^(?:[ \t]*(?:#.*)?|name: [\w -]+|on:(?: (?:push|pull_request))?|concurrency:|  (?:push|pull_request):|  (?:group|cancel-in-progress): [^\r\n]+)\r?\n?$/.test(line));
    if (plainWorkflow && afterJobs === -1) return null;
    warn('workflow would have no jobs');
    return text;
  }
  return lines.join('');
}

function replaceFile(path, content) {
  const scratch = mkdtempSync(join(dirname(path), '.setup-migration-'));
  try {
    const temp = join(scratch, basename(path));
    writeFileSync(temp, content, { mode: lstatSync(path).mode & 0o777 });
    renameSync(temp, path);
  } finally {
    rmSync(scratch, { force: true, recursive: true });
  }
}

function migrate(root, config, apply) {
  const concerns = new Set();
  const edits = [];
  const gitDir = resolve(root, git(root, 'rev-parse', '--git-common-dir'));
  const worktreeGitDir = resolve(root, git(root, 'rev-parse', '--git-dir'));
  const allowed = [root, gitDir, worktreeGitDir];
  const display = path => relative(root, path);
  function read(path) {
    const stat = fileInfo(path);
    if (!stat) return null;
    if (!stat.isFile() || !allowed.some(base => within(realpathSync(path), realpathSync(base)))) {
      concerns.add(`${display(path)}: link, external path or nonregular file`);
      return null;
    }
    const bytes = readFileSync(path);
    const text = bytes.toString('utf8');
    if (!Buffer.from(text).equals(bytes)) {
      concerns.add(`${display(path)}: non-UTF-8 content`);
      return null;
    }
    return text;
  }
  function plan(path, transform) {
    const text = read(path);
    if (text === null) return;
    const replacement = transform(text, why => concerns.add(`${display(path)}: ${why}`));
    if (replacement !== text) edits.push({ path, text, replacement });
  }

  if (config) {
    const path = resolve(root, config);
    if (!within(path, root)) throw new Error('project config must be inside the checkout');
    if (!fileInfo(path)) throw new Error(`project config does not exist: ${config}`);
    plan(path, (text, warn) => {
      let value;
      try {
        value = JSON.parse(text);
      } catch {
        warn('project config is not plain JSON');
        return text;
      }
      if (value === null || Array.isArray(value) || typeof value !== 'object') {
        warn('project config is not a JSON object');
        return text;
      }
      const keys = retiredKeys.filter(key => Object.hasOwn(value, key));
      if (!keys.length) return text;
      for (const key of keys) delete value[key];
      const eol = text.includes('\r\n') ? '\r\n' : '\n';
      return (JSON.stringify(value, null, 2) + '\n').replaceAll('\n', eol);
    });
  }

  const hooks = new Set([resolve(root, git(root, 'rev-parse', '--git-path', 'hooks')), join(gitDir, 'hooks')]);
  const projectHooks = join(root, '.githooks');
  if (fileInfo(projectHooks)?.isDirectory()) hooks.add(projectHooks);
  for (const dir of hooks) {
    for (const name of ['pre-commit', 'pre-merge-commit', 'commit-msg', 'pre-push', 'post-commit', 'post-merge', 'post-checkout']) {
      plan(join(dir, name), stripHook);
    }
  }

  for (const ownership of ['CODEOWNERS', 'docs/CODEOWNERS', '.github/CODEOWNERS', '.gitea/CODEOWNERS']) {
    plan(join(root, ownership), (text, warn) => text.replace(/^[^\S\n]*([^\s#]+)[^\n]*(?:\n|$)/gm, (line, pattern) => {
      if (oldOwnership.has(pattern)) return '';
      if (legacyReference.test(pattern) || sharedCheckOwnership.test(pattern) || /^(?:\(\?s\))?\/?(?:docs\/|INVARIANTS[.])/.test(pattern) && pattern !== 'docs/CODEOWNERS' && pattern !== '/docs/CODEOWNERS') {
        warn(`ownership pattern ${pattern}`);
      }
      return line;
    }));
  }

  for (const host of ['.github', '.gitea']) {
    const dir = join(root, host, 'workflows');
    if (!fileInfo(dir)) continue;
    if (!within(realpathSync(dir), root)) {
      concerns.add(`${display(dir)}: external workflow directory`);
      continue;
    }
    const workflows = readdirSync(dir).filter(file => /\.ya?ml$/.test(file)).sort().map(file => join(dir, file));
    const texts = new Map(workflows.map(path => [path, read(path)]));
    for (const [path, text] of texts) {
      if (text === null) continue;
      const others = [...texts].filter(([file]) => file !== path).map(([file, value]) => basename(file) + '\n' + value).join('\n');
      plan(path, (input, warn) => stripJobs(input, others, warn));
    }
  }

  for (const { path, text, replacement } of edits) {
    if (apply) {
      if (read(path) !== text) throw new Error(`${display(path)} changed after planning; rerun the migration`);
      if (replacement === null) unlinkSync(path);
      else replaceFile(path, replacement);
    }
    process.stdout.write(`${apply ? 'Updated' : 'Would update'} ${display(path)}\n`);
  }
  for (const issue of concerns) process.stderr.write(`Review and retain until identified: ${issue}\n`);
}

try {
  const { values } = parseArgs({ options: {
    help: { type: 'boolean', short: 'h' },
    root: { type: 'string' },
    config: { type: 'string' },
    apply: { type: 'boolean' },
  } });
  if (values.help) {
    console.log(usage);
  } else {
    if (!values.root) throw new Error('specify --root');
    const root = realpathSync(values.root);
    if (realpathSync(git(root, 'rev-parse', '--show-toplevel')) !== root) {
      throw new Error('--root must name the root of the Git checkout');
    }
    migrate(root, values.config, values.apply);
  }
} catch (error) {
  console.error(`${error.message}\n\n${usage}`);
  process.exitCode = 2;
}
