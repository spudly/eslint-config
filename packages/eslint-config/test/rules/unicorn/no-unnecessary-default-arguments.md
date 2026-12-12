# Rule: unicorn/no-unnecessary-default-arguments

## Rule Description

Disallows passing an argument that merely restates the parameter's default value.

## Configuration

```js
{
  // ...
  'unicorn/no-unnecessary-default-arguments': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function greet(name = 'world') {
  return name;
}
const greeting = greet('world');
```

## Good

```js
function greet(name = 'world') {
  return name;
}
const greeting = greet('there');
```
