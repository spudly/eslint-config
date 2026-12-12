# Rule: unicorn/no-unnecessary-global-this

## Rule Description

Forbids globalThis where a direct identifier reference works, such as globalThis.parseInt, keeping global access explicit only where it is needed.

## Configuration

```js
{
  // ...
  'unicorn/no-unnecessary-global-this': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const parsed = globalThis.parseInt(text, 10);
```

## Good

```js
const parsed = parseInt(text, 10);
```
