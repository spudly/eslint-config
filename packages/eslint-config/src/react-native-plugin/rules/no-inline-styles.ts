/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 *
 * @fileoverview Detects inline styles
 * @author Aaron Greenwald
 */
import type {Rule} from 'eslint';

import {Components} from '../util/Components.js';
import {
  astHelpers,
  createStyleSheets,
  type StyleSheets,
} from '../util/stylesheet.js';

import {reportStyles} from './report-styles.js';

// AST nodes are handled structurally in the vendored code, so this
// alias is intentionally `any` (same as the untyped upstream source).
type AstNode = any;

function onJSXAttribute(
  context: Rule.RuleContext,
  styleSheets: StyleSheets,
  node: AstNode,
): void {
  if (astHelpers.isStyleAttribute(node)) {
    const styles = astHelpers.collectStyleObjectExpressions(
      node.value,
      context,
    );
    styleSheets.addObjectExpressions(styles);
  }
}

const create = Components.detect(context => {
  const styleSheets = createStyleSheets();
  return {
    'JSXAttribute': (node: AstNode) => {
      onJSXAttribute(context, styleSheets, node);
    },
    'Program:exit': () => {
      reportStyles(
        context,
        styleSheets.getObjectExpressions(),
        'Inline style: {{expression}}',
      );
    },
  };
});

const rule: Rule.RuleModule = {
  create,
  meta: {
    schema: [],
  },
};

export default rule;
