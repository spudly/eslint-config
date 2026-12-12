# Rule: unicorn/prefer-unicode-code-point-escapes

## Rule Description

Prefers Unicode code point escapes (\u{...}) over legacy surrogate-pair escapes, so astral characters are written as one readable escape.

## Configuration

```js
{
  // ...
  'unicorn/prefer-unicode-code-point-escapes': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const pile = '\uD83D\uDCA9';
```

## Good

```js
const pile = '\u{1F4A9}';
```
