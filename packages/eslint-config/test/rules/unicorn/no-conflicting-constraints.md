# Rule: unicorn/no-conflicting-constraints

## Rule Description

Disallows conflicting HTML form or CSS constraints, such as a numeric input whose minimum is greater than its maximum.

## Configuration

```js
{
  // ...
  'unicorn/no-conflicting-constraints': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const field = <input type="number" min="10" max="5" />;
```

## Good

```js
const field = <input type="number" min="1" max="5" />;
```
