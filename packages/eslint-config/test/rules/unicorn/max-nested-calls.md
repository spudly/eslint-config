# Rule: unicorn/max-nested-calls

## Rule Description

Limits how deeply function calls may nest inside one another, since deeply nested call chains are hard to read and debug.

## Configuration

```js
{
  // ...
  'unicorn/max-nested-calls': ['warn', {max: 3}],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const result = outer(inner(deep(deeper(deepest(value)))));
```

## Good

```js
const step = deepest(value);
const result = outer(step);
```
