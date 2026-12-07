# Rule: @typescript-eslint/prefer-return-this-type

## Rule Description

Enforces using the `this` type as the return type of methods that return the instance itself, instead of naming the class, since `this` keeps the return type correct for subclasses that inherit the chainable method.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-return-this-type': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export class Builder {
  private count = 0;

  increment(): Builder {
    this.count += 1;
    return this;
  }

  getCount() {
    return this.count;
  }
}
```

## Good

```js
export class Builder {
  private count = 0;

  increment(): this {
    this.count += 1;
    return this;
  }

  getCount() {
    return this.count;
  }
}
```
