# Rule: unicorn/no-useless-else

## Rule Description

Forbids else blocks after an if branch that always returns or throws, preferring the flattened early-return form.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-else': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function pick(a) {
  if (a) {
    return 1;
  } else {
    return 2;
  }
}
```

## Good

```js
function pick(a) {
  if (a) {
    return 1;
  }
  return 2;
}
```
