# Rule: unicorn/require-text-decoder-streaming

## Rule Description

Requires streaming decoding (the stream option) when a TextDecoder decodes chunks of a streamed body, so multibyte characters split across chunks survive.

## Configuration

```js
{
  // ...
  'unicorn/require-text-decoder-streaming': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const response = await fetch(url);
const reader = response.body.getReader();
const decoder = new TextDecoder();
let text = '';
while (true) {
  const {done, value} = await reader.read();
  if (done) break;
  text += decoder.decode(value);
}
```

## Good

```js
const response = await fetch(url);
const text = await response.text();
```
