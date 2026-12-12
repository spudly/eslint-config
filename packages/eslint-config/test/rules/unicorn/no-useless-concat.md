# Rule: unicorn/no-useless-concat

## Rule Description

Forbids concatenating strings in ways that are equivalent to a single literal or a template literal the rule prefers.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-concat': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const label = 'total: ' + '';
```

## Good

```js
const label = 'total: ';
```
