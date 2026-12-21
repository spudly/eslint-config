# Rule: unicorn/no-magic-escape-sequences

## Rule Description

Requires numeric escape sequences in strings to be extracted into named constants, so their meaning is not magic.

## Configuration

```js
{
  // ...
  'unicorn/no-magic-escape-sequences': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const label = 'bell: \u0007';
```

## Good

```js
const BELL = '\u0007';
const label = 'bell: ' + BELL;
```
