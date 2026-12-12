# Rule: unicorn/no-unused-iterator-helper

## Rule Description

Disallows discarding the lazy iterator returned by an iterator helper, which means the transformation never runs.

## Configuration

```js
{
  // ...
  'unicorn/no-unused-iterator-helper': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
[1, 2, 3].values().map(value => value * 2);
```

## Good

```js
const doubled = [1, 2, 3].values().map(value => value * 2);
console.log([...doubled]);
```
