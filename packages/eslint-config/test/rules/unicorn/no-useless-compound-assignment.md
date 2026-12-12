# Rule: unicorn/no-useless-compound-assignment

## Rule Description

Forbids compound assignments that are equivalent to a plain assignment or a simpler operator, such as x += 0-style operations the rule recognizes.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-compound-assignment': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
count += 0;
```

## Good

```js
count = count;
```
