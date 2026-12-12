# Rule: unicorn/no-unreadable-object-destructuring

## Rule Description

Forbids object destructuring patterns so nested or renamed that the source of each binding is hard to trace; name an intermediate instead.

## Configuration

```js
{
  // ...
  'unicorn/no-unreadable-object-destructuring': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const {
  a: {
    b: {c: value},
  },
} = source;
```

## Good

```js
const inner = source.a.b;
const {c: value} = inner;
```
