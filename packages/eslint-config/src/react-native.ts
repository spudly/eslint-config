import type {Linter} from 'eslint';

import reactNativePlugin from './react-native-plugin/index.js';

/**
 * React Native rules — the react-native part of section 5 of the
 * source eslint.config.ts. Vendored (see the plugin index) because
 * upstream has no ESLint 10 release. Severities match the source
 * exactly: five rules on, two off. See docs/react-native-rationale.md.
 */
const reactNative: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'react-native': reactNativePlugin},
    rules: {
      // react-native — all 7 rules
      'react-native/no-color-literals': 'error',
      'react-native/no-inline-styles': 'error',
      'react-native/no-raw-text': 'error',
      'react-native/no-single-element-style-arrays': 'error',
      'react-native/no-unused-styles': 'error',
      'react-native/sort-styles': 'off', // stylistic preference; logical grouping is preferable
      'react-native/split-platform-components': 'off', // we handle platform differences programmatically with Platform.select
    },
  },
];

export default reactNative;
