import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';
import tseslint from 'typescript-eslint';

import oneComponentPerModulePlugin from '../dist/one-component-per-module-plugin.js';
import {react} from '../dist/index.js';

// Behavior tests for the one-component-per-module rule (issue
// #77; Stephen's directive, 2026-12-04): a module exports at
// most one React component, and the module (file) is named after
// the component it exports.
//
// Driven through ESLint's Linter with the typescript-eslint
// parser (no type information / project service — the rule is
// purely syntactic), with an explicit filename per case: the
// file-name check is the point of half the rule.
const linter = new Linter();

type RuleOptions = {
  checkFileName?: boolean;
  exemptIndexFiles?: boolean;
  exemptStoryFiles?: boolean;
  exemptTestFiles?: boolean;
};
type RuleEntry = 'warn' | ['warn', RuleOptions];

function configWith(ruleEntry: RuleEntry): LinterTypes.Config[] {
  return [
    {
      files: ['**/*.{ts,tsx,jsx}'],
      plugins: {
        'one-component-per-module':
          oneComponentPerModulePlugin as unknown as ESLint.Plugin,
      },
      languageOptions: {
        parser: tseslint.parser as unknown as LinterTypes.Parser,
        parserOptions: {
          ecmaVersion: 2022,
          sourceType: 'module',
          ecmaFeatures: {jsx: true},
        },
      },
      rules: {'one-component-per-module/one-component-per-module': ruleEntry},
    },
  ];
}

function messageIds(
  code: string,
  filename: string,
  ruleEntry: RuleEntry = 'warn',
): (string | undefined)[] {
  return linter
    .verify(code, configWith(ruleEntry), {filename})
    .filter(
      message =>
        message.ruleId === 'one-component-per-module/one-component-per-module',
    )
    .map(message => message.messageId);
}

const FC_IMPORT = `import type {FC} from 'react';`;
const GUEST_LEAD = [
  FC_IMPORT,
  `export const GuestLead: FC<GuestLeadProps> = ({name}) => <section>{name}</section>;`,
].join('\n');

test('one-component-per-module: a single component in its named module passes', () => {
  assert.deepEqual(messageIds(GUEST_LEAD, 'src/widgets/GuestLead.tsx'), []);
  // Function declaration form is still a component for counting
  // (its declaration form is #76's rule's business, not this one).
  assert.deepEqual(
    messageIds(
      `export function GuestLead({name}) { return <section>{name}</section>; }`,
      'GuestLead.tsx',
    ),
    [],
  );
  // Default export, inline and by reference.
  assert.deepEqual(
    messageIds(
      `export default function GuestLead() { return <section />; }`,
      'GuestLead.tsx',
    ),
    [],
  );
  const byReference = [
    FC_IMPORT,
    `const GuestLead: FC<GuestLeadProps> = () => <section />;`,
    `export default GuestLead;`,
  ].join('\n');
  assert.deepEqual(messageIds(byReference, 'GuestLead.tsx'), []);
  // Exported through a specifier list.
  const listed = [
    FC_IMPORT,
    `const GuestLead: FC<GuestLeadProps> = () => <section />;`,
    `export {GuestLead};`,
  ].join('\n');
  assert.deepEqual(messageIds(listed, 'GuestLead.tsx'), []);
  // Call-wrapped components count, and pass in their named module.
  assert.deepEqual(
    messageIds(
      `import {memo} from 'react';\nexport const GuestLead = memo(() => <section />);`,
      'GuestLead.tsx',
    ),
    [],
  );
  // Class components count too.
  assert.deepEqual(
    messageIds(
      `import {Component} from 'react';\nexport class GuestLead extends Component { render() { return <section />; } }`,
      'GuestLead.tsx',
    ),
    [],
  );
});

test('one-component-per-module: a component in a differently named module is flagged', () => {
  assert.deepEqual(messageIds(GUEST_LEAD, 'src/widgets/Widget.tsx'), [
    'fileNameMismatch',
  ]);
  // Case-sensitive: guestlead.tsx is not GuestLead.tsx.
  assert.deepEqual(messageIds(GUEST_LEAD, 'guestlead.tsx'), [
    'fileNameMismatch',
  ]);
  assert.deepEqual(
    messageIds(
      `export const GuestLead = () => <section />;`,
      'src/widgets/Widget.tsx',
    ),
    ['fileNameMismatch'],
  );
});

test('one-component-per-module: checkFileName false turns off only the name check', () => {
  const entry: RuleEntry = ['warn', {checkFileName: false}];
  assert.deepEqual(messageIds(GUEST_LEAD, 'src/widgets/Widget.tsx', entry), []);
  const two = [
    GUEST_LEAD,
    `export const Badge = () => <span />;`,
  ].join('\n');
  assert.deepEqual(messageIds(two, 'GuestLead.tsx', entry), [
    'multipleComponents',
  ]);
});

