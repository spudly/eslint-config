# Rule: unicorn/no-negated-comparison

## Rule Description

Forbids negated comparisons such as !(a === b) and a !== b written with a leading negation, preferring the direct opposite operator.

## Configuration

```js
{
  // ...
  'unicorn/no-negated-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const different = !(a === b);
```

## Good

```js
const different = a !== b;
```
