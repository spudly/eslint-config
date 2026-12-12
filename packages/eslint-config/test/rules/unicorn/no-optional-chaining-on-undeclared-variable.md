# Rule: unicorn/no-optional-chaining-on-undeclared-variable

## Rule Description

Forbids optional chaining on a variable that is never declared, which masks a typo — the chain silently evaluates to undefined instead of throwing.

## Configuration

```js
{
  // ...
  'unicorn/no-optional-chaining-on-undeclared-variable': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const value = missing?.property;
```

## Good

```js
const declared = {property: 1};
const value = declared?.property;
```
