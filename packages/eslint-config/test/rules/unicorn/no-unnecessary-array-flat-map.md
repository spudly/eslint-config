# Rule: unicorn/no-unnecessary-array-flat-map

## Rule Description

Forbids flatMap calls that are equivalent to a plain map or filter, such as wrapping each result in a single-element array.

## Configuration

```js
{
  // ...
  'unicorn/no-unnecessary-array-flat-map': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const doubled = values.flatMap(value => [value * 2]);
```

## Good

```js
const doubled = values.map(value => value * 2);
```
