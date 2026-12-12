import assert from 'node:assert/strict';

import {Linter} from 'eslint';

import spudlyPlugin from '../dist/spudly-plugin.js';
import {react} from '../dist/index.js';

import {test} from './nodeTest.ts';

// Behavior tests for the ported jsx-no-literals rule (issue #42),
// driven through the Linter API under the `react` export's shipped
// configuration, plus option-level cases (allowedStrings,
// elementOverrides, the upstream blanket attribute mode) driven
// through the plugin directly.
const linter = new Linter();
const jsxLang: Linter.Config = {
  languageOptions: {
    parserOptions: {ecmaFeatures: {jsx: true}},
    sourceType: 'module',
  },
};

function ruleIds(code: string, config: Linter.Config[], filename = 'Comp.jsx') {
  return linter
    .verify(code, [jsxLang, ...config], {filename})
    .map(m => m.ruleId);
}

function withOptions(options: Record<string, unknown>): Linter.Config[] {
  return [
    {
      files: ['**/*.{ts,tsx,jsx}'],
      plugins: {
        spudly: spudlyPlugin,
      },
      rules: {'spudly/no-literals': ['error', options]},
    },
  ];
}

const SHIPPED = {
  noStrings: true,
  restrictedAttributes: ['aria-label', 'alt', 'placeholder', 'title'],
};

test('jsx-no-literals (in react): JSXText child is flagged', () => {
  const ids = ruleIds('export const C = () => <div>Hello</div>;\n', react);
  assert.ok(ids.includes('spudly/no-literals'), `got: ${ids.join(', ')}`);
});

test('jsx-no-literals (in react): string-literal expression child is flagged under noStrings', () => {
  const ids = ruleIds("export const C = () => <div>{'Hello'}</div>;\n", react);
  assert.ok(ids.includes('spudly/no-literals'), `got: ${ids.join(', ')}`);
});

test('jsx-no-literals (in react): expression values pass', () => {
  const ids = ruleIds(
    'export const C = ({label}) => <div>{label}</div>;\n',
    react,
  );
  assert.ok(!ids.includes('spudly/no-literals'));
});

test('jsx-no-literals (in react): whitespace, punctuation and symbol literals pass', () => {
  for (const code of [
    'export const C = () => <div>—</div>;\n',
    'export const C = () => <div>·</div>;\n',
    "export const C = () => <div>{'&'}</div>;\n",
    'export const C = () => <div> </div>;\n',
  ]) {
    const ids = ruleIds(code, react);
    assert.ok(
      !ids.includes('spudly/no-literals'),
      `${code} got: ${ids.join(', ')}`,
    );
  }
});

test('jsx-no-literals (in react): literals in restricted attributes are flagged', () => {
  for (const code of [
    'export const C = () => <button aria-label="Close" />;\n',
    'export const C = () => <input placeholder="Search" />;\n',
    'export const C = () => <div title="Details" />;\n',
    'export const C = () => <img alt="A chart" />;\n',
  ]) {
    const ids = ruleIds(code, react);
    assert.ok(
      ids.includes('spudly/no-literals'),
      `${code} got: ${ids.join(', ')}`,
    );
  }
});

test('jsx-no-literals (in react): literals in non-restricted attributes pass', () => {
  const code =
    'export const C = ({label}) => <a href="/home" id="main-link">{label}</a>;\n';
  assert.ok(!ruleIds(code, react).includes('spudly/no-literals'));
  const button = 'export const C = () => <button type="button" />;\n';
  assert.ok(!ruleIds(button, react).includes('spudly/no-literals'));
});

test('jsx-no-literals (in react): template-literal value in a restricted attribute is flagged', () => {
  const ids = ruleIds(
    'export const C = () => <input placeholder={`Search`} />;\n',
    react,
  );
  assert.ok(ids.includes('spudly/no-literals'), `got: ${ids.join(', ')}`);
});

