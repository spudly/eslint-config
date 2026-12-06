# Rule: @typescript-eslint/no-unsafe-declaration-merging

## Rule Description

Forbids declaration merging between a class and an interface with the same name, since the merged interface can declare members the class does not actually implement and the type checker will not verify them.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-declaration-merging': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
interface Counter {
  label: string;
}

class Counter {
  count = 0;
}

export const counter = new Counter();
```

## Good

```js
class Counter {
  count = 0;
}

export const counter = new Counter();
```
