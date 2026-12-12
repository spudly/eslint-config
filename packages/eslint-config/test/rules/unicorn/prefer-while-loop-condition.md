# Rule: unicorn/prefer-while-loop-condition

## Rule Description

Prefers putting a loop's only exit condition in the loop statement itself (a while condition) over an unconditional loop whose body immediately breaks on that condition.

## Configuration

```js
{
  // ...
  'unicorn/prefer-while-loop-condition': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (;;) {
  if (done) {
    break;
  }
  step();
}
```

## Good

```js
while (!done) {
  step();
}
```
