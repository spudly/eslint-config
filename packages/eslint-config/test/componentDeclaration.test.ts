import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';
import tseslint from 'typescript-eslint';

import componentDeclarationPlugin from '../dist/component-declaration-plugin.js';
import {react} from '../dist/index.js';

// Behavior tests for the component-declaration rule (issue #76;
// Stephen's directive, 2026-12-04): React function components
// must be const arrow functions typed with FC<Props> — no
// `function` declarations for components, no untyped arrow
// components.
//
// Driven through ESLint's Linter with the typescript-eslint
// parser (no type information / project service — the rule is
// purely syntactic): the canonical form carries a TypeScript
// type annotation, so the plain-JS parser used by the sibling
// rules' tests cannot parse the snippets here.
const linter = new Linter();

type RuleOptions = {onlyExported?: boolean};
type RuleEntry = 'warn' | ['warn', RuleOptions];

function configWith(ruleEntry: RuleEntry): LinterTypes.Config[] {
  return [
    {
      files: ['**/*.{ts,tsx,jsx}'],
      plugins: {
        'component-declaration':
          componentDeclarationPlugin as unknown as ESLint.Plugin,
      },
      languageOptions: {
        parser: tseslint.parser as unknown as LinterTypes.Parser,
        parserOptions: {
          ecmaVersion: 2022,
          sourceType: 'module',
          ecmaFeatures: {jsx: true},
        },
      },
      rules: {'component-declaration/component-declaration': ruleEntry},
    },
  ];
}

function messageIds(
  code: string,
  ruleEntry: RuleEntry = 'warn',
): (string | undefined)[] {
  return linter
    .verify(code, configWith(ruleEntry), {filename: 'src/widgets/Example.tsx'})
    .filter(
      message =>
        message.ruleId === 'component-declaration/component-declaration',
    )
    .map(message => message.messageId);
}

const FC_IMPORT = `import type {FC} from 'react';`;

test('component-declaration: the canonical FC form passes', () => {
  const code = [
    FC_IMPORT,
    `export const GuestLead: FC<GuestLeadProps> = ({name}) => <section>{name}</section>;`,
  ].join('\n');
  assert.deepEqual(messageIds(code), []);
  // React.FC qualified form, block body.
  const qualified = [
    `import React from 'react';`,
    `export const GuestLead: React.FC<GuestLeadProps> = ({name}) => { return <section>{name}</section>; };`,
  ].join('\n');
  assert.deepEqual(messageIds(qualified), []);
  // Non-exported helper in canonical form passes too.
  const helper = [
    FC_IMPORT,
    `const Badge: FC<BadgeProps> = ({label}) => <span>{label}</span>;`,
    `export const Card: FC<CardProps> = () => <Badge label="x" />;`,
  ].join('\n');
  assert.deepEqual(messageIds(helper), []);
});

test('component-declaration: function declarations for components are flagged', () => {
  assert.deepEqual(
    messageIds(
      `export function GuestLead({name}) { return <section>{name}</section>; }`,
    ),
    ['functionDeclaration'],
  );
  assert.deepEqual(
    messageIds(
      `function GuestLead({name}) { return <section>{name}</section>; }`,
    ),
    ['functionDeclaration'],
  );
  assert.deepEqual(
    messageIds(`export default function GuestLead() { return <section />; }`),
    ['functionDeclaration'],
  );
  // Function expression assigned to a const is the same violation.
  assert.deepEqual(
    messageIds(
      `export const GuestLead = function ({name}) { return <section>{name}</section>; };`,
    ),
    ['functionDeclaration'],
  );
});

test('component-declaration: untyped arrow components are flagged', () => {
  assert.deepEqual(
    messageIds(
      `export const GuestLead = ({name}) => <section>{name}</section>;`,
    ),
    ['missingFc'],
  );
  assert.deepEqual(
    messageIds(
      `export const GuestLead = ({name}) => { return <section>{name}</section>; };`,
    ),
    ['missingFc'],
  );
  // Conditional JSX return still counts as a component.
  assert.deepEqual(
    messageIds(
      `export const GuestLead = ({name}) => name ? <section>{name}</section> : null;`,
    ),
    ['missingFc'],
  );
});

