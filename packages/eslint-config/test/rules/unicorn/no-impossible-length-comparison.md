# Rule: unicorn/no-impossible-length-comparison

## Rule Description

Forbids length comparisons that can never be true, such as checking an array length is negative, which indicates a logic error.

## Configuration

```js
{
  // ...
  'unicorn/no-impossible-length-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
if (items.length < 0) {
  run();
}
```

## Good

```js
if (items.length === 0) {
  run();
}
```
