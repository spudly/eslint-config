# Rule: n/require-child-process-timeout

## Rule Description

Requires every `child_process` call (`exec`, `spawn`, `fork`, and their variants) to pass a positive `timeout` or an `AbortSignal`, so a child that hangs cannot block the parent process forever.

## Configuration

```js
{
  // ...
  'n/require-child-process-timeout': 'warn',
  // ...
}
```

## Test setup

- Export: node
- File: fixture.js

## Bad

```js
import {execFile} from 'node:child_process';

export function listFiles() {
  execFile('ls', () => {});
}
```

## Good

```js
import {execFile} from 'node:child_process';

export function listFiles(callback) {
  execFile('ls', {timeout: 5000}, callback);
}
```
