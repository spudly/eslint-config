# Rule: unicorn/no-unsafe-promise-all-settled-values

## Rule Description

Forbids reading the value of Promise.allSettled results without checking status, since rejected entries carry a reason instead of a value.

## Configuration

```js
{
  // ...
  'unicorn/no-unsafe-promise-all-settled-values': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const results = await Promise.allSettled(tasks);
const values = results.map(result => result.value);
```

## Good

```js
const results = await Promise.allSettled(tasks);
const first = results[0].status === 'fulfilled' ? results[0].value : null;
```
