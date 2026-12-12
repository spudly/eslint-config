# Rule: unicorn/prefer-observer-apis

## Rule Description

Prefers the observer APIs (IntersectionObserver, ResizeObserver) over scroll or resize listeners that read layout on every event, which forces synchronous layout thrash.

## Configuration

```js
{
  // ...
  'unicorn/prefer-observer-apis': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
window.addEventListener('scroll', () => {
  const rect = element.getBoundingClientRect();
  use(rect);
});
```

## Good

```js
const observer = new IntersectionObserver(entries => use(entries));
```
