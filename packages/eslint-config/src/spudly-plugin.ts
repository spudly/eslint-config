import type {ESLint} from 'eslint';

import componentDeclarationRule from './component-declaration-rule.js';
import componentPropsTsdocRule from './component-props-tsdoc-rule.js';
import testColocationRule from './exact-base-name-rule.js';
import maxCommentLinesRule from './max-comment-lines-rule.js';
import maxLinesPerFunctionRule from './max-lines-per-function-rule.js';
import maxTernaryDepthRule from './max-ternary-depth-rule.js';
import noClassnameOutsideComponentsRule from './no-classname-outside-components-rule.js';
import noCreateElementRule from './no-create-element-rule.js';
import noDirectStacksRule from './no-direct-stacks-rule.js';
import jsxNoLiteralsRule from './no-literals-rule.js';
import noMarginSpacingRule from './no-margin-spacing-rule.js';
import noPageStylingRule from './no-page-styling-rule.js';
import noSourceReadsInTestsRule from './no-source-reads-in-tests-rule.js';
import oneComponentPerModuleRule from './one-component-per-module-rule.js';
import requireColocatedFilesRule from './require-colocated-files-rule.js';
import coverageIgnoreRule from './require-description-rule.js';

/**
 * The one custom plugin for this package, named `spudly` (issue
 * #109): every hand-written rule this package ships is registered
 * here under `spudly/<rule-name>`, replacing the former one-plugin-
 * per-rule modules. Rule implementations live in the sibling
 * `*-rule.ts` modules; this file only assembles them.
 */
const spudlyPlugin: ESLint.Plugin = {
  rules: {
    'component-declaration': componentDeclarationRule,
    'component-props-tsdoc': componentPropsTsdocRule,
    'exact-base-name': testColocationRule,
    'max-comment-lines': maxCommentLinesRule,
    'max-lines-per-function': maxLinesPerFunctionRule,
    'max-ternary-depth': maxTernaryDepthRule,
    'no-classname-outside-components': noClassnameOutsideComponentsRule,
    'no-create-element': noCreateElementRule,
    'no-direct-stacks': noDirectStacksRule,
    'no-literals': jsxNoLiteralsRule,
    'no-margin-spacing': noMarginSpacingRule,
    'no-page-styling': noPageStylingRule,
    'no-source-reads-in-tests': noSourceReadsInTestsRule,
    'one-component-per-module': oneComponentPerModuleRule,
    'require-colocated-files': requireColocatedFilesRule,
    'require-description': coverageIgnoreRule,
  },
};

export default spudlyPlugin;
