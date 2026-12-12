import assert from 'node:assert/strict';

import {
  findNewWarnings,
  formatNewWarning,
  parseAddedLines,
  parseEslintResults,
} from './checkNewWarnings.ts';
import type {EslintFileResult} from './checkNewWarnings.ts';
import {test} from './test/nodeTest.ts';

// A two-hunk diff: line 3 is changed in the first hunk, line 12 is
// added in the second; lines 2, 4, 11 and 13 are untouched context.
const DIFF = [
  'diff --git a/src/widget.ts b/src/widget.ts',
  '--- a/src/widget.ts',
  '+++ b/src/widget.ts',
  '@@ -2,3 +2,3 @@',
  ' const before = 1;',
  '-const old = 2;',
  '+const changed = 2;',
  ' const after = 3;',
  '@@ -11,2 +11,3 @@',
  ' const context = 4;',
  '+const added = 5;',
  ' const tail = 6;',
  '',
].join('\n');

function results(messages: EslintFileResult['messages']): EslintFileResult[] {
  return [{filePath: '/repo/src/widget.ts', messages}];
}

function warning(line: number): EslintFileResult['messages'][number] {
  return {
    column: 1,
    line,
    message: 'A warning.',
    ruleId: 'some/rule',
    severity: 1,
  };
}

test('the diff parser collects exactly the added and changed lines', () => {
  assert.deepEqual(
    parseAddedLines(DIFF).get('src/widget.ts'),
    new Set([3, 12]),
  );
});

test('a warning on a changed line is reported', () => {
  const hits = findNewWarnings(
    results([warning(3)]),
    parseAddedLines(DIFF),
    '/repo',
  );
  assert.equal(hits.length, 1);
  const [hit] = hits;
  assert.ok(hit);
  assert.equal(hit.line, 3);
  assert.equal(
    formatNewWarning(hit),
    'src/widget.ts:3:1 warning A warning. (some/rule)',
  );
});

test('a warning on an added line is reported', () => {
  const hits = findNewWarnings(
    results([warning(12)]),
    parseAddedLines(DIFF),
    '/repo',
  );
  assert.equal(hits.length, 1);
});

test('a warning on an untouched line passes', () => {
  const hits = findNewWarnings(
    results([warning(2), warning(4), warning(11), warning(13)]),
    parseAddedLines(DIFF),
    '/repo',
  );
  assert.deepEqual(hits, []);
});

test('errors on changed lines are left to the plain lint step', () => {
  const error = {...warning(3), severity: 2};
  assert.deepEqual(
    findNewWarnings(results([error]), parseAddedLines(DIFF), '/repo'),
    [],
  );
});

test('warnings in files the diff does not touch are ignored', () => {
  const other: EslintFileResult[] = [
    {filePath: '/repo/src/other.ts', messages: [warning(3)]},
  ];
  assert.deepEqual(findNewWarnings(other, parseAddedLines(DIFF), '/repo'), []);
});

test('a deleted file contributes no added lines', () => {
  const deletion = [
    '--- a/src/gone.ts',
    '+++ /dev/null',
    '@@ -1,2 +0,0 @@',
    '-const a = 1;',
    '-const b = 2;',
    '',
  ].join('\n');
  assert.deepEqual(parseAddedLines(deletion).get('src/gone.ts'), undefined);
});

test('ESLint JSON output parses into file results', () => {
  const parsed = parseEslintResults(JSON.stringify(results([warning(3)])));
  assert.equal(parsed[0]?.messages[0]?.ruleId, 'some/rule');
});
