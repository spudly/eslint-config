# Rule: unicorn/prefer-math-constants

## Rule Description

Prefers the Math constants such as Math.PI and Math.E over literal approximations written by hand.

## Configuration

```js
{
  // ...
  'unicorn/prefer-math-constants': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const circumference = 3.14159 * radius * 2;
```

## Good

```js
const circumference = Math.PI * radius * 2;
```
