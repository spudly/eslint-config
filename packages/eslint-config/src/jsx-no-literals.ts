import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * No hard-coded user-facing strings (issue #42; design-system
 * #539): the rule bans literals as JSX children and in the
 * user-facing props below, so copy flows through i18n. A blanket
 * `noAttributeStrings` would also ban non-copy strings such as
 * `type="button"`, so only named props are restricted. Folded
 * into the `react` export, at 'warn'. Stories and test files
 * are exempt (issue #117; patterns promoted from eciperay in
 * issue #143). Full rationale:
 * docs/jsx-and-create-element-rationale.md.
 */
export const jsxNoLiterals: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {spudly: spudlyPlugin},
    rules: {
      'spudly/no-literals': [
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
    rules: {'spudly/no-literals': 'off'},
  },
  // Stories/tests exclusion promoted from eciperay's local
  // config (issue #143, promoting eciperay#1125): the exact
  // file patterns the host wired locally, so every consuming
  // repo inherits them. Files + rules only — eciperay's
  // host-specific ignores fence does not promote.
  {
    files: [
      '**/*.stories.{ts,tsx,jsx}',
      '**/*.test.{ts,tsx,js,jsx}',
      '**/*.spec.{ts,tsx,js,jsx}',
      '**/__tests__/**/*.{ts,tsx,js,jsx}',
    ],
    rules: {'spudly/no-literals': 'off'},
  },
];
