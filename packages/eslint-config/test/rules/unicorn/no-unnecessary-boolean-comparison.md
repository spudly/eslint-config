# Rule: unicorn/no-unnecessary-boolean-comparison

## Rule Description

Forbids comparing a boolean expression directly to true or false, which adds nothing to the condition.

## Configuration

```js
{
  // ...
  'unicorn/no-unnecessary-boolean-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const same = (a === b) === true;
```

## Good

```js
const same = a === b;
```
