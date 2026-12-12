# Rule: unicorn/no-useless-re-export

## Rule Description

Forbids re-exporting a named binding that an export * in the same module already re-exports, which adds a redundant second path to the same binding.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-re-export': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
export * from './alpha.js';
export {alpha} from './alpha.js';
```

## Good

```js
export {alpha} from './alpha.js';
```
