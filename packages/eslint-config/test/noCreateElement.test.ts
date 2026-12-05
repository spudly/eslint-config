import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';
import tseslint from 'typescript-eslint';

import {react} from '../dist/index.js';
import noCreateElementPlugin from '../dist/no-create-element-plugin.js';

// Behavior tests for the no-create-element rule (issue #75;
// Stephen's directive, 2026-12-04): component code is written in
// JSX, not assembled with React.createElement / createElement
// calls and not invoked as plain functions. For createElement,
// only callees provably bound to React's createElement are
// flagged; for direct invocation, imported PascalCase bindings
// are treated as components, while local PascalCase bindings
// must be components per the shared detection (returns JSX or
// FC-typed). The false-positive guards (unrelated createElement
// identifiers, other objects' createElement methods, shadowed
// React bindings, lowercase helpers, hooks, PascalCase
// factories/classes) are tested as first-class cases.
//
// Driven through ESLint's Linter on plain-JS snippets, except
// the FC-annotation cases, which need the typescript-eslint
// parser (mirroring componentDeclaration.test.ts).
const linter = new Linter();

type RuleOptions = {allowFiles?: string[]; allowFunctions?: string[]};
type RuleEntry = 'warn' | ['warn', RuleOptions];

function configWith(ruleEntry: RuleEntry): LinterTypes.Config[] {
  return [
    {
      files: ['**/*.{ts,tsx,jsx}'],
      plugins: {
        'no-create-element': noCreateElementPlugin as unknown as ESLint.Plugin,
      },
      languageOptions: {
        parserOptions: {
          ecmaVersion: 2022,
          sourceType: 'module',
          ecmaFeatures: {jsx: true},
        },
      },
      rules: {'no-create-element/no-create-element': ruleEntry},
    },
  ];
}

function messageIds(
  code: string,
  ruleEntry: RuleEntry = 'warn',
  filename = 'src/widgets/Example.tsx',
): (string | undefined)[] {
  return linter
    .verify(code, configWith(ruleEntry), {filename})
    .map(message => message.messageId);
}

function tsConfigWith(ruleEntry: RuleEntry): LinterTypes.Config[] {
  return [
    {
      files: ['**/*.{ts,tsx,jsx}'],
      plugins: {
        'no-create-element': noCreateElementPlugin as unknown as ESLint.Plugin,
      },
      languageOptions: {
        parser: tseslint.parser as unknown as LinterTypes.Parser,
        parserOptions: {
          ecmaVersion: 2022,
          sourceType: 'module',
          ecmaFeatures: {jsx: true},
        },
      },
      rules: {'no-create-element/no-create-element': ruleEntry},
    },
  ];
}

function tsMessageIds(
  code: string,
  ruleEntry: RuleEntry = 'warn',
): (string | undefined)[] {
  return linter
    .verify(code, tsConfigWith(ruleEntry), {
      filename: 'src/widgets/Example.tsx',
    })
    .filter(message => message.ruleId === 'no-create-element/no-create-element')
    .map(message => message.messageId);
}

test('no-create-element: member calls on the React binding are flagged', () => {
  assert.deepEqual(
    messageIds(
      `import React from 'react';\nexport const el = React.createElement('div', null);`,
    ),
    ['createElement'],
  );
  assert.deepEqual(
    messageIds(
      `import * as React from 'react';\nexport const el = React.createElement('div', null);`,
    ),
    ['createElement'],
  );
  assert.deepEqual(
    messageIds(
      `import React from 'react';\nexport const el = React['createElement']('div', null);`,
    ),
    ['createElement'],
  );
  assert.deepEqual(
    messageIds(
      `const React = require('react');\nconst el = React.createElement('div', null);`,
    ),
    ['createElement'],
  );
  // No local binding at all: the UMD-global shape is still React.
  assert.deepEqual(messageIds(`const el = React.createElement('div', null);`), [
    'createElement',
  ]);
});

test('no-create-element: bare calls to the imported createElement are flagged, including aliases', () => {
  assert.deepEqual(
    messageIds(
      `import {createElement} from 'react';\nexport const el = createElement('div', null);`,
    ),
    ['createElement'],
  );
  assert.deepEqual(
    messageIds(
      `import {createElement as ce} from 'react';\nexport const el = ce('div', null);`,
    ),
    ['createElement'],
  );
  assert.deepEqual(
    messageIds(
      `const {createElement} = require('react');\nconst el = createElement('div', null);`,
    ),
    ['createElement'],
  );
  assert.deepEqual(
    messageIds(
      `const {createElement: makeEl} = require('react');\nconst el = makeEl('div', null);`,
    ),
    ['createElement'],
  );
});

test('no-create-element: calls nested inside a component are flagged', () => {
  const code = [
    `import React from 'react';`,
    `export function Badge() { return React.createElement('span', null, 'x'); }`,
  ].join('\n');
  assert.deepEqual(messageIds(code), ['createElement']);
});

