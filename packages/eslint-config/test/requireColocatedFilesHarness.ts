import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

import {ESLint} from 'eslint';
import type {Linter} from 'eslint';
import tseslint from 'typescript-eslint';

import spudlyPlugin from '../dist/spudly-plugin.js';

// Shared harness for the require-colocated-files integration
// tests (issue #144): builds a real fixture tree in a temporary
// directory and runs the real ESLint class over the given
// targets with only this rule enabled, returning its messages.
// The rule reads siblings from disk, so in-memory snippets
// cannot exercise it — the tree is the fixture.
export const RULE = 'spudly/require-colocated-files';

export type ColocatedOptions = {
  tests?: boolean;
  stories?: boolean;
  ignore?: string[];
};

async function writeFixtureFiles(
  root: string,
  files: Record<string, string>,
) {
  for (const [relative, content] of Object.entries(files)) {
    const full = path.join(root, relative);
    await mkdir(path.dirname(full), {recursive: true});
    await writeFile(full, content);
  }
}

function createEslint(root: string, options: ColocatedOptions) {
  const ruleEntry: Linter.RuleEntry = ['warn', options];
  return new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ['**/*.{ts,tsx,js,jsx}'],
        plugins: {spudly: spudlyPlugin},
        languageOptions: {
          parser: tseslint.parser as unknown as Linter.Parser,
          parserOptions: {
            ecmaVersion: 2022,
            sourceType: 'module',
            ecmaFeatures: {jsx: true},
          },
        },
        rules: {[RULE]: ruleEntry},
      },
    ],
  });
}

export async function colocatedMessages(
  files: Record<string, string>,
  targets: string[],
  options: ColocatedOptions = {},
) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'require-colocated-'));
  try {
    await writeFixtureFiles(root, files);
    const eslint = createEslint(root, options);
    const results = await eslint.lintFiles(
      targets.map(target => path.join(root, target)),
    );
    return results.flatMap(result =>
      result.messages.filter(message => message.ruleId === RULE),
    );
  } finally {
    await rm(root, {recursive: true, force: true});
  }
}