test('component-declaration: arrows annotated with a non-FC type are flagged', () => {
  const code = [
    `type GuestLeadComponent = (props: GuestLeadProps) => ReactNode;`,
    `export const GuestLead: GuestLeadComponent = ({name}) => <section>{name}</section>;`,
  ].join('\n');
  assert.deepEqual(messageIds(code), ['notFc']);
});

test('component-declaration: non-exported helper components are checked by default', () => {
  const code = [
    `const Badge = ({label}) => <span>{label}</span>;`,
    FC_IMPORT,
    `export const Card: FC<CardProps> = () => <Badge label="x" />;`,
  ].join('\n');
  assert.deepEqual(messageIds(code), ['missingFc']);
  assert.deepEqual(
    messageIds(`function Badge({label}) { return <span>{label}</span>; }`),
    ['functionDeclaration'],
  );
});

test('component-declaration: onlyExported exempts non-exported helpers', () => {
  const entry: RuleEntry = ['warn', {onlyExported: true}];
  const helperOnly = `const Badge = ({label}) => <span>{label}</span>;`;
  assert.deepEqual(messageIds(helperOnly, entry), []);
  // Exported through a specifier list still counts as exported.
  const listed = [
    `const Badge = ({label}) => <span>{label}</span>;`,
    `export {Badge};`,
  ].join('\n');
  assert.deepEqual(messageIds(listed, entry), ['missingFc']);
  // Exported untyped components are still flagged.
  assert.deepEqual(
    messageIds(
      `export const Badge = ({label}) => <span>{label}</span>;`,
      entry,
    ),
    ['missingFc'],
  );
});

test('component-declaration: generic components are exempt', () => {
  assert.deepEqual(
    messageIds(
      `export const List = <T,>({items}: ListProps<T>) => <ul>{items}</ul>;`,
    ),
    [],
  );
  assert.deepEqual(
    messageIds(
      `export function List<T>({items}: ListProps<T>) { return <ul>{items}</ul>; }`,
    ),
    [],
  );
});

test('component-declaration: call-wrapped components are exempt', () => {
  const code = [
    `import {memo, forwardRef} from 'react';`,
    `export const GuestLead = memo(({name}) => <section>{name}</section>);`,
    `export const Field = forwardRef((props, ref) => <input ref={ref} />);`,
  ].join('\n');
  assert.deepEqual(messageIds(code), []);
});

test('component-declaration: non-components are not flagged', () => {
  // PascalCase helpers that never return JSX.
  assert.deepEqual(
    messageIds(`export function FormatPrice(value) { return '$' + value; }`),
    [],
  );
  assert.deepEqual(
    messageIds(`export const BuildConfig = () => ({debug: true});`),
    [],
  );
  // Lowercase functions are never components.
  assert.deepEqual(
    messageIds(`export function formatPrice(value) { return '$' + value; }`),
    [],
  );
  assert.deepEqual(messageIds(`export const helper = () => <span />;`), []);
  // A nested callback returning JSX is not the outer component:
  // the outer PascalCase arrow does not return JSX itself.
  const nested = [
    `export const BuildRenderer = () => {`,
    `  const render = () => <span />;`,
    `  return render;`,
    `};`,
  ].join('\n');
  assert.deepEqual(messageIds(nested), []);
});

test('component-declaration: shipped react export registers the rule at warn and it fires', () => {
  const blocks = react.filter(
    block =>
      block.rules &&
      'component-declaration/component-declaration' in block.rules,
  );
  assert.equal(blocks.length, 1);
  const [block] = blocks;
  assert.ok(block);
  assert.equal(
    block.rules?.['component-declaration/component-declaration'],
    'warn',
  );
  assert.ok(block.plugins?.['component-declaration']);
  const messages = linter.verify(
    `export const GuestLead = ({name}) => <section>{name}</section>;`,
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
  assert.ok(
    messages.some(
      m =>
        m.ruleId === 'component-declaration/component-declaration' &&
        m.messageId === 'missingFc',
    ),
  );
});
