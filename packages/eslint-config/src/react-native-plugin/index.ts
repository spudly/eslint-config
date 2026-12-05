/**
 * Vendored eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 * Vendored because upstream caps its peer range at eslint ^9, and the
 * legacy react-native globals environment is not ported because only
 * the rules are used. Long form: docs/react-native-rationale.md.
 */
import type {ESLint} from 'eslint';

import noColorLiterals from './rules/no-color-literals.js';
import noInlineStyles from './rules/no-inline-styles.js';
import noRawText from './rules/no-raw-text.js';
import noSingleElementStyleArrays from './rules/no-single-element-style-arrays.js';
import noUnusedStyles from './rules/no-unused-styles.js';
import sortStyles from './rules/sort-styles.js';
import splitPlatformComponents from './rules/split-platform-components.js';

const reactNativePlugin: ESLint.Plugin = {
  meta: {
    name: '@spudly/eslint-config (vendored eslint-plugin-react-native)',
    version: '5.0.0',
  },
  rules: {
    'no-color-literals': noColorLiterals,
    'no-inline-styles': noInlineStyles,
    'no-raw-text': noRawText,
    'no-single-element-style-arrays': noSingleElementStyleArrays,
    'no-unused-styles': noUnusedStyles,
    'sort-styles': sortStyles,
    'split-platform-components': splitPlatformComponents,
  },
};

export default reactNativePlugin;
