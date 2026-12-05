import assert from 'node:assert/strict';

import {Linter} from 'eslint';

import coverageIgnorePlugin from '../dist/coverage-ignore-plugin.js';
import coverageIgnoreSubpath from '../dist/coverage-ignore.js';
import {base, coverageIgnore} from '../dist/index.js';

import {test} from './nodeTest.ts';

// Ported from Eciperay's eslint-rules/coverage-ignore-require-description
// .test.ts, adapted to this package's node:test harness: the rule is
// driven directly through its create() with a stub context, exactly as
// in the original.
type TestComment = {value: string; loc?: {start: {line: number}}};

const runRuleOnComments = (comments: TestComment[]) => {
  const reports: {messageId: string | undefined}[] = [];
  const rule = coverageIgnorePlugin.rules?.['require-description'];
  if (!rule) throw new Error('coverage-ignore rule missing');
  const context = {
    report: (descriptor: {messageId?: string}) => {
      reports.push({messageId: descriptor.messageId});
    },
  };
  const listeners = rule.create(
    context as unknown as Parameters<typeof rule.create>[0],
  );
  const program = listeners.Program as unknown as (node: {
    comments: unknown[];
  }) => void;
  program({
    comments: comments.map(comment => {
      if (comment.loc) {
        return comment;
      }
      return {value: comment.value};
    }),
  });
  return reports;
};

test('coverage-ignore (ported): allows coverage ignores with a description', () => {
  assert.deepEqual(
    runRuleOnComments([
      {value: ' istanbul ignore next -- uncovered branch '},
      {value: ' c8 ignore next -- generated '},
    ]),
    [],
  );
});

test('coverage-ignore (ported): ignores unrelated comments', () => {
  assert.deepEqual(runRuleOnComments([{value: ' regular comment '}]), []);
});

test('coverage-ignore (ported): requires a description on istanbul and c8 ignore comments', () => {
  assert.deepEqual(
    runRuleOnComments([
      {value: ' istanbul ignore next ', loc: {start: {line: 1}}},
      {value: ' c8 ignore start ', loc: {start: {line: 2}}},
    ]),
    [{messageId: 'missing'}, {messageId: 'missing'}],
  );
});

test('coverage-ignore (ported): skips comments without a source location', () => {
  assert.deepEqual(runRuleOnComments([{value: ' istanbul ignore next '}]), []);
});

// Linter-API tests through `base`, which the coverage-ignore section
// folded into (Stephen, 2026-10-24; also a standalone export since
// issue #92 — see the standalone tests below).
const linter = new Linter();

function ruleIds(code: string, filename = 'x.js') {
  return linter.verify(code, [...base], {filename}).map(m => m.ruleId);
}

test('coverageIgnore (in base): istanbul ignore without a reason fires', () => {
  const ids = ruleIds(
    '/* istanbul ignore next */\nconst x = 1;\nexport default x;\n',
  );
  assert.ok(
    ids.includes('coverage-ignore/require-description'),
    `got: ${ids.join(', ')}`,
  );
});

test('coverageIgnore (in base): c8 ignore line comment without a reason fires', () => {
  const ids = ruleIds('// c8 ignore next\nconst x = 1;\nexport default x;\n');
  assert.ok(ids.includes('coverage-ignore/require-description'));
});

test('coverageIgnore (in base): ignore comments with a `-- reason` pass', () => {
  const ids = ruleIds(
    '/* istanbul ignore next -- branch is defensive */\nconst x = 1;\nexport default x;\n',
  );
  assert.ok(!ids.includes('coverage-ignore/require-description'));
});

// Standalone-export tests (issue #92): Eciperay consumes this rule as
// its own section 10 block, not through `base`, so the rule must be
// consumable on its own — root named export and subpath default
// export are the same config.
test('coverageIgnore (standalone): root and subpath exports are the same config', () => {
  assert.equal(coverageIgnore, coverageIgnoreSubpath);
});

test('coverageIgnore (standalone): fires without base composed', () => {
  const ids = linter
    .verify(
      '/* istanbul ignore next */\nconst x = 1;\nexport default x;\n',
      [...coverageIgnore],
      {filename: 'x.js'},
    )
    .map(m => m.ruleId);
  assert.ok(ids.includes('coverage-ignore/require-description'));
});

test('coverageIgnore (standalone): is set at error, matching Eciperay section 10', () => {
  assert.deepEqual(
    coverageIgnore.map(
      block => block.rules?.['coverage-ignore/require-description'],
    ),
    ['error'],
  );
});

test('coverageIgnore (standalone): carries no files glob', () => {
  assert.ok(coverageIgnore.every(block => !('files' in block)));
});
