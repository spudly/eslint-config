import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';

import noClassnameOutsideComponentsPlugin from '../dist/no-classname-outside-components-plugin.js';
import {noClassnameOutsideComponents} from '../dist/index.js';

// Behavior tests for the ported no-classname-outside-components
// rule (issue #93), carried over from Eciperay's local suite
// (`eslint-rules/no-classname-outside-components.test.ts`,
// section 10a of its eslint.config.ts): `className` belongs
// inside reusable components; pages, screens, and other code
// outside them must not apply classes directly.
//
// Driven through ESLint's Linter on plain-JSX snippets: the
// default parser cannot parse TypeScript syntax, but the rule
// operates purely on JSX attributes, so JSX snippets exercise
// it fully. The Eciperay suite drove the rule object directly
// with hand-built filenames because the local rule gated itself
// on the filename (app/web source only, components and test
// files exempt). That gating is the consumer's scoping in the
// shared shape, so those cases are covered here by the
// Eciperay-shaped consumption cases at the bottom instead.
const linter = new Linter();
const jsxLang: LinterTypes.Config = {
  languageOptions: {
    parserOptions: {ecmaFeatures: {jsx: true}},
    sourceType: 'module',
  },
};

function messageIds(
  code: string,
  config: LinterTypes.Config[],
  filename = 'packages/web/src/pages/HomePage.tsx',
) {
  return linter
    .verify(code, [jsxLang, ...config], {filename})
    // A file the consumer scope excludes (an `ignores:` carve-out
    // or a path outside `files:`) matches no config block, so the
    // Linter returns a synthetic ruleId-null "No matching
    // configuration found" notice instead of linting it. Under
    // the CLI such a file is simply not linted — zero reports —
    // so drop ruleId-null notices and keep only rule reports.
    .filter(m => m.ruleId != null)
    .map(m => m.messageId);
}

function withSeverity(severity: 'error' | 'warn'): LinterTypes.Config[] {
  return [
    {
      // Scoped the way a consumer scopes it: the plugin block
      // needs a `files:` glob before ESLint matches .tsx files.
      files: ['**/*.tsx'],
      plugins: {
        'no-classname-outside-components':
          noClassnameOutsideComponentsPlugin as unknown as ESLint.Plugin,
      },
      rules: {
        'no-classname-outside-components/no-classname-outside-components':
          severity,
      },
    },
  ];
}

const atError = withSeverity('error');

test('no-classname-outside-components: className is banned on any element', () => {
  assert.deepEqual(messageIds(`<div className="title" />`, atError), [
    'forbidden',
  ]);
  assert.deepEqual(messageIds(`<h1 className="title" />`, atError), [
    'forbidden',
  ]);
  assert.deepEqual(messageIds(`<View className="box" />`, atError), [
    'forbidden',
  ]);
  assert.deepEqual(messageIds(`<div className={styles.title} />`, atError), [
    'forbidden',
  ]);
  assert.deepEqual(messageIds(`<div className />`, atError), ['forbidden']);
});

test('no-classname-outside-components: every className in a tree is reported', () => {
  assert.deepEqual(
    messageIds(
      `<div className="a"><span className="b" /></div>`,
      atError,
    ),
    ['forbidden', 'forbidden'],
  );
});

test('no-classname-outside-components: other attributes are untouched', () => {
  assert.deepEqual(messageIds(`<div style={{color: "red"}} />`, atError), []);
  assert.deepEqual(messageIds(`<div id="main" title="Home" />`, atError), []);
  assert.deepEqual(messageIds(`<div />`, atError), []);
  assert.deepEqual(
    messageIds(`<PageTitle title="Home" />`, atError),
    [],
  );
});

// Eciperay's section 10a block shape, sourcing the rule from the
// shared export: app/web TSX files, components and test files
// carved out by `ignores:`, severity overridden to 'error'.
const eciperayConsumed: LinterTypes.Config[] = [
  ...noClassnameOutsideComponents.map(block => ({
    ...block,
    files: ['packages/app/src/**/*.tsx', 'packages/web/src/**/*.tsx'],
    ignores: ['**/src/components/**', '**/*.test.tsx'],
    rules: {
      'no-classname-outside-components/no-classname-outside-components':
        'error' as const,
    },
  })),
];

test('no-classname-outside-components: forbids className in pages and screens (Eciperay cases)', () => {
  assert.deepEqual(
    messageIds(`<div className="x" />`, eciperayConsumed),
    ['forbidden'],
  );
  assert.deepEqual(
    messageIds(
      `<View className="x" />`,
      eciperayConsumed,
      'packages/app/src/screens/HomeScreen.tsx',
    ),
    ['forbidden'],
  );
});

test('no-classname-outside-components: allows className inside src/components (Eciperay case)', () => {
  assert.deepEqual(
    messageIds(
      `<h1 className="title" />`,
      eciperayConsumed,
      'packages/web/src/components/ui/PageTitle.tsx',
    ),
    [],
  );
  assert.deepEqual(
    messageIds(
      `<View className="x" />`,
      eciperayConsumed,
      'packages/app/src/components/Card.tsx',
    ),
    [],
  );
});

test('no-classname-outside-components: allows className in test files (Eciperay case)', () => {
  assert.deepEqual(
    messageIds(
      `<div className="test" />`,
      eciperayConsumed,
      'packages/web/src/pages/HomePage.test.tsx',
    ),
    [],
  );
});

test('no-classname-outside-components: files outside the consumer scope are untouched', () => {
  assert.deepEqual(
    messageIds(
      `<div className="x" />`,
      eciperayConsumed,
      'packages/server/src/render.tsx',
    ),
    [],
  );
});

test('no-classname-outside-components: shipped severity is warn, with no baked-in file globs', () => {
  assert.equal(noClassnameOutsideComponents.length, 1);
  const [block] = noClassnameOutsideComponents;
  assert.ok(block);
  assert.ok(!('files' in block), 'the fragment must not bake in file globs');
  assert.deepEqual(block.rules, {
    'no-classname-outside-components/no-classname-outside-components':
      'warn',
  });
  // Linting through the shipped fragment requires a consumer's
  // `files:` glob before ESLint matches .tsx files (the `node`
  // export's rules-only shape has the same property).
  const consumed: LinterTypes.Config[] = noClassnameOutsideComponents.map(
    b => ({
      ...b,
      files: ['**/*.tsx'],
    }),
  );
  assert.deepEqual(messageIds(`<div className="x" />`, consumed), [
    'forbidden',
  ]);
});
