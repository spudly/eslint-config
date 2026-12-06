/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 *
 * @fileoverview Detects unused styles
 * @author Tom Hastjarjanto
 */
import type {Rule} from 'eslint';

import {nameProp, nodeChild, type AstNode} from '../../ast-node.js';
import {Components} from '../util/Components.js';
import {
  astHelpers,
  createStyleSheets,
  type StyleSheets,
} from '../util/stylesheet.js';

function reportUnusedStyles(
  context: Rule.RuleContext,
  unusedStyles: Record<string, AstNode[]>,
): void {
  for (const key of Object.keys(unusedStyles)) {
    const styles = unusedStyles[key];
    if (!styles) continue;
    for (const node of styles) {
      const keyNode = nodeChild(node, 'key');
      const message = [
        'Unused style detected: ',
        key,
        '.',
        keyNode ? nameProp(keyNode) : undefined,
      ].join('');
      context.report({message, node});
    }
  }
}

function onCallExpression(
  context: Rule.RuleContext,
  styleSheets: StyleSheets,
  node: AstNode,
): void {
  if (!astHelpers.isStyleSheetDeclaration(node, context.settings)) return;
  const styleSheetName = astHelpers.getStyleSheetName(node);
  const styles = astHelpers.getStyleDeclarations(node);
  if (styleSheetName) {
    styleSheets.add(styleSheetName, styles);
  }
}

function onMemberExpression(styleReferences: Set<string>, node: AstNode): void {
  const styleRef =
    astHelpers.getPotentialStyleReferenceFromMemberExpression(node);
  if (styleRef) {
    styleReferences.add(styleRef);
  }
}

function onProgramExit(
  context: Rule.RuleContext,
  state: {styleReferences: Set<string>; styleSheets: StyleSheets},
  components: {all(): Record<string, unknown>},
): void {
  const list = components.all();
  if (Object.keys(list).length > 0) {
    for (const reference of state.styleReferences) {
      state.styleSheets.markAsUsed(reference);
    }
    reportUnusedStyles(context, state.styleSheets.getUnusedReferences());
  }
}

const create = Components.detect((context, components) => {
  const state = {
    styleReferences: new Set<string>(),
    styleSheets: createStyleSheets(),
  };
  return {
    'CallExpression': (node: AstNode) => {
      onCallExpression(context, state.styleSheets, node);
    },
    'MemberExpression': (node: AstNode) => {
      onMemberExpression(state.styleReferences, node);
    },
    'Program:exit': () => {
      onProgramExit(context, state, components);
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
