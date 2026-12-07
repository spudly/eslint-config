# Rule: @typescript-eslint/related-getter-setter-pairs

## Rule Description

Requires a getter's return type to be assignable to the type its paired setter accepts, since a getter that produces a value the setter cannot take back breaks the round-trip a paired accessor promises.

## Configuration

```js
{
  // ...
  '@typescript-eslint/related-getter-setter-pairs': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export type Counter = {
  get value(): number;
  set value(next: string);
};
```

## Good

```js
export type Counter = {
  get value(): number;
  set value(next: number);
};
```
