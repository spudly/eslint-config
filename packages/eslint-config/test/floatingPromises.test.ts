import assert from 'node:assert/strict';
import {mkdir, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {test} from 'node:test';

import {ESLint} from 'eslint';
import type {Linter} from 'eslint';

import {typescript} from '../dist/index.js';

// Issue #114: the node:test entry points return promises the test
// runner owns, so no-floating-promises exempts them through
// allowForKnownSafeCalls. This test lints a real typed fixture both
// ways: with the shipped options the describe/test calls stay silent
// while a genuinely floating promise still warns, and with the
// exemption removed the describe/test calls warn too (which proves
// the exemption is what silences them, not a dead rule).
const fixtureDir = path.join(
  import.meta.dirname,
  '.floating-promises-fixture',
);

const sample = `import {describe, test} from 'node:test';

async function loadThing(): Promise<number> {
  return 1;
}

describe('suite', () => {
  test('works', async () => {
    await loadThing();
  });
});

loadThing();
`;

async function lintSample(configs: Linter.Config[]) {
  const eslint = new ESLint({
    cwd: fixtureDir,
    overrideConfig: configs,
    overrideConfigFile: true,
  });
  const [result] = await eslint.lintFiles(['sample.test.ts']);
  assert.ok(result, 'lint produced no result for the fixture');
  return result.messages.filter(
    message => message.ruleId === '@typescript-eslint/no-floating-promises',
  );
}

function withoutExemption(blocks: Linter.Config[]): Linter.Config[] {
  return blocks.map(block => {
    if (!block.rules?.['@typescript-eslint/no-floating-promises']) {
      return block;
    }
    return {
      ...block,
      rules: {
        ...block.rules,
        '@typescript-eslint/no-floating-promises': [
          'warn',
          {ignoreVoid: false},
        ],
      },
    };
  });
}

test('no-floating-promises: node:test entry points are exempt, real floating promises still warn (issue #114)', async () => {
  await mkdir(fixtureDir, {recursive: true});
  try {
    await writeFile(
      path.join(fixtureDir, 'tsconfig.json'),
      JSON.stringify({
        compilerOptions: {
          module: 'NodeNext',
          moduleResolution: 'NodeNext',
          noEmit: true,
          strict: true,
          target: 'ES2022',
          types: ['node'],
        },
        include: ['sample.test.ts'],
      }),
    );
    await writeFile(path.join(fixtureDir, 'sample.test.ts'), sample);

    const shipped = await lintSample(typescript);
    assert.equal(
      shipped.length,
      1,
      `expected exactly one floating-promises warning (the bare loadThing() call), got: ${JSON.stringify(shipped)}`,
    );
    assert.match(
      sample.split('\n')[shipped[0]!.line - 1] ?? '',
      /^loadThing\(\);$/,
      'the one warning must land on the bare loadThing() call',
    );

    const unexempted = await lintSample(withoutExemption(typescript));
    assert.ok(
      unexempted.length > shipped.length,
      'removing the exemption must make the describe/test calls warn too',
    );
  } finally {
    await rm(fixtureDir, {force: true, recursive: true});
  }
});
