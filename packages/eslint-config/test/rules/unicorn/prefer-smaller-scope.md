# Rule: unicorn/prefer-smaller-scope

## Rule Description

Prefers declaring variables in the smallest scope that uses them, moving declarations into the block or branch that needs them.

## Configuration

```js
{
  // ...
  'unicorn/prefer-smaller-scope': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function f() {
  let temp;
  if (ready) {
    temp = compute();
    use(temp);
  }
}
```

## Good

```js
function f() {
  if (ready) {
    const temp = compute();
    use(temp);
  }
}
```
