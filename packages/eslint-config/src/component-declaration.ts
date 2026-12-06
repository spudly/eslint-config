import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * Component declaration form: components must be
 * `export const Name: FC<NameProps> = ({...}) => {...}` — a const
 * arrow with an `FC<Props>` annotation, never a `function`
 * declaration or an untyped arrow. Generic, call-wrapped, and
 * anonymous components are exempt. Folded into `react` at
 * 'warn'. Long form: docs/plugin-rationale.md.
 */
export const componentDeclaration: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/component-declaration': 'warn'},
  },
];
