# Rule: unicorn/no-invalid-character-comparison

## Rule Description

Forbids comparing a single character taken from a string (via charAt, at, or an index) against a multi-character string, which can never be equal.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-character-comparison': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const eq = 'abc'.charAt(0) === 'ab';
```

## Good

```js
const eq = 'abc'.charAt(0) === 'a';
```
