# Rule: unicorn/no-unsafe-string-replacement

## Rule Description

Forbids passing a variable as the replacement string to String#replace, since $-patterns in an uncontrolled replacement expand to matched groups instead of literal text.

## Configuration

```js
{
  // ...
  'unicorn/no-unsafe-string-replacement': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const out = text.replace(/x/, replacement);
```

## Good

```js
const out = text.replace(/x/, 'y');
```
