# Rule: unicorn/no-break-in-nested-loop

## Rule Description

Forbids break statements that exit an inner loop from inside a deeper nested loop or block in a confusing way, where the target of the break is easy to misread.

## Configuration

```js
{
  // ...
  'unicorn/no-break-in-nested-loop': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
for (const a of outer) {
  for (const b of inner) {
    if (b.done) {
      break;
    }
  }
}
```

## Good

```js
for (const a of outer) {
  for (const b of inner) {
    process(b);
  }
}
```