test('no-create-element: JSX and other React members are not flagged', () => {
  assert.deepEqual(
    messageIds(
      `import React from 'react';\nexport const Badge = () => <span>x</span>;`,
    ),
    [],
  );
  assert.deepEqual(
    messageIds(
      `import React from 'react';\nexport const copy = React.cloneElement(child, null);`,
    ),
    [],
  );
});

test('no-create-element: non-React createElement identifiers are not flagged', () => {
  // Another library's factory with the same export name.
  assert.deepEqual(
    messageIds(
      `import {createElement} from 'some-dom-lib';\nexport const el = createElement('div');`,
    ),
    [],
  );
  // A locally declared helper, never imported from react.
  assert.deepEqual(
    messageIds(
      `function createElement(tag) { return {tag}; }\nexport const el = createElement('div');`,
    ),
    [],
  );
  // Member calls on other objects.
  assert.deepEqual(
    messageIds(`export const el = document.createElement('div');`),
    [],
  );
  assert.deepEqual(
    messageIds(`export const el = renderer.createElement('div');`),
    [],
  );
});

test('no-create-element: a shadowed React binding is not flagged', () => {
  assert.deepEqual(
    messageIds(
      `const React = {createElement: () => null};\nconst el = React.createElement('div', null);`,
    ),
    [],
  );
  assert.deepEqual(
    messageIds(
      `import React from 'preact';\nconst el = React.createElement('div', null);`,
    ),
    [],
  );
  assert.deepEqual(
    messageIds(
      `function render(React) { return React.createElement('div', null); }`,
    ),
    [],
  );
});

test('no-create-element: allowFunctions exempts calls inside the named helpers', () => {
  const entry: RuleEntry = ['warn', {allowFunctions: ['renderIcon']}];
  const code = [
    `import React from 'react';`,
    `function renderIcon() { return React.createElement('svg', null); }`,
    `export const el = React.createElement('div', null);`,
  ].join('\n');
  assert.deepEqual(messageIds(code, entry), ['createElement']);
  const helperOnly = [
    `import {createElement} from 'react';`,
    `export const renderIcon = () => createElement('svg', null);`,
  ].join('\n');
  assert.deepEqual(messageIds(helperOnly, entry), []);
});

test('no-create-element: allowFiles exempts matching files entirely', () => {
  const entry: RuleEntry = ['warn', {allowFiles: ['**/test-utils.tsx']}];
  const code = `import React from 'react';\nexport const el = React.createElement('div', null);`;
  assert.deepEqual(messageIds(code, entry, 'src/test-utils.tsx'), []);
  assert.deepEqual(messageIds(code, entry, 'src/widgets/Example.tsx'), [
    'createElement',
  ]);
  // A pattern without a leading `**` anchors at a segment boundary,
  // so it matches under any prefix directory (physical filenames in
  // real runs are absolute).
  const relativeEntry: RuleEntry = [
    'warn',
    {allowFiles: ['src/test-utils.tsx']},
  ];
  assert.deepEqual(
    messageIds(code, relativeEntry, 'repo/src/test-utils.tsx'),
    [],
  );
});

test('no-create-element: imported components called directly are flagged (the #1006 shapes)', () => {
  // design-system PR #1006: an imported page-section component
  // invoked with a props argument instead of rendered.
  assert.deepEqual(
    messageIds(
      [
        `import {RecipeRailSection} from './RecipeRailSection';`,
        `export const page = RecipeRailSection(props);`,
      ].join('\n'),
    ),
    ['directComponentCall'],
  );
  // design-system PR #1006: a ternary of two component calls.
  assert.deepEqual(
    messageIds(
      [
        `import {GuestLead} from './GuestLead';`,
        `import {SignedInLead} from './SignedInLead';`,
        `export const lead = variant === "guest" ? GuestLead(props) : SignedInLead(props);`,
      ].join('\n'),
    ),
    ['directComponentCall', 'directComponentCall'],
  );
  // A default-imported component, and a require-bound one.
  assert.deepEqual(
    messageIds(
      [
        `import FeaturesSection from './FeaturesSection';`,
        `export const page = FeaturesSection(props);`,
      ].join('\n'),
    ),
    ['directComponentCall'],
  );
  assert.deepEqual(
    messageIds(
      [
        `const {HeroSection} = require('./HeroSection');`,
        `export const page = HeroSection(props);`,
      ].join('\n'),
    ),
    ['directComponentCall'],
  );
});

