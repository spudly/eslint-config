import assert from 'node:assert/strict';

import lint from '@commitlint/lint';
import load from '@commitlint/load';

import seed from '../index.ts';

import {test} from './nodeTest.ts';

type LintOptions = NonNullable<Parameters<typeof lint>[2]>;

async function lintMessage(message: string) {
  const loaded = await load(seed);
  return lint(message, loaded.rules, {
    // QualifiedConfig types the preset's parserOpts as unknown;
    // load() resolves the conventional preset, whose opts are the
    // parser options lint expects.
    parserOpts: loaded.parserPreset?.parserOpts as
      LintOptions['parserOpts'] | undefined,
    plugins: loaded.plugins,
    ignores: loaded.ignores,
    defaultIgnores: loaded.defaultIgnores,
  });
}

test('the base extends config-conventional', () => {
  assert.deepEqual(seed.extends, ['@commitlint/config-conventional']);
});

test('a conventional message passes', async () => {
  const report = await lintMessage('feat(parser): add a thing');
  assert.equal(report.valid, true, JSON.stringify(report.errors));
});

test('a scopeless conventional message passes (scopes are repo-local)', async () => {
  const report = await lintMessage('fix: handle an empty input');
  assert.equal(report.valid, true, JSON.stringify(report.errors));
});

test('a message with no conventional type fails', async () => {
  const report = await lintMessage('add a thing');
  assert.equal(report.valid, false);
});

test('a message with an empty subject fails', async () => {
  const report = await lintMessage('feat:');
  assert.equal(report.valid, false);
});

test('a message with an unknown type fails', async () => {
  const report = await lintMessage('frobnicate: add a thing');
  assert.equal(report.valid, false);
});
