/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 *
 * @fileoverview Rule to require StyleSheet object keys to be sorted
 * @author Mats Byrkjeland
 * Sorting, reporting, and checking live in sort-styles-helpers.ts;
 * `context.sourceCode` replaces the removed `getSourceCode()`.
 */
import type {Rule} from 'eslint';

import {astHelpers} from '../util/stylesheet.js';

import {checkCallExpression, type SortContext} from './sort-styles-helpers.js';

// AST nodes are handled structurally in the vendored code, so this
// alias is intentionally `any` (same as the untyped upstream source).
type AstNode = any;

const {isStyleSheetDeclaration} = astHelpers;

const rule: Rule.RuleModule = {
  create(context) {
    const order = (context.options[0] as string | undefined) || 'asc';
    const options =
      (context.options[1] as
        | {ignoreClassNames?: boolean; ignoreStyleProperties?: boolean}
        | undefined) || {};
    const ctx: SortContext = {
      context,
      ignoreClassNames: options.ignoreClassNames,
      ignoreStyleProperties: options.ignoreStyleProperties,
      isValidOrder:
        order === 'asc'
          ? (a: string, b: string) => a <= b
          : (a: string, b: string) => a >= b,
      order,
      sourceCode: context.sourceCode,
    };
    return {
      CallExpression(node: AstNode) {
        if (!isStyleSheetDeclaration(node, context.settings)) {
          return;
        }
        checkCallExpression(ctx, node);
      },
    };
  },
  meta: {
    fixable: 'code',
    schema: [
      {
        enum: ['asc', 'desc'],
      },
      {
        additionalProperties: false,
        properties: {
          ignoreClassNames: {
            type: 'boolean',
          },
          ignoreStyleProperties: {
            type: 'boolean',
          },
        },
        type: 'object',
      },
    ],
  },
};

export default rule;