test('jsx-no-literals (in react): template-literal value in a non-restricted attribute passes', () => {
  const ids = ruleIds(
    'export const C = ({label}) => <div className={`box`}>{label}</div>;\n',
    react,
  );
  assert.ok(!ids.includes('spudly/no-literals'), `got: ${ids.join(', ')}`);
});

test('jsx-no-literals (in react): expression-container attribute literals follow restrictedAttributes', () => {
  // Same gating as direct attribute literals: type={'button'} is
  // non-copy machinery and passes; title={'Details'} is a restricted
  // user-facing prop and is flagged.
  assert.ok(
    !ruleIds(
      'export const C = () => <button type={"button"} />;\n',
      react,
    ).includes('spudly/no-literals'),
  );
  assert.ok(
    ruleIds(
      'export const C = () => <div title={"Details"} />;\n',
      react,
    ).includes('spudly/no-literals'),
  );
});

test('jsx-no-literals (in react): copy-free template interpolations pass, hard-coded template strings are flagged', () => {
  assert.ok(
    !ruleIds(
      `export const C = ({count, total}) => <div>{\`\${count}/\${total}\`}</div>;\n`,
      react,
    ).includes('spudly/no-literals'),
  );
  assert.ok(
    !ruleIds(
      `export const C = ({name}) => <div>{\`\${name}\`}</div>;\n`,
      react,
    ).includes('spudly/no-literals'),
  );
  // A template whose quasis carry copy is hard-coded text.
  assert.ok(
    ruleIds(
      `export const C = ({count}) => <div>{\`\${count} items\`}</div>;\n`,
      react,
    ).includes('spudly/no-literals'),
  );
  // A string literal with copy inside a template expression is too.
  assert.ok(
    ruleIds(
      `export const C = () => <div>{\`\${'Hello'}\`}</div>;\n`,
      react,
    ).includes('spudly/no-literals'),
  );
});

test('jsx-no-literals (in react): story files are exempt (issue #117)', () => {
  for (const filename of ['Comp.stories.tsx', 'src/Comp.stories.jsx']) {
    const ids = ruleIds(
      'export const C = () => <div>Hello</div>;\n',
      react,
      filename,
    );
    assert.ok(
      !ids.includes('spudly/no-literals'),
      `${filename} got: ${ids.join(', ')}`,
    );
  }
});

test('jsx-no-literals (in react): test files are exempt (issue #117)', () => {
  for (const filename of ['Comp.test.tsx', 'src/Comp.test.jsx']) {
    const ids = ruleIds(
      'export const C = () => <div>Hello</div>;\n',
      react,
      filename,
    );
    assert.ok(
      !ids.includes('spudly/no-literals'),
      `${filename} got: ${ids.join(', ')}`,
    );
  }
});

test('jsx-no-literals (in react): spec files are exempt (issue #143)', () => {
  for (const filename of [
    'Comp.spec.tsx',
    'src/Comp.spec.jsx',
    'src/Comp.spec.ts',
    'src/Comp.spec.js',
  ]) {
    const ids = ruleIds(
      'export const C = () => <div>Hello</div>;\n',
      react,
      filename,
    );
    assert.ok(
      !ids.includes('spudly/no-literals'),
      `${filename} got: ${ids.join(', ')}`,
    );
  }
});

test('jsx-no-literals (in react): files under __tests__ are exempt (issue #143)', () => {
  for (const filename of [
    'src/__tests__/Comp.tsx',
    '__tests__/Comp.jsx',
    'src/features/__tests__/helpers.ts',
  ]) {
    const ids = ruleIds(
      'export const C = () => <div>Hello</div>;\n',
      react,
      filename,
    );
    assert.ok(
      !ids.includes('spudly/no-literals'),
      `${filename} got: ${ids.join(', ')}`,
    );
  }
});

