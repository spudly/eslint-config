# Rule: unicorn/no-useless-template-literals

## Rule Description

Forbids template literals that do no formatting work, such as a template whose only content is one interpolation, where String() or the value itself states the intent.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-template-literals': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.js

## Bad

```js
const s = `${value}`;
```

## Good

```js
const s = String(value);
```
