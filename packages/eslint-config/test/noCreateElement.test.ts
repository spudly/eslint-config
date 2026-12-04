import assert from 'node:assert/strict';
import {test} from 'node:test';

import {Linter} from 'eslint';
import type {ESLint, Linter as LinterTypes} from 'eslint';

import {react} from '../dist/index.js';
import noCreateElementPlugin from '../dist/no-create-element-plugin.js';

// Behavior tests for the no-create-element rule (issue #75;
// Stephen's directive, 2026-12-04): component code is written in
// JSX, not assembled with React.createElement / createElement
// calls. Only callees provably bound to React's createElement are
// flagged — the false-positive guards (unrelated createElement
// identifiers, other objects' createElement methods, shadowed
// React bindings) are tested as first-class cases.
//
// Driven through ESLint's Linter on plain-JS snippets: the rule
// operates purely on import/require bindings and call
// expressions, so JS snippets exercise it fully.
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
