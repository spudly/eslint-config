import assert from 'node:assert/strict';

import {test} from './nodeTest.ts';
import {colocatedMessages} from './requireColocatedFilesHarness.ts';

// Integration tests for spudly/require-colocated-files
// (issue #144): each case materializes a real directory tree
// and lints the named module, asserting which siblings the
// rule reports as missing.

const UTIL = 'export const double = (value: number) => value * 2;\n';
const COMPONENT = [
  'export const Widget = ({label}: {label: string}) => (',
  '  <section>{label}</section>',
  ');',
  '',
].join('\n');
const TEST_FILE = "import {test} from 'node:test';\ntest('x', () => {});\n";
const STORY_FILE = 'export default {title: "Widget"};\n';

function messageIds(
  messages: Awaited<ReturnType<typeof colocatedMessages>>,
) {
  return messages.map(message => message.messageId).sort();
}

test('require-colocated-files: module with both siblings passes', async () => {
  const messages = await colocatedMessages(
    {
      'Widget.tsx': COMPONENT,
      'Widget.test.tsx': TEST_FILE,
      'Widget.stories.tsx': STORY_FILE,
    },
    ['Widget.tsx'],
  );
  assert.deepEqual(messages, []);
});

test('require-colocated-files: non-component with a test needs no story', async () => {
  const messages = await colocatedMessages(
    {'double.ts': UTIL, 'double.test.ts': TEST_FILE},
    ['double.ts'],
  );
  assert.deepEqual(messages, []);
});

test('require-colocated-files: module missing a test reports', async () => {
  const messages = await colocatedMessages({'double.ts': UTIL}, ['double.ts']);
  assert.deepEqual(messageIds(messages), ['missingTest']);
  assert.match(messages[0]?.message ?? '', /double\.test/u);
});

test('require-colocated-files: component missing a story reports', async () => {
  const messages = await colocatedMessages(
    {'Widget.tsx': COMPONENT, 'Widget.test.tsx': TEST_FILE},
    ['Widget.tsx'],
  );
  assert.deepEqual(messageIds(messages), ['missingStory']);
  assert.match(messages[0]?.message ?? '', /Widget\.stories/u);
});

test('require-colocated-files: component missing both reports both', async () => {
  const messages = await colocatedMessages(
    {'Widget.tsx': COMPONENT},
    ['Widget.tsx'],
  );
  assert.deepEqual(messageIds(messages), ['missingStory', 'missingTest']);
});

test('require-colocated-files: type-only module passes', async () => {
  const messages = await colocatedMessages(
    {
      'shapes.ts': [
        'export type Shape = {area: number};',
        'export interface Named {name: string}',
        '',
      ].join('\n'),
    },
    ['shapes.ts'],
  );
  assert.deepEqual(messages, []);
});

test('require-colocated-files: pure re-export module passes', async () => {
  const messages = await colocatedMessages(
    {
      'index.ts': "export {double} from './double';\nexport * from './more';\n",
      'double.ts': UTIL,
      'double.test.ts': TEST_FILE,
      'more.ts': 'export const more = 1;\n',
      'more.test.ts': TEST_FILE,
    },
    ['index.ts'],
  );
  assert.deepEqual(messages, []);
});

test('require-colocated-files: ignore-listed module passes', async () => {
  const messages = await colocatedMessages(
    {'double.ts': UTIL},
    ['double.ts'],
    {ignore: ['**/double.ts']},
  );
  assert.deepEqual(messages, []);
});

test('require-colocated-files: tests toggle off silences the test report', async () => {
  const messages = await colocatedMessages(
    {'double.ts': UTIL},
    ['double.ts'],
    {tests: false},
  );
  assert.deepEqual(messages, []);
});

test('require-colocated-files: stories toggle off keeps the test report', async () => {
  const messages = await colocatedMessages(
    {'Widget.tsx': COMPONENT},
    ['Widget.tsx'],
    {stories: false},
  );
  assert.deepEqual(messageIds(messages), ['missingTest']);
});

test('require-colocated-files: test and story files are exempt themselves', async () => {
  const messages = await colocatedMessages(
    {'double.test.ts': TEST_FILE, 'Widget.stories.tsx': STORY_FILE},
    ['double.test.ts', 'Widget.stories.tsx'],
  );
  assert.deepEqual(messages, []);
});

test('require-colocated-files: platform module shares the base test', async () => {
  const messages = await colocatedMessages(
    {'Widget.native.tsx': COMPONENT, 'Widget.test.tsx': TEST_FILE},
    ['Widget.native.tsx'],
    {stories: false},
  );
  assert.deepEqual(messages, []);
});

test('require-colocated-files: e2e and spec siblings count as tests', async () => {
  for (const sibling of ['double.test.e2e.ts', 'double.spec.ts']) {
    const messages = await colocatedMessages(
      {'double.ts': UTIL, [sibling]: TEST_FILE},
      ['double.ts'],
    );
    assert.deepEqual(messages, [], `${sibling} should satisfy the rule`);
  }
});
