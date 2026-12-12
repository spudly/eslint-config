import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {URL} from 'node:url';

import {ESLint} from 'eslint';
import type {Linter} from 'eslint';

import {test} from './nodeTest.ts';

// Consumer smoke (issue #3, Option A, airbnb requires.js style): every
// public export — the root and each subpath in package.json — loads
// cleanly under ESLint 10 in this package's own environment. The list
// below is explicit on purpose: a new export costs exactly one line
// here, and the coverage test fails if the list and package.json
// drift apart. reactPending is included: it loads here (this package
// pins TypeScript ^5.9); asserting that it stays unloadable under
// TypeScript 7 is the TS7 consumer fixture's job, not this smoke's.
const EXPORTS = {
  '.': '../dist/index.js',
  './base': '../dist/base.js',
  './coverage-ignore': '../dist/coverage-ignore.js',
  './jest': '../dist/jest.js',
  './node': '../dist/node.js',
  './no-classname-outside-components':
    '../dist/no-classname-outside-components.js',
  './no-direct-stacks': '../dist/no-direct-stacks.js',
  './no-margin-spacing': '../dist/no-margin-spacing.js',
  './no-page-styling': '../dist/no-page-styling.js',
  './react': '../dist/react.js',
  './react-pending': '../dist/react-pending.js',
  './react-native': '../dist/react-native.js',
  './tailwind': '../dist/tailwind.js',
  './typescript': '../dist/typescript.js',
};

type PackageJson = {exports?: Record<string, unknown>};

const packageJson = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8'),
) as PackageJson;

test('smoke: the list covers every export declared in package.json', () => {
  assert.deepEqual(
    Object.keys(EXPORTS).sort(),
    Object.keys(packageJson.exports ?? {}).sort(),
  );
});

// Subpath modules default-export their config array; the root module
// carries named exports only. Either way: a list of config arrays.
async function loadConfigArrays(specifier: string): Promise<Linter.Config[][]> {
  const mod = (await import(specifier)) as Record<string, unknown>;
  return Array.isArray(mod.default)
    ? ([mod.default] as Linter.Config[][])
    : (Object.values(mod).filter(value =>
        Array.isArray(value),
      ) as Linter.Config[][]);
}

for (const [subpath, specifier] of Object.entries(EXPORTS)) {
  test(`smoke: ${subpath} loads cleanly under ESLint 10`, async () => {
    const configs = await loadConfigArrays(specifier);
    assert.ok(configs.length > 0, `${subpath} exports no config array`);
    for (const blocks of configs) {
      assert.ok(blocks.length > 0, `${subpath} exports an empty config`);
      const eslint = new ESLint({
        overrideConfig: blocks,
        overrideConfigFile: true,
      });
      const results = await eslint.lintText('export const smoke = 1;\n', {
        filePath: 'smoke.js',
      });
      const [firstResult] = results;
      assert.ok(firstResult, `${subpath} produced no lint result`);
      const fatals = firstResult.messages.filter(message => message.fatal);
      assert.deepEqual(
        fatals,
        [],
        `${subpath} hit a fatal lint error: ${JSON.stringify(fatals)}`,
      );
    }
  });
}
