import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';
import tseslint from 'typescript-eslint';

import componentPropsTsdocPlugin from '../dist/component-props-tsdoc-plugin.js';
import {react} from '../dist/index.js';

// Behavior tests for the component-props-tsdoc rule (issue #95):
// every property declared in an exported React component's props
// type must carry a TSDoc block comment with a non-empty
// description. Driven through the typescript-eslint parser like
// the component-declaration tests — the rule is purely syntactic
// (no type information), but its snippets are TypeScript.
const linter = new Linter();

const RULE_ID = 'component-props-tsdoc/component-props-tsdoc';

function config(): LinterTypes.Config[] {
  return [
    {
      files: ['**/*.{ts,tsx,jsx}'],
      plugins: {
        'component-props-tsdoc':
          componentPropsTsdocPlugin as unknown as ESLint.Plugin,
      },
      languageOptions: {
        parser: tseslint.parser as unknown as LinterTypes.Parser,
        parserOptions: {
          ecmaVersion: 2022,
          sourceType: 'module',
          ecmaFeatures: {jsx: true},
        },
      },
      rules: {[RULE_ID]: 'warn'},
    },
  ];
}

function reports(code: string) {
  return linter
    .verify(code, config(), {filename: 'src/widgets/Example.tsx'})
    .filter(message => message.ruleId === RULE_ID)
    .map(message => message.message);
}

const DOCUMENTED = [
  `type GuestLeadProps = {`,
  `  /** The guest's display name. */`,
  `  name: string;`,
  `  /**`,
  `   * Whether the lead is highlighted.`,
  `   * @default false`,
  `   */`,
  `  highlighted?: boolean;`,
  `};`,
  `export const GuestLead = ({name}: GuestLeadProps) => <section>{name}</section>;`,
].join('\n');

test('component-props-tsdoc: fully documented props pass', () => {
  assert.deepEqual(reports(DOCUMENTED), []);
});

test('component-props-tsdoc: an undocumented prop is flagged once, naming the prop and component', () => {
  const code = [
    `type GuestLeadProps = {`,
    `  /** The guest's display name. */`,
    `  name: string;`,
    `  highlighted?: boolean;`,
    `};`,
    `export const GuestLead = ({name}: GuestLeadProps) => <section>{name}</section>;`,
  ].join('\n');
  const found = reports(code);
  assert.equal(found.length, 1);
  assert.match(found[0] ?? '', /'highlighted'/);
  assert.match(found[0] ?? '', /'GuestLead'/);
});

test('component-props-tsdoc: empty and tag-only TSDoc blocks do not satisfy the rule', () => {
  const code = [
    `type P = {`,
    `  /** */`,
    `  a: string;`,
    `  /** @deprecated */`,
    `  b: string;`,
    `  /* A plain block comment is not TSDoc. */`,
    `  c: string;`,
    `  // A line comment is not TSDoc.`,
    `  d: string;`,
    `};`,
    `export const Widget = (props: P) => <div>{props.a}</div>;`,
  ].join('\n');
  assert.equal(reports(code).length, 4);
});

test('component-props-tsdoc: FC-annotated components resolve props from the FC type argument', () => {
  const code = [
    `import type {FC} from 'react';`,
    `type BadgeProps = {label: string};`,
    `export const Badge: FC<BadgeProps> = ({label}) => <span>{label}</span>;`,
  ].join('\n');
  assert.equal(reports(code).length, 1);
  const inline = [
    `import type {FC} from 'react';`,
    `export const Badge: FC<{label: string}> = ({label}) => <span>{label}</span>;`,
  ].join('\n');
  assert.equal(reports(inline).length, 1);
});

test('component-props-tsdoc: inline object props types are checked', () => {
  const code = `export const Badge = ({label}: {label: string}) => <span>{label}</span>;`;
  assert.equal(reports(code).length, 1);
});

