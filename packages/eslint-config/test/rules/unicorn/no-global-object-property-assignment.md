# Rule: unicorn/no-global-object-property-assignment

## Rule Description

Forbids assigning properties onto global objects such as globalThis, Object, or Math, which pollutes shared state for every consumer.

## Configuration

```js
{
  // ...
  'unicorn/no-global-object-property-assignment': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
globalThis.helper = () => 1;
```

## Good

```js
export const helper = () => 1;
```
