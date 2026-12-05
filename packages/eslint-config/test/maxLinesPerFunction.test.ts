import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';
import tseslint from 'typescript-eslint';

import maxLinesPerFunctionPlugin from '../dist/max-lines-per-function-plugin.js';
import {base} from '../dist/index.js';

// Behavior tests for the custom max-lines-per-function rule
// (issue #97): parity with the core rule on non-component
// functions is the contract, and React components — detected by
// the shared heuristic in src/react-component-detection.ts — are
// exempt entirely.
//
// Driven through ESLint's Linter with the typescript-eslint
// parser (no type information — the rule is purely syntactic) so
// the FC-annotation cases can be expressed.
const linter = new Linter();

const CUSTOM_ID = 'max-lines-per-function/max-lines-per-function';
const CORE_ID = 'max-lines-per-function';
const OPTIONS = {max: 30, skipBlankLines: true, skipComments: true};

function parserBlock(): LinterTypes.Config {
  return {
    files: ['**/*.{ts,tsx,jsx}'],
    languageOptions: {
      parser: tseslint.parser as unknown as LinterTypes.Parser,
      parserOptions: {
        ecmaVersion: 2022,
        sourceType: 'module',
        ecmaFeatures: {jsx: true},
      },
    },
  };
}

function findings(code: string, ruleId: string, filename = 'fixture.tsx') {
  const isCore = ruleId === CORE_ID;
  const config: LinterTypes.Config[] = [
    parserBlock(),
    {
      files: ['**/*.{ts,tsx,jsx}'],
      ...(isCore
        ? {}
        : {
            plugins: {
              'max-lines-per-function':
                maxLinesPerFunctionPlugin as unknown as ESLint.Plugin,
            },
          }),
      rules: {[ruleId]: ['error', OPTIONS] as LinterTypes.RuleEntry},
    },
  ];
  return linter
    .verify(code, config, {filename})
    .filter(message => message.ruleId === ruleId)
    .map(message => ({
      column: message.column,
      line: message.line,
      message: message.message,
    }));
}

const custom = (code: string) => findings(code, CUSTOM_ID);
const core = (code: string) => findings(code, CORE_ID);

/** A function whose body is `count` simple statements. */
function longFunction(name: string, count: number, kind = 'declaration') {
  const body = Array.from({length: count}, (_, i) => `  sum += ${i + 1};`).join(
    '\n',
  );
  if (kind === 'arrow') {
    return `const ${name} = () => {\n  let sum = 0;\n${body}\n  return sum;\n};\n`;
  }
  if (kind === 'expression') {
    return `const ${name} = function () {\n  let sum = 0;\n${body}\n  return sum;\n};\n`;
  }
  return `function ${name}() {\n  let sum = 0;\n${body}\n  return sum;\n}\n`;
}

/** A component rendering `rows` JSX rows inside a wrapper element. */
function longJsx(kind: 'declaration' | 'arrow' | 'fc', rows: number) {
  const jsx = Array.from({length: rows}, (_, i) => `      <p>{${i}}</p>`).join(
    '\n',
  );
  const body = `  return (\n    <section>\n${jsx}\n    </section>\n  );`;
  if (kind === 'declaration') return `function Widget() {\n${body}\n}\n`;
  if (kind === 'fc') {
    return `const Widget: FC<WidgetProps> = () => {\n${body}\n};\n`;
  }
  return `const Widget = () => {\n${body}\n};\n`;
}

const PARITY_CASES: Record<string, string> = {
  'long function declaration': longFunction('total', 35),
  'long arrow function': longFunction('total', 35, 'arrow'),
  'long function expression': longFunction('total', 35, 'expression'),
  'short function': longFunction('total', 3),
  'exactly at the limit': longFunction('total', 26),
  'one over the limit': longFunction('total', 27),
  'blank lines and comments skipped': [
    'function total() {',
    '  let sum = 0;',
    '',
    '  // a note',
    ...Array.from({length: 26}, (_, i) => `  sum += ${i + 1};`),
    '  /* block',
    '     comment */',
    '  return sum;',
    '}',
    '',
  ].join('\n'),
  'async arrow function': `const load = async () => {\n  let sum = 0;\n${Array.from({length: 35}, (_, i) => `  sum += ${i + 1};`).join('\n')}\n  return sum;\n};\n`,
  'generator function': `function* gen() {\n${Array.from({length: 35}, (_, i) => `  yield ${i};`).join('\n')}\n}\n`,
  'object method': `const api = {\n  total() {\n    let sum = 0;\n${Array.from({length: 35}, (_, i) => `    sum += ${i + 1};`).join('\n')}\n    return sum;\n  },\n};\n`,
  'getter': `const api = {\n  get total() {\n    let sum = 0;\n${Array.from({length: 35}, (_, i) => `    sum += ${i + 1};`).join('\n')}\n    return sum;\n  },\n};\n`,
  'IIFE skipped by default': `(() => {\n  let sum = 0;\n${Array.from({length: 35}, (_, i) => `  sum += ${i + 1};`).join('\n')}\n  return sum;\n})();\n`,
  'nested functions both counted': `function outer() {\n  const inner = () => {\n    let sum = 0;\n${Array.from({length: 35}, (_, i) => `    sum += ${i + 1};`).join('\n')}\n    return sum;\n  };\n  return inner();\n}\n`,
  'anonymous callback': `setTimeout(() => {\n  let sum = 0;\n${Array.from({length: 35}, (_, i) => `  sum += ${i + 1};`).join('\n')}\n  return sum;\n}, 100);\n`,
};

