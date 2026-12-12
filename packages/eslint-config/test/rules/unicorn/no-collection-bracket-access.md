# Rule: unicorn/no-collection-bracket-access

## Rule Description

Forbids bracket access on a Map or Set instance, which reads like plain-object access but silently stores an ordinary property instead of an entry; use get/set instead.

## Configuration

```js
{
  // ...
  'unicorn/no-collection-bracket-access': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const value = new Map()['key'];
```

## Good

```js
const value = new Map().get('key');
```
