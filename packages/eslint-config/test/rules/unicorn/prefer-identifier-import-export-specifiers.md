# Rule: unicorn/prefer-identifier-import-export-specifiers

## Rule Description

Prefers identifier import and export specifiers over string-named specifiers where an identifier works, keeping module bindings in the plain form.

## Configuration

```js
{
  // ...
  'unicorn/prefer-identifier-import-export-specifiers': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
export {'alpha' as alpha} from './alpha.js';
```

## Good

```js
export {alpha} from './alpha.js';
```