for (const [name, code] of Object.entries(PARITY_CASES)) {
  test(`max-lines-per-function parity with core: ${name}`, () => {
    assert.deepEqual(custom(code), core(code));
    assert.ok(
      name === 'short function' ||
        name === 'exactly at the limit' ||
        name === 'blank lines and comments skipped' ||
        name === 'IIFE skipped by default'
        ? true
        : custom(code).length > 0,
      'parity case must actually exercise a finding',
    );
  });
}

test('max-lines-per-function: FC-typed arrow component over the limit is exempt', () => {
  assert.deepEqual(custom(longJsx('fc', 40)), []);
  const qualified = longJsx('fc', 40).replace('FC<', 'React.FC<');
  assert.deepEqual(custom(qualified), []);
});

test('max-lines-per-function: capitalized JSX-returning declaration over the limit is exempt', () => {
  assert.deepEqual(custom(longJsx('declaration', 40)), []);
});

test('max-lines-per-function: capitalized JSX-returning arrow over the limit is exempt', () => {
  assert.deepEqual(custom(longJsx('arrow', 40)), []);
});

test('max-lines-per-function: a long helper in the same file as a long component is still flagged', () => {
  const code = `${longJsx('fc', 40)}\n${longFunction('total', 35)}`;
  const found = custom(code);
  assert.equal(found.length, 1);
  assert.match(found[0]?.message ?? '', /Function 'total'/);
});

test('max-lines-per-function: a long hook stays under the limit', () => {
  const code = `function useTotal() {\n  let sum = 0;\n${Array.from({length: 35}, (_, i) => `  sum += ${i + 1};`).join('\n')}\n  return sum;\n}\n`;
  assert.equal(custom(code).length, 1);
  assert.deepEqual(custom(code), core(code));
});

test('max-lines-per-function: a long PascalCase helper that returns no JSX stays under the limit', () => {
  const code = longFunction('Total', 35);
  assert.equal(custom(code).length, 1);
  assert.deepEqual(custom(code), core(code));
});

test('max-lines-per-function: a nested long helper inside a component is still flagged', () => {
  const helper = Array.from(
    {length: 35},
    (_, i) => `    sum += ${i + 1};`,
  ).join('\n');
  const code = `const Widget: FC<WidgetProps> = () => {\n  const total = () => {\n    let sum = 0;\n${helper}\n    return sum;\n  };\n  return <section>{total()}</section>;\n};\n`;
  const found = custom(code);
  assert.equal(found.length, 1);
  assert.match(found[0]?.message ?? '', /Arrow function has too many lines/);
});

test('max-lines-per-function: shipped base registers the custom rule at error and not the core rule', () => {
  const block = base.find(
    candidate => candidate.plugins?.['max-lines-per-function'],
  );
  assert.ok(block, 'base must carry the custom max-lines-per-function rule');
  assert.deepEqual(block.rules?.[CUSTOM_ID], ['error', OPTIONS]);
  const coreBlock = base.find(
    candidate => candidate.rules && CORE_ID in candidate.rules,
  );
  assert.equal(coreBlock?.rules?.[CORE_ID], 'off');
});

test('max-lines-per-function: shipped base flags a long function but not a long component', () => {
  const config: LinterTypes.Config[] = [...base, parserBlock()];
  const flagged = linter
    .verify(longFunction('total', 35), config, {filename: 'fixture.ts'})
    .filter(message => message.ruleId === CUSTOM_ID);
  assert.equal(flagged.length, 1);
  const exempt = linter
    .verify(longJsx('fc', 40), config, {filename: 'Widget.tsx'})
    .filter(message => message.ruleId === CUSTOM_ID);
  assert.deepEqual(exempt, []);
  const coreFindings = linter
    .verify(longFunction('total', 35), config, {filename: 'fixture.ts'})
    .filter(message => message.ruleId === CORE_ID);
  assert.deepEqual(coreFindings, []);
});

test('max-lines-per-function: shipped base keeps the test-file exemption', () => {
  const config: LinterTypes.Config[] = [...base, parserBlock()];
  const ids = linter
    .verify(longFunction('total', 35), config, {filename: 'fixture.test.ts'})
    .map(message => message.ruleId);
  assert.ok(!ids.includes(CUSTOM_ID), `got: ${ids.join(', ')}`);
});
