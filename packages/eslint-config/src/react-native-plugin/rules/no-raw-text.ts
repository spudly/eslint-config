/** Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE. */
import type {Rule} from 'eslint';

import {
  isAstNode,
  nameProp,
  nodeChild,
  nodeChildren,
  stringProp,
  unknownProp,
  type AstNode,
} from '../../ast-node.js';

function pushIdentifierName(parts: string[], node: AstNode | undefined) {
  const name = node?.type === 'JSXIdentifier' ? nameProp(node) : undefined;
  if (name !== undefined) parts.push(name);
}

const elementName = (node: AstNode): string => {
  const parts: string[] = [];
  const opening = nodeChild(node, 'openingElement');
  if (node.type !== 'JSXElement' || opening?.type !== 'JSXOpeningElement')
    return '';
  let object = nodeChild(opening, 'name');
  while (object?.type === 'JSXMemberExpression') {
    pushIdentifierName(parts, nodeChild(object, 'property'));
    object = nodeChild(object, 'object');
  }
  pushIdentifierName(parts, object);
  return parts.reverse().join('.');
};

const hasAllowedParent = (
  parent: AstNode | null | undefined,
  allowed: string[],
): boolean => {
  if (!parent) return false;
  const allowedHere =
    parent.type === 'JSXElement' && allowed.includes(elementName(parent));
  return allowedHere || hasAllowedParent(parent.parent, allowed);
};

const hasOnlyLineBreak = (value: string): boolean =>
  /^[\r\n\t\f\v]+$/.test(value.replaceAll(' ', ''));

const isInvalid = (node: AstNode, allowed: string[]): boolean =>
  !hasAllowedParent(node.parent, allowed);

function reportRawText(context: Rule.RuleContext, node: AstNode): void {
  const first = nodeChildren(node, 'expressions')[0];
  const value: unknown = unknownProp(node, 'value');
  const errorValue =
    node.type === 'TemplateLiteral'
      ? `TemplateLiteral: ${first ? nameProp(first) : undefined}`
      : typeof value === 'string'
        ? value.trim()
        : '';
  const formatted =
    errorValue.length > 0 ? `Raw text (${errorValue})` : 'Whitespace(s)';
  context.report({
    message: `${formatted} cannot be used outside of a <Text> tag`,
    node,
  });
}

function onJSXText(
  context: Rule.RuleContext,
  allowed: string[],
  node: AstNode,
) {
  const value = stringProp(node, 'value');
  if (value === undefined || hasOnlyLineBreak(value)) return;
  if (isInvalid(node, allowed)) reportRawText(context, node);
}

function onLiteral(
  context: Rule.RuleContext,
  allowed: string[],
  node: AstNode,
) {
  const parent = node.parent;
  if (!parent) return;
  const parentType = parent.type;
  const value = stringProp(node, 'value');
  if (
    value === undefined ||
    hasOnlyLineBreak(value) ||
    !['JSXExpressionContainer', 'JSXElement'].includes(parentType) ||
    parent.parent?.type === 'JSXAttribute'
  )
    return;
  const target = parentType === 'JSXExpressionContainer' ? parent : node;
  if (isInvalid(target, allowed)) reportRawText(context, node);
}

function onTemplateLiteral(
  context: Rule.RuleContext,
  allowed: string[],
  node: AstNode,
) {
  const parent = node.parent;
  if (parent?.type !== 'JSXExpressionContainer') return;
  if (parent.parent?.type === 'JSXAttribute') return;
  if (isInvalid(parent, allowed)) reportRawText(context, node);
}

type Handler = (
  context: Rule.RuleContext,
  allowed: string[],
  node: AstNode,
) => void;

function guarded(
  context: Rule.RuleContext,
  allowed: string[],
  handler: Handler,
) {
  // Listener nodes arrive as the parser's concrete node types; this
  // guard is the boundary where they become the structural AstNode.
  return (node: unknown) => {
    if (isAstNode(node)) handler(context, allowed, node);
  };
}

const rule: Rule.RuleModule = {
  create(context) {
    const raw = context.options[0] as {skip?: string[]} | undefined;
    const allowed = ['Text', 'TSpan', 'StyledText', 'Animated.Text'];
    const allowedElements = [...allowed, ...(raw?.skip ?? [])];
    return {
      JSXText: guarded(context, allowedElements, onJSXText),
      Literal: guarded(context, allowedElements, onLiteral),
      TemplateLiteral: guarded(context, allowedElements, onTemplateLiteral),
    };
  },
  meta: {
    schema: [
      {
        additionalProperties: false,
        properties: {
          skip: {items: {type: 'string'}, type: 'array'},
        },
        type: 'object',
      },
    ],
  },
};

export default rule;
