# Rule: unicorn/prefer-short-escape-sequences

## Rule Description

Prefers the shorter escape sequence when two escapes denote the same character.

## Configuration

```js
{
  // ...
  'unicorn/prefer-short-escape-sequences': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const newline = '\u000A';
```

## Good

```js
const newline = '\n';
```
