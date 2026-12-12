# Rule: unicorn/no-negated-array-predicate

## Rule Description

Forbids negated array predicate callbacks such as !items.every(...)-style inversions the rule rewrites to the positive dual method (some/every/find), which reads more directly.

## Configuration

```js
{
  // ...
  'unicorn/no-negated-array-predicate': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const none = !items.some(item => item.ready);
```

## Good

```js
const none = items.every(item => !item.ready);
```
