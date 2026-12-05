import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint} from 'eslint';

import noMarginSpacingPlugin, {
  marginProps,
} from '../dist/no-margin-spacing-plugin.js';
import {noMarginSpacing} from '../dist/index.js';

// Behavior tests for the ported no-margin-spacing rule (issue #90),
// carried over from the design-system's `noMarginSpacing.test.ts`
// (design-system #209): inter-item spacing belongs to the parent
// (gap/padding), not to margins on individual elements.
//
// Driven through ESLint's Linter on plain-JSX snippets: the default
// parser cannot parse TypeScript syntax, but the rule operates
// purely on JSX nodes, so JSX snippets exercise it fully. The DS
// suite's two config-level cases (the DS repo's own
// eslint.config.ts wiring, and dormancy under that repo's config)
// do not carry over — they tested the design-system repo's config,
// not this package. Their counterparts here are the shipped-config
// cases at the bottom: the fragment registers the rule at 'warn'
// with no baked-in `files:` globs, and a consumer's own scoping
// (plus its story off blocks) decides where it fires.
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
        'no-margin-spacing': noMarginSpacingPlugin as unknown as ESLint.Plugin,
      },
      rules: {'no-margin-spacing/no-margin-spacing': severity},
    },
  ];
}

const atError = withSeverity('error');

test('no-margin-spacing: the margin-prop set covers the full margin family', () => {
  const marginNames = [
    'margin',
    'marginTop',
    'marginBottom',
    'marginLeft',
    'marginRight',
    'marginHorizontal',
    'marginVertical',
    'marginStart',
    'marginEnd',
    'marginInline',
    'marginInlineStart',
    'marginInlineEnd',
    'marginBlock',
    'marginBlockStart',
    'marginBlockEnd',
  ];
  for (const name of marginNames) {
    assert.ok(marginProps.has(name), `${name} must count as a margin prop`);
  }
});

test('no-margin-spacing: the margin-prop set excludes padding, gap, offsets and scroll margins', () => {
  const otherNames = [
    'padding',
    'paddingTop',
    'paddingBlockEnd',
    'gap',
    'top',
    'right',
    'scrollMargin',
    'scrollMarginTop',
  ];
  for (const name of otherNames) {
    assert.ok(
      !marginProps.has(name),
      `${name} must NOT count as a margin prop`,
    );
  }
});

test('no-margin-spacing: margin props are banned on any element, token values included', () => {
  assert.deepEqual(messageIds(`<YStack marginBottom="$4" />`, atError), [
    'marginProp',
  ]);
  assert.deepEqual(messageIds(`<Text marginTop={8} />`, atError), [
    'marginProp',
  ]);
  assert.deepEqual(messageIds(`<Card marginBlockEnd="$3" />`, atError), [
    'marginProp',
  ]);
  assert.deepEqual(messageIds(`<XStack marginInlineStart="$3" />`, atError), [
    'marginProp',
  ]);
  assert.deepEqual(messageIds(`<YStack marginStart="$8" />`, atError), [
    'marginProp',
  ]);
  assert.deepEqual(messageIds(`<YStack marginVertical="$4" />`, atError), [
    'marginProp',
  ]);
});

