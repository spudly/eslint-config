/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 *
 * @fileoverview Detects color literals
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

function onCallExpression(
  context: Rule.RuleContext,
  styleSheets: StyleSheets,
  node: AstNode,
): void {
  if (!astHelpers.isStyleSheetDeclaration(node, context.settings)) return;
  const styles = astHelpers.getStyleDeclarations(node);
  for (const style of styles) {
    const literals = astHelpers.collectColorLiterals(
      unknownProp(style, 'value'),
      context,
    );
    styleSheets.addColorLiterals(literals);
  }
}

function onJSXAttribute(
  context: Rule.RuleContext,
  styleSheets: StyleSheets,
  node: AstNode,
): void {
  if (astHelpers.isStyleAttribute(node)) {
    const literals = astHelpers.collectColorLiterals(
      unknownProp(node, 'value'),
      context,
    );
    styleSheets.addColorLiterals(literals);
  }
}

const create = Components.detect(context => {
  const styleSheets = createStyleSheets();
  return {
    'CallExpression': (node: AstNode) => {
      onCallExpression(context, styleSheets, node);
    },
    'JSXAttribute': (node: AstNode) => {
      onJSXAttribute(context, styleSheets, node);
    },
    'Program:exit': () => {
      reportStyles(
        context,
        styleSheets.getColorLiterals(),
        'Color literal: {{expression}}',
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
