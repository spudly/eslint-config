# Rule: unicorn/prefer-block-statement-over-iife

## Rule Description

Prefers a plain block statement over an immediately-invoked function expression used only for scoping, which let/const blocks now provide natively.

## Configuration

```js
{
  // ...
  'unicorn/prefer-block-statement-over-iife': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
(() => {
  const temp = compute();
  use(temp);
})();
```

## Good

```js
{
  const temp = compute();
  use(temp);
}
```
