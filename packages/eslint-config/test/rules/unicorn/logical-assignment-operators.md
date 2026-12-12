# Rule: unicorn/logical-assignment-operators

## Rule Description

Requires logical assignment operators (||=, &&=, ??=) where an if statement or ternary only assigns back to the same variable.

## Configuration

```js
{
  // ...
  'unicorn/logical-assignment-operators': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
options.name = options.name || 'default';
```

## Good

```js
options.name ||= 'default';
```
