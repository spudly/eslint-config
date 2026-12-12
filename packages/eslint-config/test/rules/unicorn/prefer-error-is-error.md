# Rule: unicorn/prefer-error-is-error

## Rule Description

Prefers Error.isError over instanceof Error checks, which fail across realms for genuine error objects.

## Configuration

```js
{
  // ...
  'unicorn/prefer-error-is-error': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const isError = value instanceof Error;
```

## Good

```js
const isError = Error.isError(value);
```
