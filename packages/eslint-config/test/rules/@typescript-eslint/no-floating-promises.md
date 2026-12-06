# Rule: @typescript-eslint/no-floating-promises

## Rule Description

Forbids promises that are created and then neither awaited, returned, nor otherwise handled, so asynchronous failures cannot vanish silently.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-floating-promises': [
    'warn',
    {
      ignoreVoid: false,
      allowForKnownSafeCalls: [
        {
          from: 'package',
          package: 'node:test',
          name: ['describe', 'suite', 'test', 'it', 'before', 'after', 'beforeEach', 'afterEach'],
        },
      ],
    },
  ],
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export async function loadValue() {
  return 42;
}

export function run() {
  loadValue();
}
```

## Good

```js
import {describe, test} from 'node:test';

export async function loadValue() {
  return 42;
}

describe('sample suite', () => {
  test('loads a value', async () => {
    await loadValue();
  });
});

await loadValue();
```
