# Rule: unicorn/no-unsafe-sqlite-interpolation

## Rule Description

Forbids interpolating values into SQL strings passed to node:sqlite APIs, preferring bound parameters so values cannot break out of the statement.

## Configuration

```js
{
  // ...
  'unicorn/no-unsafe-sqlite-interpolation': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
import {DatabaseSync} from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.prepare(`SELECT * FROM t WHERE id = ${id}`);
```

## Good

```js
import {DatabaseSync} from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.prepare('SELECT * FROM t WHERE id = ?').get(id);
```
