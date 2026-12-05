import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint} from 'eslint';

import noDirectStacksPlugin, {
  stackNames,
} from '../dist/no-direct-stacks-plugin.js';
import {noDirectStacks} from '../dist/index.js';

// Behavior tests for the ported no-direct-stacks rule (issue #89),
// carried over from the design-system's `noDirectStacks.test.ts`
// (design-system #746): layout composes through Row/Col/Spacer,
// never through Tamagui's raw XStack/YStack.
//
// Driven through ESLint's Linter on plain-JSX snippets: the default
// parser cannot parse TypeScript syntax, but the rule operates
// purely on JSX elements and styled() calls, so JSX snippets
// exercise it fully. The DS suite's two config-level cases (the DS
// repo's own eslint.config.ts wiring, and dormancy under that
// repo's config) do not carry over — they tested the design-system
// repo's config, not this package. Their counterparts here are the
// shipped-config cases at the bottom: the fragment registers the
// rule at 'warn' with no baked-in `files:` globs, and a consumer's
// own scoping (plus its allowlist off blocks) decides where it
// fires.
const linter = new Linter();
const jsxLang: Linter.Config = {
  languageOptions: {
    parserOptions: {ecmaFeatures: {jsx: true}},
    sourceType: 'module',
  },
};

function messageIds(
  code: string,
  config: Linter.Config[],
  filename = 'src/widgets/Example.tsx',
) {
  return linter
    .verify(code, [jsxLang, ...config], {filename})
    .map(m => m.messageId);
}

function withSeverity(severity: 'error' | 'warn'): Linter.Config[] {
  return [
    {
      // Scoped the way a consumer scopes it: the plugin block needs
      // a `files:` glob before ESLint matches .tsx files at all.
      files: ['**/*.tsx'],
      plugins: {
        'no-direct-stacks': noDirectStacksPlugin as unknown as ESLint.Plugin,
      },
      rules: {'no-direct-stacks/no-direct-stacks': severity},
    },
  ];
}

const atError = withSeverity('error');

test('no-direct-stacks: the stack set is exactly XStack and YStack', () => {
  assert.deepEqual([...stackNames].sort(), ['XStack', 'YStack']);
});

test('no-direct-stacks: direct stack elements are banned', () => {
  assert.deepEqual(messageIds(`<XStack gap="$2" />`, atError), [
    'stackElement',
  ]);
  assert.deepEqual(messageIds(`<YStack padding="$3" />`, atError), [
    'stackElement',
  ]);
  assert.deepEqual(messageIds(`<Tamagui.XStack />`, atError), ['stackElement']);
  assert.deepEqual(messageIds(`<YStack><XStack /></YStack>`, atError), [
    'stackElement',
    'stackElement',
  ]);
});

test('no-direct-stacks: styled() derivations from a stack are banned', () => {
  assert.deepEqual(
    messageIds(`const A = styled(XStack, { gap: 8 });`, atError),
    ['stackStyled'],
  );
  assert.deepEqual(
    messageIds(`const B = styled(YStack, { name: "B" });`, atError),
    ['stackStyled'],
  );
});

test('no-direct-stacks: the Row/Col/Spacer primitives and other components are untouched', () => {
  assert.deepEqual(messageIds(`<Row gap="s" middle />`, atError), []);
  assert.deepEqual(messageIds(`<Col p="m" />`, atError), []);
  assert.deepEqual(messageIds(`<Spacer y="m" />`, atError), []);
  assert.deepEqual(messageIds(`<View style={{ flex: 1 }} />`, atError), []);
  assert.deepEqual(messageIds(`<Card variant="elevated" />`, atError), []);
});

test('no-direct-stacks: styled() derivations from non-stack primitives stay legal', () => {
  assert.deepEqual(
    messageIds(`const A = styled(Anchor, { color: "$link" });`, atError),
    [],
  );
  assert.deepEqual(
    messageIds(`const B = styled(View, { flex: 1 });`, atError),
    [],
  );
  assert.deepEqual(
    messageIds(`const C = styled(Input, { borderWidth: 1 });`, atError),
    [],
  );
});

test('no-direct-stacks: imports alone are out of sight by design (type-only derivations)', () => {
  // The rule inspects JSX and styled() calls, not imports or type
  // positions: a component may import YStack only to derive its
  // props type (GetProps<typeof YStack>), which renders no stack.
  assert.deepEqual(
    messageIds(
      `import { YStack } from "tamagui"; const el = <Row />;`,
      atError,
    ),
    [],
  );
});

test('no-direct-stacks: the rule only applies where the consumer scopes it', () => {
  // The shipped fragment carries no `files:` globs; the consumer
  // attaches its own (here: the design system's component globs).
  const scoped: Linter.Config[] = noDirectStacks.map(block => ({
    ...block,
    files: [
      'src/widgets/**/*.tsx',
      'src/views/**/*.tsx',
      'src/pages/**/*.tsx',
      'src/icons/**/*.tsx',
    ],
  }));
  assert.deepEqual(messageIds(`<YStack />`, scoped), ['stackElement']);
  for (const filename of ['src/tokens/example.tsx', 'tools/example.tsx']) {
    const messages = linter.verify(`<YStack />`, [jsxLang, ...scoped], {
      filename,
    });
    const ruleReports = messages.filter(
      message => message.ruleId === 'no-direct-stacks/no-direct-stacks',
    );
    assert.deepEqual(ruleReports, []);
  }
});

test('no-direct-stacks: a consumer allowlist off block wins over the shipped fragment', () => {
  // The design system's recorded allowlist shape (#746): the
  // primitives' own implementations and SearchField's retained
  // StyledContainer turn the rule off in the consumer's config.
  const consumed: Linter.Config[] = [
    ...noDirectStacks.map(block => ({
      ...block,
      files: ['src/widgets/**/*.tsx'],
    })),
    {
      files: ['src/widgets/layout/Row.tsx', 'src/widgets/form/SearchField.tsx'],
      rules: {'no-direct-stacks/no-direct-stacks': 'off'},
    },
  ];
  assert.deepEqual(messageIds(`<XStack />`, consumed), ['stackElement']);
  assert.deepEqual(
    messageIds(`<XStack />`, consumed, 'src/widgets/layout/Row.tsx'),
    [],
  );
  assert.deepEqual(
    messageIds(
      `const C = styled(XStack, {});`,
      consumed,
      'src/widgets/form/SearchField.tsx',
    ),
    [],
  );
});

test('no-direct-stacks: shipped severity is warn, with no baked-in file globs', () => {
  assert.equal(noDirectStacks.length, 1);
  const [block] = noDirectStacks;
  assert.ok(block);
  assert.ok(!('files' in block), 'the fragment must not bake in file globs');
  assert.deepEqual(block.rules, {'no-direct-stacks/no-direct-stacks': 'warn'});
  // Linting through the shipped fragment requires a consumer's
  // `files:` glob before ESLint matches .tsx files (the `node`
  // export's rules-only shape has the same property).
  const consumed: Linter.Config[] = noDirectStacks.map(b => ({
    ...b,
    files: ['**/*.tsx'],
  }));
  assert.deepEqual(messageIds(`<YStack gap="$3" />`, consumed), [
    'stackElement',
  ]);
});
