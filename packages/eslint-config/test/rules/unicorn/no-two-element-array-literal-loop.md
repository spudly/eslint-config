# Rule: unicorn/no-two-element-array-literal-loop

## Rule Description

Disallows `for…of` loops over two-element array literals with a single expression statement, since writing the two operations directly is clearer.

## Configuration

```js
{
  // ...
  'unicorn/no-two-element-array-literal-loop': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (const item of [first, second]) {
  process(item);
}
```

## Good

```js
process(first);
process(second);
```
