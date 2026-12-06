/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 *
 * @fileoverview Detects inline styles
 * @author Aaron Greenwald
 */
import type {Rule} from 'eslint';

import {type AstNode, unknownProp} from '../../ast-node.js';
import {Components} from '../util/Components.js';
import {
  astHelpers,
  createStyleSheets,
  type StyleSheets,
} from '../util/stylesheet.js';

import {reportStyles} from './report-styles.js';

function onJSXAttribute(
  context: Rule.RuleContext,
  styleSheets: StyleSheets,
  node: AstNode,
): void {
  if (astHelpers.isStyleAttribute(node)) {
    const styles = astHelpers.collectStyleObjectExpressions(
      unknownProp(node, 'value'),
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
  } as unknown as Rule.RuleListener;
});

const rule: Rule.RuleModule = {
  create,
  meta: {
    schema: [],
  },
};

export default rule;
