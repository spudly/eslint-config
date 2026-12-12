# Rule: unicorn/no-barrel-files

## Rule Description

Forbids barrel files: modules whose top level consists only of imports and re-exports, which slow loading and create import cycles.

## Configuration

```js
{
  // ...
  'unicorn/no-barrel-files': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
import {alpha} from './alpha.js';
import {beta} from './beta.js';

export {alpha, beta};
```

## Good

```js
import {alpha} from './alpha.js';

export const combined = alpha + 1;
```
