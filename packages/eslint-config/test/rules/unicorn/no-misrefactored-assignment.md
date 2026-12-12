# Rule: unicorn/no-misrefactored-assignment

## Rule Description

Forbids compound assignments whose right-hand side repeats the target with the same operator, such as `count += count + 1`, which is the signature of a botched refactor of `count = count + 1`.

## Configuration

```js
{
  // ...
  'unicorn/no-misrefactored-assignment': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
count += count + 1;
```

## Good

```js
count += 1;
```