test('no-margin-spacing: margin keys inside style objects are banned', () => {
  assert.deepEqual(
    messageIds(`<Image style={{ marginBottom: 16, height: 192 }} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(`<View style={cond ? { marginTop: 8 } : {}} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(`<View style={{ margin: 4, marginTop: 2 }} />`, atError),
    ['marginKey', 'marginKey'],
  );
});

test('no-margin-spacing: margin keys inside media, variant and pseudo style objects are banned', () => {
  assert.deepEqual(messageIds(`<View $gtSm={{ marginTop: 8 }} />`, atError), [
    'marginKey',
  ]);
  assert.deepEqual(messageIds(`<Card hoverStyle={{ margin: 4 }} />`, atError), [
    'marginKey',
  ]);
  assert.deepEqual(
    messageIds(`<View pressStyle={{ opacity: 0.8 }} />`, atError),
    [],
  );
});

test('no-margin-spacing: margin keys in spread objects are banned; unseen objects are out of sight', () => {
  assert.deepEqual(messageIds(`<View {...{ marginTop: 8 }} />`, atError), [
    'marginKey',
  ]);
  assert.deepEqual(
    messageIds(`<View {...(cond ? { marginBlockEnd: 4 } : {})} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(messageIds(`<View {...spacingProps} />`, atError), []);
  assert.deepEqual(messageIds(`<View style={sharedStyle} />`, atError), []);
});

test('no-margin-spacing: margin keys inside objects spread into a style object are banned', () => {
  assert.deepEqual(
    messageIds(`<View style={{ ...{ marginTop: 8 } }} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(
      `<View style={{ ...(cond ? { marginTop: 8 } : {}) }} />`,
      atError,
    ),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(`<View $gtSm={{ ...{ marginBlockEnd: 4 } }} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(`<View style={{ ...sharedStyle }} />`, atError),
    [],
  );
});

test('no-margin-spacing: inline objects on non-style attributes are data, not styling', () => {
  assert.deepEqual(
    messageIds(`<Widget options={{ marginTop: 8 }} />`, atError),
    [],
  );
  assert.deepEqual(messageIds(`<Widget data={{ margin: 4 }} />`, atError), []);
  assert.deepEqual(
    messageIds(`<View contentContainerStyle={{ marginTop: 8 }} />`, atError),
    ['marginKey'],
  );
});

test('no-margin-spacing: margin keys inside style arrays are banned', () => {
  assert.deepEqual(messageIds(`<View style={[{ marginTop: 8 }]} />`, atError), [
    'marginKey',
  ]);
  assert.deepEqual(
    messageIds(`<View style={[baseStyle, { marginTop: 8 }]} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(messageIds(`<View style={[baseStyle]} />`, atError), []);
});

test('no-margin-spacing: style-bearing properties nested in spread objects are inspected; data properties are not', () => {
  assert.deepEqual(
    messageIds(`<View {...{ style: { marginTop: 8 } }} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(`<View {...{ hoverStyle: { margin: 4 } }} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(`<View {...{ options: { marginTop: 8 } }} />`, atError),
    [],
  );
});

test('no-margin-spacing: namespaced attribute names are skipped, not crashed on', () => {
  assert.deepEqual(messageIds(`<svg xlink:href="#icon" />`, atError), []);
  assert.deepEqual(
    messageIds(`<svg xlink:href="#icon" marginTop={8} />`, atError),
    ['marginProp'],
  );
});

test('no-margin-spacing: computed property keys are classified only when statically known', () => {
  // A member-expression key has no static name — no crash, no report.
  assert.deepEqual(
    messageIds(`<View style={{ [styles.key]: 8 }} />`, atError),
    [],
  );
  // A computed identifier is a variable name, not the key itself:
  // the object it labels may be a data prop, so it stays unchecked.
  assert.deepEqual(
    messageIds(`<View {...{ [style]: { marginTop: 8 } }} />`, atError),
    [],
  );
  // A computed string Literal IS the key, statically known.
  assert.deepEqual(
    messageIds(`<View style={{ ["marginTop"]: 8 }} />`, atError),
    ['marginKey'],
  );
});

test('no-margin-spacing: visible objects on either side of a logical style expression are inspected', () => {
  assert.deepEqual(
    messageIds(`<View style={fallback || { marginTop: 8 }} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(`<View style={{ marginTop: 8 } || fallback} />`, atError),
    ['marginKey'],
  );
  assert.deepEqual(
    messageIds(`<View style={maybe ?? { marginTop: 8 }} />`, atError),
    ['marginKey'],
  );
  // `a && b` never applies a left-hand object (objects are truthy).
  assert.deepEqual(
    messageIds(`<View style={{ marginTop: 8 } && fallback} />`, atError),
    [],
  );
});

test('no-margin-spacing: margin keys inside arrays spread into style arrays are banned', () => {
  assert.deepEqual(
    messageIds(`<View style={[...[{ marginTop: 8 }]]} />`, atError),
    ['marginKey'],
  );
});

test('no-margin-spacing: marginTrim is not a margin: it trims children\u2019s margins, it adds none', () => {
  assert.deepEqual(messageIds(`<View marginTrim="block" />`, atError), []);
  assert.deepEqual(
    messageIds(`<View style={{ marginTrim: "block" }} />`, atError),
    [],
  );
});

test('no-margin-spacing: gap, padding and positioning offsets are untouched', () => {
  assert.deepEqual(messageIds(`<YStack gap="$3" padding="$4" />`, atError), []);
  assert.deepEqual(messageIds(`<YStack paddingBlockEnd="$3" />`, atError), []);
  assert.deepEqual(
    messageIds(`<View position="absolute" top={8} right={8} />`, atError),
    [],
  );
  assert.deepEqual(
    messageIds(`<Text variant="heading" color="$primary" />`, atError),
    [],
  );
});

test('no-margin-spacing: the rule only applies where the consumer scopes it', () => {
  // The shipped fragment carries no `files:` globs; the consumer
  // attaches its own (here: the design system's component globs).
  const scoped: Linter.Config[] = noMarginSpacing.map(block => ({
    ...block,
    files: ['src/widgets/**/*.tsx', 'src/views/**/*.tsx', 'src/pages/**/*.tsx'],
  }));
  assert.deepEqual(messageIds(`<YStack marginTop="$4" />`, scoped), [
    'marginProp',
  ]);
  for (const filename of ['src/tokens/example.tsx', 'src/icons/example.tsx']) {
    const messages = linter.verify(
      `<YStack marginTop="$4" />`,
      [jsxLang, ...scoped],
      {
        filename,
      },
    );
    const ruleReports = messages.filter(
      message => message.ruleId === 'no-margin-spacing/no-margin-spacing',
    );
    assert.deepEqual(ruleReports, []);
  }
});

test('no-margin-spacing: a consumer story off block wins over the shipped fragment', () => {
  // The design system's recorded exemption shape (#209): story
  // files lay out demo content, so the rule is off for them in
  // the consumer's config.
  const consumed: Linter.Config[] = [
    ...noMarginSpacing.map(block => ({
      ...block,
      files: ['src/widgets/**/*.tsx'],
    })),
    {
      files: ['src/widgets/**/*.stories.tsx'],
      rules: {'no-margin-spacing/no-margin-spacing': 'off'},
    },
  ];
  assert.deepEqual(messageIds(`<YStack marginTop="$4" />`, consumed), [
    'marginProp',
  ]);
  assert.deepEqual(
    messageIds(
      `<YStack marginTop="$4" />`,
      consumed,
      'src/widgets/Example.stories.tsx',
    ),
    [],
  );
});

test('no-margin-spacing: shipped severity is warn, with no baked-in file globs', () => {
  assert.equal(noMarginSpacing.length, 1);
  const [block] = noMarginSpacing;
  assert.ok(block);
  assert.ok(!('files' in block), 'the fragment must not bake in file globs');
  assert.deepEqual(block.rules, {
    'no-margin-spacing/no-margin-spacing': 'warn',
  });
  // Linting through the shipped fragment requires a consumer's
  // `files:` glob before ESLint matches .tsx files (the `node`
  // export's rules-only shape has the same property).
  const consumed: Linter.Config[] = noMarginSpacing.map(b => ({
    ...b,
    files: ['**/*.tsx'],
  }));
  assert.deepEqual(messageIds(`<YStack marginTop="$4" />`, consumed), [
    'marginProp',
  ]);
});
