#!/usr/bin/env node
/**
 * runTests — the `npm test` entry point: no build step for tests;
 * tsx runs them straight from test/*.test.ts source.
 *
 * A local run passes --test-concurrency=2 because the node --test
 * default oversubscribes constrained environments; CI keeps its
 * default parallelism. Test selection, tsx invocation, and exit-code
 * details: see the eslint-config package's docs/config-rationale.md,
 * "Test-runner scripts" (the rationale is shared across packages).
 */
import {spawnSync} from 'node:child_process';
import {existsSync, readdirSync} from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Test files live in test/ and colocated beside their module at the
// package root (the spudly/require-colocated-files convention).
const byName = (a: string, b: string): number => a.localeCompare(b);
const testFiles = [
  ...readdirSync(root)
    .filter(name => name.endsWith('.test.ts'))
    .sort(byName),
  ...readdirSync(path.join(root, 'test'))
    .filter(name => name.endsWith('.test.ts'))
    .sort(byName)
    .map(name => path.join('test', name)),
].sort(byName);
if (testFiles.length === 0) {
  process.stderr.write('runTests: no test/*.test.ts files found.\n');
  process.exit(1);
}

// tsx is a devDependency of this package, but npm workspaces hoist it
// to the monorepo root's node_modules, so walk up from this package
// until a node_modules/tsx is found instead of assuming it is local.
function findTsxCli(start: string): string {
  for (let dir = start; ; dir = path.dirname(dir)) {
    const candidate = path.join(dir, 'node_modules', 'tsx', 'dist', 'cli.mjs');
    if (existsSync(candidate)) return candidate;
    if (path.dirname(dir) === dir) break;
  }
  throw new Error(
    `runTests: could not locate tsx (node_modules/tsx/dist/cli.mjs) at or above ${
      start
    }`,
  );
}
const tsxCli = findTsxCli(root);
const args = [tsxCli, '--test'];
if (!process.env.CI) args.push('--test-concurrency=2');
args.push(...testFiles);
const result = spawnSync(process.execPath, args, {cwd: root, stdio: 'inherit'});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
