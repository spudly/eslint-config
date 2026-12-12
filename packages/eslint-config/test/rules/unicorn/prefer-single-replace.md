# Rule: unicorn/prefer-single-replace

## Rule Description

Prefers combining chained single-character replacements that substitute the same string into one replaceAll with a character-class regex.

## Configuration

```js
{
  // ...
  'unicorn/prefer-single-replace': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const out = text.replace(/a/g, 'x').replace(/b/g, 'x');
```

## Good

```js
const out = text.replaceAll(/[ab]/g, 'x');
```
