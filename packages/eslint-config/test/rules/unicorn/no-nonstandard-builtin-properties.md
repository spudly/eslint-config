# Rule: unicorn/no-nonstandard-builtin-properties

## Rule Description

Forbids reading properties that do not exist on built-in objects such as Math, Object, or JSON, which are usually typos for a real member and silently evaluate to undefined.

## Configuration

```js
{
  // ...
  'unicorn/no-nonstandard-builtin-properties': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const x = Math.foo;
```

## Good

```js
const x = Math.PI;
```
