# Rule: unicorn/no-useless-set-construction

## Rule Description

Disallows constructing a Set only to call a single membership or size operation on it, when the source collection already answers it.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-set-construction': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const first = new Set([1, 2]);
const both = new Set(first.union(second));
```

## Good

```js
const first = new Set([1, 2]);
const both = first.union(second);
```
