# Rule: unicorn/no-unsafe-json-serialization

## Rule Description

Disallows values that JSON serialization cannot represent faithfully, such as BigInt values, which throw when stringified.

## Configuration

```js
{
  // ...
  'unicorn/no-unsafe-json-serialization': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const text = JSON.stringify({count: 10n});
```

## Good

```js
const text = JSON.stringify({count: 10});
```
