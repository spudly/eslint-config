# Rule: unicorn/no-unreadable-for-of-expression

## Rule Description

Forbids for...of loop expressions that are hard to read, such as iterating a long inline call chain instead of naming the iterable first.

## Configuration

```js
{
  // ...
  'unicorn/no-unreadable-for-of-expression': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (const x of foo(bar(baz()))) {
  use(x);
}
```

## Good

```js
const iterable = foo(bar(baz()));
for (const x of iterable) {
  use(x);
}
```
