# Rule: unicorn/prefer-array-from-map

## Rule Description

Prefers passing the mapping function to Array.from directly over creating an array with Array.from and then mapping it.

## Configuration

```js
{
  // ...
  'unicorn/prefer-array-from-map': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const doubled = Array.from(values).map(value => value * 2);
```

## Good

```js
const doubled = Array.from(values, value => value * 2);
```
