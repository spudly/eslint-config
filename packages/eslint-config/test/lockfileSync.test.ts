import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {URL} from 'node:url';

import {satisfies} from 'semver';

import {test} from './nodeTest.ts';

// Lockfile-sync guard (issue #34, sibling of eciperay #445): a
// Dependabot-style bump can raise a manifest spec while the lockfile
// keeps a stale resolved version, and nothing else in CI notices.
// For every direct dependency, the version locked in
// package-lock.json must satisfy the spec declared in package.json.
// Range semantics come from the `semver` package itself (the parser
// npm uses), so prereleases, partial bounds, and hyphen ranges all
// behave exactly as npm would treat them.

type Manifest = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};
type Lockfile = {packages?: Record<string, {version?: string}>};

function readJson(relativePath: string): unknown {
  return JSON.parse(
    readFileSync(new URL(relativePath, import.meta.url), 'utf8'),
  );
}

test('semver range semantics used by the lockfile check', () => {
  assert.equal(satisfies('4.5.0', '4.5.0'), true);
  assert.equal(satisfies('4.5.1', '4.5.0'), false);
  assert.equal(satisfies('5.28.8', '^5.28.8'), true);
  assert.equal(satisfies('6.0.0', '^5.28.8'), false);
  assert.equal(satisfies('0.2.5', '^0.2.3'), true);
  assert.equal(satisfies('0.3.0', '^0.2.3'), false);
  assert.equal(satisfies('0.0.5', '^0.0'), true);
  assert.equal(satisfies('0.1.0', '^0.0'), false);
  assert.equal(satisfies('1.2.9', '~1.2.3'), true);
  assert.equal(satisfies('1.3.0', '~1.2.3'), false);
  assert.equal(satisfies('10.13.0', '^10.12.0'), true);
  assert.equal(satisfies('9.9.9', '>=8.0.0 <11.0.0'), true);
  assert.equal(satisfies('11.0.0', '>=8.0.0 <11.0.0'), false);
  assert.equal(satisfies('1.2.3-beta.1', '1.2.3-beta.1'), true);
  assert.equal(satisfies('1.2.0', '^1.2.3-beta.1'), false);
  assert.equal(satisfies('1.2.3+build.1', '1.2.3'), true);
  assert.equal(satisfies('1.3.0', '>1.2'), true);
  assert.equal(satisfies('1.2.1', '>1.2'), false);
  assert.equal(satisfies('1.2.1', '<=1.2'), true);
  assert.equal(satisfies('1.5.0', '1.2.3 - 2.3.4'), true);
  assert.equal(satisfies('2.3.5', '1.2.3 - 2.3.4'), false);
});

// npm alias specs ("npm:@typescript/typescript6@^6.0.2",
// "npm:typescript@^7.0.2" — the side-by-side TS6/TS7 shape, issue #67)
// lock the aliased package's version under the alias's local name;
// the range to satisfy is the part after the target package's '@'.
function rangeOf(spec: string) {
  if (!spec.startsWith('npm:')) return spec;
  const target = spec.slice('npm:'.length);
  const at = target.lastIndexOf('@');
  return at > 0 ? target.slice(at + 1) : spec;
}

function staleEntries(manifest: Manifest, lockfile: Lockfile) {
  // Each section is checked separately: a package declared in both
  // must satisfy both specs, never just the later section's.
  const declarations = [
    ...Object.entries(manifest.dependencies ?? {}),
    ...Object.entries(manifest.devDependencies ?? {}),
  ];
  const stale: string[] = [];
  for (const [name, spec] of declarations) {
    // npm workspaces hoist most packages to the root node_modules, but a
    // conflicting version can be nested under this package instead, so
    // either locked location satisfies the check.
    const locked =
      lockfile.packages?.[`node_modules/${name}`]?.version ??
      lockfile.packages?.[`packages/eslint-config/node_modules/${name}`]
        ?.version;
    if (!locked) {
      stale.push(`${name}: spec "${spec}" has no locked entry`);
    } else if (!satisfies(locked, rangeOf(spec))) {
      stale.push(`${name}: locked ${locked} does not satisfy "${spec}"`);
    }
  }
  return stale;
}

test('the checker unwraps npm: alias specs (side-by-side shape)', () => {
  const manifest: Manifest = {
    devDependencies: {
      typescript: 'npm:@typescript/typescript6@^6.0.2',
      typescript7: 'npm:typescript@^7.0.2',
    },
  };
  const lockfile: Lockfile = {
    packages: {
      'node_modules/typescript': {version: '6.0.2'},
      'node_modules/typescript7': {version: '7.0.2'},
    },
  };
  assert.deepEqual(staleEntries(manifest, lockfile), []);
  (lockfile.packages ??= {})['node_modules/typescript'] = {version: '5.9.3'};
  assert.deepEqual(staleEntries(manifest, lockfile), [
    'typescript: locked 5.9.3 does not satisfy "npm:@typescript/typescript6@^6.0.2"',
  ]);
});

test('the checker reports missing and out-of-range locked entries', () => {
  const manifest: Manifest = {dependencies: {foo: '^1.0.0', bar: '^2.0.0'}};
  const lockfile: Lockfile = {
    packages: {'node_modules/foo': {version: '1.0.0'}},
  };
  assert.deepEqual(staleEntries(manifest, lockfile), [
    'bar: spec "^2.0.0" has no locked entry',
  ]);
  (lockfile.packages ??= {})['node_modules/bar'] = {version: '1.5.0'};
  assert.deepEqual(staleEntries(manifest, lockfile), [
    'bar: locked 1.5.0 does not satisfy "^2.0.0"',
  ]);
  (lockfile.packages ??= {})['node_modules/bar'] = {version: '2.1.0'};
  assert.deepEqual(staleEntries(manifest, lockfile), []);
  const devManifest: Manifest = {devDependencies: {bar: '^2.0.0'}};
  const devLockfile: Lockfile = {
    packages: {'node_modules/bar': {version: '1.5.0'}},
  };
  assert.deepEqual(staleEntries(devManifest, devLockfile), [
    'bar: locked 1.5.0 does not satisfy "^2.0.0"',
  ]);
  const bothManifest: Manifest = {
    dependencies: {bar: '^2.0.0'},
    devDependencies: {bar: '^1.0.0'},
  };
  const bothLockfile: Lockfile = {
    packages: {'node_modules/bar': {version: '1.5.0'}},
  };
  assert.deepEqual(staleEntries(bothManifest, bothLockfile), [
    'bar: locked 1.5.0 does not satisfy "^2.0.0"',
  ]);
});

test('every direct dependency locked version satisfies its spec', () => {
  const manifest = readJson('../package.json') as Manifest;
  // The lockfile lives at the monorepo root, above this package.
  const lockfile = readJson('../../../package-lock.json') as Lockfile;
  assert.deepEqual(staleEntries(manifest, lockfile), []);
});