test('component-props-tsdoc: interface props are checked, inherited members are not re-flagged', () => {
  const code = [
    `interface BaseProps {`,
    `  undocumentedBase: string;`,
    `}`,
    `interface BadgeProps extends BaseProps {`,
    `  /** The badge label. */`,
    `  label: string;`,
    `  count: number;`,
    `}`,
    `export const Badge = (props: BadgeProps) => <span>{props.label}</span>;`,
  ].join('\n');
  const found = reports(code);
  assert.equal(found.length, 1);
  assert.match(found[0] ?? '', /'count'/);
});

test('component-props-tsdoc: intersection members declared inline are checked, named members are not re-flagged', () => {
  const code = [
    `type BaseProps = {undocumentedBase: string};`,
    `type BadgeProps = BaseProps & {`,
    `  /** The badge label. */`,
    `  label: string;`,
    `  count: number;`,
    `};`,
    `export const Badge = (props: BadgeProps) => <span>{props.label}</span>;`,
  ].join('\n');
  const found = reports(code);
  assert.equal(found.length, 1);
  assert.match(found[0] ?? '', /'count'/);
});

test('component-props-tsdoc: a props type shared by two components is reported once', () => {
  const code = [
    `type SharedProps = {label: string};`,
    `export const Badge = (props: SharedProps) => <span>{props.label}</span>;`,
    `export const Chip = (props: SharedProps) => <span>{props.label}</span>;`,
  ].join('\n');
  assert.equal(reports(code).length, 1);
});

test('component-props-tsdoc: function declarations and call-wrapped components are checked', () => {
  assert.equal(
    reports(
      `export function Badge(props: {label: string}) { return <span>{props.label}</span>; }`,
    ).length,
    1,
  );
  const wrapped = [
    `import {memo} from 'react';`,
    `type BadgeProps = {label: string};`,
    `export const Badge = memo((props: BadgeProps) => <span>{props.label}</span>);`,
  ].join('\n');
  assert.equal(reports(wrapped).length, 1);
});

test('component-props-tsdoc: export through a specifier list counts as exported', () => {
  const code = [
    `type BadgeProps = {label: string};`,
    `const Badge = (props: BadgeProps) => <span>{props.label}</span>;`,
    `export {Badge};`,
  ].join('\n');
  assert.equal(reports(code).length, 1);
});

test('component-props-tsdoc: non-exported components and non-components are not checked', () => {
  const helper = [
    `type BadgeProps = {label: string};`,
    `const Badge = (props: BadgeProps) => <span>{props.label}</span>;`,
    `export const Card = () => <div />;`,
  ].join('\n');
  assert.deepEqual(reports(helper), []);
  // PascalCase helpers that never return JSX are not components.
  assert.deepEqual(
    reports(
      `export const BuildBadge = (props: {label: string}) => props.label;`,
    ),
    [],
  );
  // Lowercase functions are never components.
  assert.deepEqual(
    reports(
      `export const badge = (props: {label: string}) => <span>{props.label}</span>;`,
    ),
    [],
  );
  // Untyped props parameters resolve no props type.
  assert.deepEqual(
    reports(`export const Badge = ({label}) => <span>{label}</span>;`),
    [],
  );
});

test('component-props-tsdoc: imported props types are left to their own module', () => {
  const code = [
    `import type {BadgeProps} from './Badge.types';`,
    `export const Badge = (props: BadgeProps) => <span>{props.label}</span>;`,
  ].join('\n');
  assert.deepEqual(reports(code), []);
});

test('component-props-tsdoc: shipped react export registers the rule at warn and it fires', () => {
  const blocks = react.filter(block => block.rules && RULE_ID in block.rules);
  assert.equal(blocks.length, 1);
  const [block] = blocks;
  assert.ok(block);
  assert.equal(block.rules?.[RULE_ID], 'warn');
  assert.ok(block.plugins?.['component-props-tsdoc']);
  const messages = linter.verify(
    [
      `type BadgeProps = {label: string};`,
      `export const Badge = (props: BadgeProps) => <span>{props.label}</span>;`,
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
    {filename: 'fixture.tsx'},
  );
  assert.ok(messages.some(m => m.ruleId === RULE_ID));
});
