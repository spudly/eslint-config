# Rule: @typescript-eslint/no-unsafe-class-instance-assignment

## Rule Description

Forbids assigning a value that was not created by a class's constructor — such as a structurally matching object literal — to a location typed as that class's instance, since structural typing alone would let it pose as a real instance.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-class-instance-assignment': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
class Counter {
  count = 0;
}

export const counter: Counter = {count: 0};
```

## Good

```js
class Counter {
  count = 0;
}

export const counter: Counter = new Counter();
```
