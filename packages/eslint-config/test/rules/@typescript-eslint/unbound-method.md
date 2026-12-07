# Rule: @typescript-eslint/unbound-method

## Rule Description

Forbids referencing a class method without calling it or binding it, since an unbound method loses its `this` context when it is later invoked and fails or operates on the wrong object.

## Configuration

```js
{
  // ...
  '@typescript-eslint/unbound-method': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export class Counter {
  private count = 0;

  increment() {
    this.count += 1;
    return this.count;
  }
}

export function run(counter: Counter) {
  const increment = counter.increment;
  return increment;
}
```

## Good

```js
export class Counter {
  private count = 0;

  increment() {
    this.count += 1;
    return this.count;
  }
}

export function run(counter: Counter) {
  return counter.increment();
}
```
