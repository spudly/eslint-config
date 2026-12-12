# Rule: unicorn/no-unsafe-dom-html

## Rule Description

Forbids assigning unsanitized HTML through innerHTML and similar sinks, which is the classic cross-site scripting vector.

## Configuration

```js
{
  // ...
  'unicorn/no-unsafe-dom-html': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
element.innerHTML = userInput;
```

## Good

```js
element.textContent = userInput;
```
