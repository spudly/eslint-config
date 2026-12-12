# Rule: unicorn/no-invalid-property-descriptor

## Rule Description

Disallows property descriptors that combine incompatible fields, such as a value with a getter, which throws at definition time.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-property-descriptor': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
Object.defineProperty(target, 'count', {
  value: 1,
  get() {
    return 2;
  },
});
```

## Good

```js
Object.defineProperty(target, 'count', {value: 1});
```