test('one-component-per-module: exporting two components is flagged on the second', () => {
  const two = [GUEST_LEAD, `export const Badge = () => <span />;`].join('\n');
  assert.deepEqual(messageIds(two, 'GuestLead.tsx'), ['multipleComponents']);
  // A second component exported through a specifier list counts.
  const listed = [
    GUEST_LEAD,
    `const Badge = () => <span />;`,
    `export {Badge};`,
  ].join('\n');
  assert.deepEqual(messageIds(listed, 'GuestLead.tsx'), ['multipleComponents']);
  // Three exported components: one report per extra component.
  const three = [
    two,
    `export function Card() { return <article />; }`,
  ].join('\n');
  assert.deepEqual(messageIds(three, 'GuestLead.tsx'), [
    'multipleComponents',
    'multipleComponents',
  ]);
});

test('one-component-per-module: non-exported helper components do not count', () => {
  const withHelper = [
    `const Badge = () => <span />;`,
    GUEST_LEAD,
  ].join('\n');
  assert.deepEqual(messageIds(withHelper, 'GuestLead.tsx'), []);
});

test('one-component-per-module: modules exporting no component are untouched', () => {
  assert.deepEqual(
    messageIds(
      `export const formatPrice = (value) => '$' + value;`,
      'src/utils/formatPrice.ts',
    ),
    [],
  );
  // Hooks are not components.
  assert.deepEqual(
    messageIds(
      `export const useGuestLead = () => ({name: 'x'});`,
      'src/hooks/useGuestLead.ts',
    ),
    [],
  );
  // A PascalCase helper that never returns JSX is not a component.
  assert.deepEqual(
    messageIds(
      `export const BuildConfig = () => ({debug: true});`,
      'src/config/BuildConfig.ts',
    ),
    [],
  );
});

test('one-component-per-module: barrel re-exports do not count', () => {
  const barrel = [
    `export {GuestLead} from './GuestLead';`,
    `export {Badge} from './Badge';`,
    `export * from './Card';`,
  ].join('\n');
  assert.deepEqual(messageIds(barrel, 'src/widgets/components.ts'), []);
});

test('one-component-per-module: index modules are exempt by default', () => {
  const two = [GUEST_LEAD, `export const Badge = () => <span />;`].join('\n');
  assert.deepEqual(messageIds(two, 'src/widgets/index.tsx'), []);
  assert.deepEqual(messageIds(GUEST_LEAD, 'src/widgets/index.tsx'), []);
  // Turning the exemption off counts (and name-checks) an index module.
  const entry: RuleEntry = ['warn', {exemptIndexFiles: false}];
  // (ESLint sorts reports by location: the name mismatch on the
  // first component precedes the extra-component report.)
  assert.deepEqual(messageIds(two, 'src/widgets/index.tsx', entry), [
    'fileNameMismatch',
    'multipleComponents',
  ]);
});

test('one-component-per-module: test files are exempt by default', () => {
  const two = [GUEST_LEAD, `export const Badge = () => <span />;`].join('\n');
  assert.deepEqual(messageIds(two, 'GuestLead.test.tsx'), []);
  assert.deepEqual(messageIds(two, 'GuestLead.spec.tsx'), []);
  assert.deepEqual(messageIds(two, '__tests__/fixtures.tsx'), []);
  const entry: RuleEntry = ['warn', {exemptTestFiles: false}];
  assert.deepEqual(messageIds(two, 'GuestLead.test.tsx', entry), [
    'multipleComponents',
  ]);
});

test('one-component-per-module: story files are exempt by default', () => {
  const story = [
    `export default {title: 'GuestLead'};`,
    GUEST_LEAD,
    `export const Badge = () => <span />;`,
  ].join('\n');
  assert.deepEqual(messageIds(story, 'GuestLead.stories.tsx'), []);
  const entry: RuleEntry = ['warn', {exemptStoryFiles: false}];
  assert.deepEqual(messageIds(story, 'GuestLead.stories.tsx', entry), [
    'multipleComponents',
  ]);
});

test('one-component-per-module: anonymous default exports count but skip the name check', () => {
  assert.deepEqual(
    messageIds(`export default () => <section />;`, 'Anything.tsx'),
    [],
  );
  const mixed = [
    `export default () => <section />;`,
    `export const Badge = () => <span />;`,
  ].join('\n');
  assert.deepEqual(messageIds(mixed, 'Anything.tsx'), ['multipleComponents']);
});

test('one-component-per-module: shipped react export registers the rule at warn and it fires', () => {
  const blocks = react.filter(
    block =>
      block.rules &&
      'one-component-per-module/one-component-per-module' in block.rules,
  );
  assert.equal(blocks.length, 1);
  const [block] = blocks;
  assert.ok(block);
  assert.equal(
    block.rules?.['one-component-per-module/one-component-per-module'],
    'warn',
  );
  assert.ok(block.plugins?.['one-component-per-module']);
  const messages = linter.verify(
    [
      `export const GuestLead = () => <section />;`,
      `export const Badge = () => <span />;`,
    ].join('\n'),
    [
      ...react,
      {
        languageOptions: {
          parser: tseslint.parser as unknown as LinterTypes.Parser,
          parserOptions: {ecmaFeatures: {jsx: true}},
        },
      },
    ] as LinterTypes.Config[],
    {filename: 'GuestLead.tsx'},
  );
  assert.ok(
    messages.some(
      m =>
        m.ruleId === 'one-component-per-module/one-component-per-module' &&
        m.messageId === 'multipleComponents',
    ),
  );
});