test('no-create-element: locally declared components called directly are flagged', () => {
  // A function declaration whose body returns JSX.
  assert.deepEqual(
    messageIds(
      [
        `function Badge() { return <span>x</span>; }`,
        `export const el = Badge();`,
      ].join('\n'),
    ),
    ['directComponentCall'],
  );
  // An arrow component returning JSX, exported.
  assert.deepEqual(
    messageIds(
      [
        `export const Badge = () => <span>x</span>;`,
        `export const el = Badge();`,
      ].join('\n'),
    ),
    ['directComponentCall'],
  );
  // A memo-wrapped component.
  assert.deepEqual(
    messageIds(
      [
        `import {memo} from 'react';`,
        `export const Badge = memo(() => <span>x</span>);`,
        `export const el = Badge();`,
      ].join('\n'),
    ),
    ['directComponentCall'],
  );
});

test('no-create-element: FC-typed local components called directly are flagged', () => {
  // The FC annotation makes the declarator a component by
  // declaration, whatever its body returns.
  assert.deepEqual(
    tsMessageIds(
      [
        `import type {FC} from 'react';`,
        `type BadgeProps = {label: string};`,
        `export const Badge: FC<BadgeProps> = () => null;`,
        `export const el = Badge({label: 'x'});`,
      ].join('\n'),
    ),
    ['directComponentCall'],
  );
});

test('no-create-element: direct-call false-positive guards', () => {
  // Ordinary lowercase helper calls, imported and local.
  assert.deepEqual(
    messageIds(
      [
        `import {formatPrice} from './format';`,
        `function helper() { return 1; }`,
        `export const out = formatPrice(helper());`,
      ].join('\n'),
    ),
    [],
  );
  // Hooks: PascalCase detection never applies to useX names.
  assert.deepEqual(
    messageIds(
      [
        `import {useQuery} from './hooks';`,
        `function useLocal() { return 1; }`,
        `export const out = useQuery(useLocal());`,
      ].join('\n'),
    ),
    [],
  );
  // Local PascalCase factories that never return JSX.
  assert.deepEqual(
    messageIds(
      [
        `const CreateStore = () => ({get: () => 1});`,
        `function MakeWidget() { return {render: () => null}; }`,
        `export const out = [CreateStore(), MakeWidget()];`,
      ].join('\n'),
    ),
    [],
  );
  // PascalCase classes: invoked with `new` (not a call), and a
  // bare call on the class binding is not a component call.
  assert.deepEqual(
    messageIds(
      [
        `class WidgetFactory { make() { return {}; } }`,
        `export const factory = new WidgetFactory();`,
      ].join('\n'),
    ),
    [],
  );
  assert.deepEqual(
    messageIds(
      [
        `import {WidgetFactory} from './WidgetFactory';`,
        `export const factory = new WidgetFactory();`,
      ].join('\n'),
    ),
    [],
  );
  // React's own PascalCase bindings are not page components.
  assert.deepEqual(
    messageIds(`import React from 'react';\nexport const out = React;`),
    [],
  );
  // An imported component rendered in JSX, or only referenced,
  // is not a direct call.
  assert.deepEqual(
    messageIds(
      [
        `import {GuestLead} from './GuestLead';`,
        `export const page = <GuestLead {...props} />;`,
        `export const alias = GuestLead;`,
      ].join('\n'),
    ),
    [],
  );
  // A same-named function parameter shadows the import.
  assert.deepEqual(
    messageIds(
      [
        `import {GuestLead} from './GuestLead';`,
        `function render(GuestLead) { return GuestLead(props); }`,
        `export const out = render;`,
      ].join('\n'),
    ),
    [],
  );
});

test('no-create-element: allowFunctions and allowFiles exempt direct component calls too', () => {
  const fnEntry: RuleEntry = ['warn', {allowFunctions: ['renderSection']}];
  const code = [
    `import {RecipeRailSection} from './RecipeRailSection';`,
    `function renderSection() { return RecipeRailSection(props); }`,
    `export const page = RecipeRailSection(props);`,
  ].join('\n');
  assert.deepEqual(messageIds(code, fnEntry), ['directComponentCall']);
  const fileEntry: RuleEntry = ['warn', {allowFiles: ['**/test-utils.tsx']}];
  assert.deepEqual(messageIds(code, fileEntry, 'src/test-utils.tsx'), []);
});

test('no-create-element: shipped react export registers the rule at warn and it fires', () => {
  const blocks = react.filter(
    block =>
      block.rules && 'no-create-element/no-create-element' in block.rules,
  );
  assert.equal(blocks.length, 1);
  const [block] = blocks;
  assert.ok(block);
  assert.equal(block.rules?.['no-create-element/no-create-element'], 'warn');
  assert.ok(block.plugins?.['no-create-element']);
  const messages = linter.verify(
    `import React from 'react';\nexport const el = React.createElement('div', null);`,
    [
      ...react,
      {
        languageOptions: {
          parserOptions: {ecmaFeatures: {jsx: true}},
        },
      },
    ] as LinterTypes.Config[],
    {filename: 'fixture.tsx'},
  );
  assert.ok(
    messages.some(
      m =>
        m.ruleId === 'no-create-element/no-create-element' &&
        m.messageId === 'createElement',
    ),
  );
});
