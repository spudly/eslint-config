import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';

import maxTernaryDepthPlugin from '../dist/max-ternary-depth-plugin.js';
import {base} from '../dist/index.js';

// Behavior tests for the max-ternary-depth rule (issue #100):
// ternaries may nest no more than 2 levels deep by default, where
// nesting through a consequent or an alternate counts — so an
// else-if chain in the alternate counts toward the depth.
const linter = new Linter();

const RULE_ID = 'max-ternary-depth/max-ternary-depth';

function ruleIds(code: string, entry: unknown = 'warn', filename = 'x.ts') {
  const config: LinterTypes.Config[] = [
    {
      files: ['**/*.{ts,tsx,jsx}'],
      languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}},
      plugins: {
        'max-ternary-depth': maxTernaryDepthPlugin as unknown as ESLint.Plugin,
      },
      rules: {[RULE_ID]: entry as LinterTypes.RuleEntry},
    },
  ];
  return linter
    .verify(code, config, {filename})
    .filter(message => message.ruleId === RULE_ID);
}

test('max-ternary-depth: a single ternary (depth 1) passes', () => {
  assert.equal(ruleIds('const v = a ? x : y;\n').length, 0);
});

test('max-ternary-depth: one nested ternary (depth 2) passes', () => {
  assert.equal(ruleIds('const v = a ? (b ? x : y) : z;\n').length, 0);
  assert.equal(ruleIds('const v = a ? x : b ? y : z;\n').length, 0);
});

test('max-ternary-depth: depth 3 in the consequent is flagged', () => {
  const messages = ruleIds('const v = a ? (b ? (c ? x : y) : z) : w;\n');
  assert.equal(messages.length, 1);
  assert.match(messages[0]?.message ?? '', /3 levels deep/);
});

test('max-ternary-depth: depth 3 in the alternate is flagged', () => {
  const messages = ruleIds('const v = a ? x : b ? y : c ? z : w;\n');
  assert.equal(messages.length, 1);
  assert.match(messages[0]?.message ?? '', /3 levels deep/);
});

test('max-ternary-depth: nesting through a call in the consequent counts', () => {
  assert.equal(
    ruleIds('const v = a ? f(b ? (c ? x : y) : z) : w;\n').length,
    1,
  );
});

test('max-ternary-depth: the 5-deep PayPage chain shape is flagged', () => {
  const code =
    "const copy = status === 'a' ? 'A' : status === 'b' ? 'B' : status === 'c' ? 'C' : status === 'd' ? 'D' : status === 'e' ? 'E' : 'F';\n";
  const messages = ruleIds(code);
  assert.equal(messages.length, 3);
  assert.ok(
    messages.some(message => /5 levels deep/.test(message.message)),
    `got: ${messages.map(message => message.message).join(' | ')}`,
  );
});

test('max-ternary-depth: JSX-embedded ternaries count the same', () => {
  const bad =
    'const el = <div>{a ? x : b ? y : c ? z : w}</div>;\n';
  assert.equal(ruleIds(bad, 'warn', 'x.tsx').length, 1);
  const good = 'const el = <div>{a ? (b ? x : y) : z}</div>;\n';
  assert.equal(ruleIds(good, 'warn', 'x.tsx').length, 0);
});

test('max-ternary-depth: a ternary inside a nested function starts fresh', () => {
  const code =
    'const v = a ? (() => (b ? (c ? x : y) : z)) : w;\n';
  assert.equal(ruleIds(code).length, 0);
});

test('max-ternary-depth: the max option is configurable', () => {
  assert.equal(
    ruleIds('const v = a ? x : b ? y : z;\n', ['warn', {max: 1}]).length,
    1,
  );
  assert.equal(
    ruleIds('const v = a ? x : b ? y : c ? z : w;\n', ['warn', {max: 3}])
      .length,
    0,
  );
});

test('max-ternary-depth: shipped base export registers the rule at warn and it fires', () => {
  const block = base.find(
    candidate => candidate.rules && RULE_ID in candidate.rules,
  );
  assert.ok(block, 'base must carry the max-ternary-depth rule');
  assert.deepEqual(block.rules?.[RULE_ID], ['warn', {max: 2}]);
  assert.ok(block.plugins?.['max-ternary-depth']);
  const ids = linter
    .verify('const v = a ? x : b ? y : c ? z : w;\n', [...base], {
      filename: 'x.ts',
    })
    .map(message => message.ruleId);
  assert.ok(ids.includes(RULE_ID), `got: ${ids.join(', ')}`);
  const clean = linter
    .verify('const v = a ? x : b ? y : z;\n', [...base], {filename: 'x.ts'})
    .map(message => message.ruleId);
  assert.ok(!clean.includes(RULE_ID));
});
