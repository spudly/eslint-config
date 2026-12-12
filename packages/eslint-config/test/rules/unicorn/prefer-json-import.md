# Rule: unicorn/prefer-json-import

## Rule Description

Prefers importing JSON directly over reading a JSON file and passing its contents to JSON.parse.

## Configuration

```js
{
  // ...
  'unicorn/prefer-json-import': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
import {readFileSync} from 'node:fs';
const config = JSON.parse(readFileSync('config.json', 'utf8'));
```

## Good

```js
import config from './config.json' with {type: 'json'};
```
