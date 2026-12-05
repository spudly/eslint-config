import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';

import maxCommentLinesPlugin from '../dist/max-comment-lines-plugin.js';
import {base} from '../dist/index.js';

// Behavior tests for the max-comment-lines rule (issue #84): block
// comments are measured by their source span, and a run of
// consecutive standalone line comments counts as one block.
const linter = new Linter();

const RULE_ID = 'max-comment-lines/max-comment-lines';

function ruleIds(code: string, entry: unknown = 'warn', filename = 'x.ts') {
  const config: LinterTypes.Config[] = [
    {
      files: ['**/*.{ts,tsx,jsx}'],
      plugins: {
        'max-comment-lines':
          maxCommentLinesPlugin as unknown as ESLint.Plugin,
      },
      rules: {[RULE_ID]: entry as LinterTypes.RuleEntry},
    },
  ];
  return linter
    .verify(code, config, {filename})
    .filter(message => message.ruleId === RULE_ID);
}

function blockComment(lines: number, jsdoc = false) {
  const opener = jsdoc ? '/**' : '/*';
  const middle = Array.from({length: lines - 2}, () => ' * x').join('\n');
  return `${opener}\n${middle}\n */\nconst x = 1;\n`;
}

function lineRun(lines: number) {
  return `${'// x\n'.repeat(lines)}const z = 1;\n`;
}

test('max-comment-lines: a block comment over the default max is flagged', () => {
  assert.equal(ruleIds(blockComment(11)).length, 1);
});

test('max-comment-lines: a block comment at exactly the max passes', () => {
  assert.equal(ruleIds(blockComment(10)).length, 0);
});

test('max-comment-lines: a short block comment passes', () => {
  assert.equal(ruleIds(blockComment(3)).length, 0);
});

test('max-comment-lines: JSDoc comments are measured the same way', () => {
  assert.equal(ruleIds(blockComment(11, true)).length, 1);
  assert.equal(ruleIds(blockComment(10, true)).length, 0);
});

test('max-comment-lines: a line-comment run over the max is flagged once', () => {
  assert.equal(ruleIds(lineRun(11)).length, 1);
});

test('max-comment-lines: a line-comment run at exactly the max passes', () => {
  assert.equal(ruleIds(lineRun(10)).length, 0);
});

test('max-comment-lines: a blank line breaks a line-comment run', () => {
  assert.equal(ruleIds(`${'// x\n'.repeat(6)}\n${lineRun(6)}`).length, 0);
});

test('max-comment-lines: a code line breaks a line-comment run', () => {
  const code = `${'// x\n'.repeat(6)}const y = 2;\n${lineRun(6)}`;
  assert.equal(ruleIds(code).length, 0);
});

test('max-comment-lines: a block comment breaks a line-comment run', () => {
  const code = `${'// x\n'.repeat(6)}/* block */\n${lineRun(6)}`;
  assert.equal(ruleIds(code).length, 0);
});

test('max-comment-lines: trailing comments do not form a run', () => {
  const code = Array.from(
    {length: 11},
    (_, index) => `const v${index} = ${index}; // x`,
  ).join('\n');
  assert.equal(ruleIds(`${code}\n`).length, 0);
});

test('max-comment-lines: separate over-max blocks are each flagged', () => {
  assert.equal(ruleIds(`${blockComment(11)}${lineRun(11)}`).length, 2);
});

test('max-comment-lines: the max option is configurable', () => {
  assert.equal(ruleIds(blockComment(4), ['warn', {max: 3}]).length, 1);
  assert.equal(ruleIds(blockComment(4), ['warn', {max: 5}]).length, 0);
  assert.equal(ruleIds(lineRun(4), ['warn', {max: 3}]).length, 1);
});

test('max-comment-lines: shipped base export registers the rule at warn and it fires', () => {
  const block = base.find(
    candidate => candidate.rules && RULE_ID in candidate.rules,
  );
  assert.ok(block, 'base must carry the max-comment-lines rule');
  assert.deepEqual(block.rules?.[RULE_ID], ['warn', {max: 10}]);
  assert.ok(block.plugins?.['max-comment-lines']);
  const ids = linter
    .verify(blockComment(11), [...base], {filename: 'x.ts'})
    .map(message => message.ruleId);
  assert.ok(ids.includes(RULE_ID), `got: ${ids.join(', ')}`);
  const clean = linter
    .verify(blockComment(10), [...base], {filename: 'x.ts'})
    .map(message => message.ruleId);
  assert.ok(!clean.includes(RULE_ID));
});
