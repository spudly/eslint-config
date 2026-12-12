# Rule: unicorn/consistent-optional-chaining

## Rule Description

Forbids mixing optional chaining with verbose nullish guards for the same access, requiring the optional-chain form throughout.

## Configuration

```js
{
  // ...
  'unicorn/consistent-optional-chaining': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const x = a.b.c && a.b?.c;
```

## Good

```js
const x = a.b?.c;
```
