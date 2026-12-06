import type {ESLint} from 'eslint';

import type {AstNode} from './ast-node.js';
import {nameProp, nodeChild, nodeChildren} from './ast-node.js';

/**
 * The `no-direct-stacks` rule — a TypeScript port of the
 * design-system's local rule (design-system #746), promoted
 * into this package by issue #89: JSX elements named
 * XStack/YStack and styled() derivations from them are
 * reported, so layout composes through Row/Col/Spacer. Full
 * semantics, sight limits, and the allowlist story:
 * `docs/plugin-rationale.md`.
 */

// AST nodes are handled structurally through the typed helpers
// in ast-node.ts: a node is a `type` string plus unknown fields,
// and those helpers are the narrowing point for every field read.
type RuleContext = {
  report: (descriptor: {
    node: AstNode;
    messageId: string;
    data: {name: string};
  }) => void;
};

export const stackNames: ReadonlySet<string> = new Set(['XStack', 'YStack']);

function jsxElementName(node: AstNode): string | undefined {
  const name = nodeChild(node, 'name');
  if (!name) return undefined;
  if (name.type === 'JSXIdentifier') return nameProp(name);
  if (name.type === 'JSXMemberExpression') {
    const property = nodeChild(name, 'property');
    return property ? nameProp(property) : undefined;
  }
  return undefined;
}

function checkJsxOpening(context: RuleContext, node: AstNode): void {
  const name = jsxElementName(node);
  if (name !== undefined && stackNames.has(name)) {
    context.report({node, messageId: 'stackElement', data: {name}});
  }
}

function checkCall(context: RuleContext, node: AstNode): void {
  const callee = nodeChild(node, 'callee');
  if (callee?.type !== 'Identifier' || nameProp(callee) !== 'styled') {
    return;
  }
  const base = nodeChildren(node, 'arguments')[0];
  const baseName = base ? nameProp(base) : undefined;
  if (
    base?.type === 'Identifier' &&
    baseName !== undefined &&
    stackNames.has(baseName)
  ) {
    context.report({node, messageId: 'stackStyled', data: {name: baseName}});
  }
}

const noDirectStacksRule: NonNullable<ESLint.Plugin['rules']>[string] = {
  meta: {
    type: 'problem',
    docs: {
      description:
        'Layout composes through Row/Col/Spacer: no direct XStack/YStack elements and no styled() derivations from them.',
    },
    messages: {
      stackElement:
        '<{{name}}> renders a raw Tamagui stack. Compose through the Row/Col layout primitives instead — their subsets carry the spacing scale and alignment vocabulary.',
      stackStyled:
        'styled({{name}}, ...) derives a raw Tamagui stack. Rebuild the root as a function component rendering Row/Col instead; a minimal styled non-stack primitive inside it stays legal where pseudo-styles genuinely need one.',
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node: AstNode) {
        checkJsxOpening(context, node);
      },
      CallExpression(node: AstNode) {
        checkCall(context, node);
      },
    };
  },
};

export default noDirectStacksRule;
