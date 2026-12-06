import type {Linter} from 'eslint';

import jsxNoLiteralsPlugin from './jsx-no-literals-plugin.js';

/**
 * No hard-coded user-facing strings (issue #42; design-system
 * #539): the rule bans literals as JSX children and in the
 * user-facing props below, so copy flows through i18n. A blanket
 * `noAttributeStrings` would also ban non-copy strings such as
 * `type="button"`, so only named props are restricted. Folded
 * into the `react` export, at 'warn'. Stories and test files
 * are exempt (issue #117). Full rationale:
 * docs/jsx-and-create-element-rationale.md.
 */
export const jsxNoLiterals: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'jsx-no-literals': jsxNoLiteralsPlugin},
    rules: {
      'jsx-no-literals/no-literals': [
        'warn',
        {
          noStrings: true,
          restrictedAttributes: ['aria-label', 'alt', 'placeholder', 'title'],
        },
      ],
    },
  },
  {
    files: ['**/*.stories.*', '**/*.test.*'],
    rules: {'jsx-no-literals/no-literals': 'off'},
  },
];
