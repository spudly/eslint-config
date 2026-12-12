# Rule: unicorn/no-unsafe-property-key

## Rule Description

Forbids using objects or other values that coerce to surprising strings as property keys, which almost always indicates a missing identifier conversion.

## Configuration

```js
{
  // ...
  'unicorn/no-unsafe-property-key': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const record = {};
record[{}] = 1;
```

## Good

```js
const record = {};
record['[object Object]'] = 1;
```