test('jsx-no-literals (in react): story and test files lint clean under the promoted patterns (issue #143)', () => {
  for (const filename of [
    'Comp.stories.ts',
    'Comp.stories.tsx',
    'src/Comp.test.js',
    'src/Comp.test.ts',
  ]) {
    const ids = ruleIds(
      'export const C = () => <div>Hello</div>;\n',
      react,
      filename,
    );
    assert.ok(
      !ids.includes('spudly/no-literals'),
      `${filename} got: ${ids.join(', ')}`,
    );
  }
});

test('jsx-no-literals (in react): a source file with the same literal still errors (issue #143)', () => {
  for (const filename of ['src/Comp.tsx', 'src/__tests__helpers/Comp.tsx']) {
    const ids = ruleIds(
      'export const C = () => <div>Hello</div>;\n',
      react,
      filename,
    );
    assert.ok(
      ids.includes('spudly/no-literals'),
      `${filename} got: ${ids.join(', ')}`,
    );
  }
});

test('jsx-no-literals (in react): non-story, non-test files still warn with the same literals (issue #117)', () => {
  const ids = ruleIds(
    'export const C = () => <div>Hello</div>;\n',
    react,
    'src/Comp.tsx',
  );
  assert.ok(ids.includes('spudly/no-literals'), `got: ${ids.join(', ')}`);
});

test('jsx-no-literals (in react): shipped severity is warn with the planned options', () => {
  const block = react.find(b => b.rules && 'spudly/no-literals' in b.rules);
  assert.ok(block?.rules);
  assert.deepEqual(block.rules['spudly/no-literals'], ['warn', SHIPPED]);
});

test('jsx-no-literals: allowedStrings are honored', () => {
  const config = withOptions({...SHIPPED, allowedStrings: ['OK']});
  assert.ok(
    !ruleIds('export const C = () => <div>OK</div>;\n', config).includes(
      'spudly/no-literals',
    ),
  );
  assert.ok(
    ruleIds('export const C = () => <div>Cancel</div>;\n', config).includes(
      'spudly/no-literals',
    ),
  );
});

test('jsx-no-literals: elementOverrides allowElement exempts the element', () => {
  const config = withOptions({
    ...SHIPPED,
    elementOverrides: {Wrapper: {allowElement: true}},
  });
  assert.ok(
    !ruleIds(
      'export const C = () => <Wrapper>Hello</Wrapper>;\n',
      config,
    ).includes('spudly/no-literals'),
  );
  assert.ok(
    ruleIds('export const C = () => <div>Hello</div>;\n', config).includes(
      'spudly/no-literals',
    ),
  );
});

test('jsx-no-literals: elementOverrides can tighten noStrings per element', () => {
  const config = withOptions({
    elementOverrides: {Strict: {noStrings: true}},
  });
  // Base config has noStrings off, so a {'…'} container passes in a
  // plain element but is flagged inside the overridden one.
  assert.ok(
    !ruleIds("export const C = () => <div>{'Hello'}</div>;\n", config).includes(
      'spudly/no-literals',
    ),
  );
  assert.ok(
    ruleIds(
      "export const C = () => <Strict>{'Hello'}</Strict>;\n",
      config,
    ).includes('spudly/no-literals'),
  );
});

test('jsx-no-literals: without restrictedAttributes, upstream blanket attribute behavior applies', () => {
  const config = withOptions({noStrings: true});
  assert.ok(
    ruleIds(
      'export const C = () => <button type="button" />;\n',
      config,
    ).includes('spudly/no-literals'),
  );
});

test('jsx-no-literals: without noStrings, bare attribute literals are reported as missing containers only in JSX', () => {
  const config = withOptions({});
  // Upstream default mode: JSXText outside an expression container is
  // still reported (literalNotInJSXExpression); attribute strings are
  // not (that is what noStrings / noAttributeStrings gate).
  assert.ok(
    ruleIds('export const C = () => <div>Hello</div>;\n', config).includes(
      'spudly/no-literals',
    ),
  );
  assert.ok(
    !ruleIds(
      'export const C = () => <button type="button" />;\n',
      config,
    ).includes('spudly/no-literals'),
  );
});
