# Rule: unicorn/prefer-literal-ascii

## Rule Description

Prefers literal printable ASCII characters over Unicode escape sequences that spell them.

## Configuration

```js
{
  // ...
  'unicorn/prefer-literal-ascii': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const letter = '\u0041';
```

## Good

```js
const letter = 'A';
```
