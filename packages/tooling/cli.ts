#!/usr/bin/env node
/**
 * spudly-tooling CLI (issue #49, tranche 3).
 * - `affected-tests [--staged] [files...]` — print the colocated
 *   test files affected by the changed files, one per line.
 * - `actionlint [files...]` — lint the workflow files among the
 *   given (or staged) files; warn and succeed if actionlint is
 *   not installed, so a hook never blocks on a missing binary.
 * - `check-drift [root]` — verify the common check contract.
 * - `check-new-warnings [--base <ref>]` — see the case below.
 */
import {spawnSync} from 'node:child_process';

import {
  actionlintInvocation,
  checkDriftForRepo,
  findAffectedTests,
  findNewWarnings,
  formatNewWarning,
  parseAddedLines,
  parseEslintResults,
} from './index.js';

function git(args: string[]): string[] {
  const result = spawnSync('git', args, {encoding: 'utf8'});
  return result.status === 0 ? result.stdout.split('\n').filter(Boolean) : [];
}

function gitText(args: string[]): string | null {
  const result = spawnSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
  });
  return result.status === 0 ? result.stdout : null;
}

const [command, ...rest] = process.argv.slice(2);
const staged = rest.includes('--staged');
const files = rest.filter(arg => !arg.startsWith('--'));
const changedFiles =
  files.length > 0
    ? files
    : staged
      ? git(['diff', '--cached', '--name-only'])
      : [];

switch (command) {
  case 'affected-tests': {
    const existingFiles = git(['ls-files']);
    for (const testFile of findAffectedTests(changedFiles, existingFiles)) {
      console.log(testFile);
    }

    break;
  }
  case 'actionlint': {
    const invocation = actionlintInvocation(changedFiles);
    if (invocation) {
      const result = spawnSync(invocation.command, invocation.args, {
        stdio: 'inherit',
      });
      const spawnError = result.error;
      const errorCode =
        spawnError &&
        'code' in spawnError &&
        typeof spawnError.code === 'string'
          ? spawnError.code
          : undefined;
      if (errorCode === 'ENOENT') {
        console.warn(
          'actionlint is not installed; skipping the workflow lint stage.',
        );
      } else {
        process.exit(result.status ?? 1);
      }
    }

    break;
  }
  case 'check-drift': {
    const missing = checkDriftForRepo(files[0] ?? process.cwd());
    if (missing.length > 0) {
      console.error(`Standards drift: missing ${missing.join('; ')}.`);
      process.exit(1);
    }
    console.log('No standards drift: the common check contract is present.');

    break;
  }
  // check-new-warnings (issue #138): run ESLint with the JSON
  // formatter and fail on any warning that falls on a line the
  // diff against the PR's merge base added or changed; warnings
  // on untouched lines are ignored. The base ref defaults to
  // $GITHUB_BASE_REF's origin branch, else origin/main.
  case 'check-new-warnings': {
    const baseIndex = rest.indexOf('--base');
    const baseRef =
      (baseIndex === -1 ? undefined : rest[baseIndex + 1]) ??
      (process.env.GITHUB_BASE_REF
        ? `origin/${process.env.GITHUB_BASE_REF}`
        : 'origin/main');
    const mergeBase = gitText(['merge-base', baseRef, 'HEAD'])?.trim();
    const diff = mergeBase ? gitText(['diff', mergeBase, 'HEAD']) : null;
    if (!mergeBase || diff === null) {
      console.error(
        `check-new-warnings: could not diff HEAD against ${baseRef} (no merge base, or git diff failed).`,
      );
      process.exitCode = 2;
      break;
    }
    const eslint = spawnSync('npx', ['eslint', '.', '--format', 'json'], {
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
    });
    // ESLint exits 1 when it reports errors; its JSON is still the
    // input this gate needs. Anything above 1 is a failed run.
    if (eslint.error || eslint.status === null || eslint.status > 1) {
      console.error(
        `check-new-warnings: ESLint failed to run (${eslint.error?.message ?? `exit ${eslint.status}`}).`,
      );
      if (eslint.stderr) {
        console.error(eslint.stderr);
      }
      process.exitCode = 2;
      break;
    }
    const hits = findNewWarnings(
      parseEslintResults(eslint.stdout),
      parseAddedLines(diff),
      process.cwd(),
    );
    if (hits.length > 0) {
      console.error('New ESLint warnings on changed lines:');
      for (const hit of hits) {
        console.error(formatNewWarning(hit));
      }
      process.exitCode = 1;
    } else {
      console.log('No new ESLint warnings on changed lines.');
    }

    break;
  }
  default: {
    console.error(
      'Usage: spudly-tooling <affected-tests|actionlint|check-drift|check-new-warnings> [--staged] [files...]',
    );
    process.exit(2);
  }
}
