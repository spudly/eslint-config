import type {Rule} from 'eslint';

import type {AstNode} from './ast-node.js';
import {isAstNode, nodeChild, stringProp} from './ast-node.js';
import {
  getParentAndGrandParent,
  hasJSXElementParentOrGrandParent,
} from './jsx-no-literals-ast.js';
import {
  handleImportDeclaration,
  handleVariableDeclaration,
} from './jsx-no-literals-renamed.js';
import {
  defaultMessageId,
  getOverrideConfig,
  isViableTextNode,
  shouldAllowElement,
} from './jsx-no-literals-checks.js';
import {
  passesRestrictedAttributes,
  reportLiteralNode,
  templateHasCopy,
} from './jsx-no-literals-report.js';
import type {Config, ResolvedConfig} from './jsx-no-literals-config.js';
import {hasLettersOrNumbers} from './jsx-no-literals-config.js';

export type VisitorContext = {
  context: Rule.RuleContext;
  config: Config;
  renamedImportMap: Map<string, string>;
};

function resolveConfig(vctx: VisitorContext, node: AstNode): ResolvedConfig {
  const override = getOverrideConfig(node, vctx.config, vctx.renamedImportMap);
  return override ?? vctx.config;
}

function blockedByRestricted(
  node: AstNode,
  resolvedConfig: ResolvedConfig,
): boolean {
  if (resolvedConfig.restrictedAttributes.size === 0) return false;
  const {parent, grandParent} = getParentAndGrandParent(node);
  return (
    parent.type === 'JSXExpressionContainer' &&
    grandParent.type === 'JSXAttribute' &&
    !passesRestrictedAttributes(resolvedConfig, grandParent)
  );
}

function handleLiteral(vctx: VisitorContext, node: AstNode): void {
  const resolvedConfig = resolveConfig(vctx, node);
  const hasJSXParent = hasJSXElementParentOrGrandParent(node);
  if (hasJSXParent && shouldAllowElement(resolvedConfig)) return;
  if (!isViableTextNode(node, resolvedConfig)) return;
  // An attribute value via {'…'} uses the direct-attribute gate.
  if (blockedByRestricted(node, resolvedConfig)) return;
  if (hasJSXParent || !vctx.config.ignoreProps)
    reportLiteralNode(
      vctx.context,
      node,
      defaultMessageId(hasJSXParent, resolvedConfig),
      resolvedConfig,
    );
}

function reportInvalidProp(
  vctx: VisitorContext,
  node: AstNode,
  resolvedConfig: ResolvedConfig,
): void {
  const messageId =
    resolvedConfig.type === 'override'
      ? 'invalidPropValueInElement'
      : 'invalidPropValue';
  reportLiteralNode(vctx.context, node, messageId, resolvedConfig);
}

function handleStringAttribute(vctx: VisitorContext, node: AstNode): void {
  const resolvedConfig = resolveConfig(vctx, node);
  const valueNode = nodeChild(node, 'value');
  const value = valueNode ? stringProp(valueNode, 'value') : undefined;
  if (value === undefined) return;
  // Punctuation/symbol-only values are not copy.
  if (!hasLettersOrNumbers(value)) return;
  if (resolvedConfig.allowedStrings.has(value)) return;
  const restricted = resolvedConfig.restrictedAttributes.size > 0;
  if (restricted && passesRestrictedAttributes(resolvedConfig, node)) {
    reportInvalidProp(vctx, node, resolvedConfig);
  }
  if (restricted) return;
  if (resolvedConfig.noStrings && !resolvedConfig.ignoreProps) {
    reportInvalidProp(vctx, node, resolvedConfig);
  }
}

function handleJSXAttribute(vctx: VisitorContext, node: AstNode): void {
  const value = nodeChild(node, 'value');
  const isLiteralString =
    value?.type === 'Literal' && stringProp(value, 'value') !== undefined;
  const isStringLiteral = value?.type === 'StringLiteral';
  if (isLiteralString || isStringLiteral) handleStringAttribute(vctx, node);
}

function handleJSXText(vctx: VisitorContext, node: AstNode): void {
  const resolvedConfig = resolveConfig(vctx, node);
  if (shouldAllowElement(resolvedConfig)) return;
  if (!isViableTextNode(node, resolvedConfig)) return;
  const hasJSXParent = hasJSXElementParentOrGrandParent(node);
  reportLiteralNode(
    vctx.context,
    node,
    defaultMessageId(hasJSXParent, resolvedConfig),
    resolvedConfig,
  );
}

function handleTemplateLiteral(vctx: VisitorContext, node: AstNode): void {
  const {parent, grandParent} = getParentAndGrandParent(node);
  if (parent.type !== 'JSXExpressionContainer') return;
  const resolvedConfig = resolveConfig(vctx, node);
  // A copy-free template is an interpolation, not hard-coded text.
  if (!templateHasCopy(node)) return;
  if (
    grandParent.type === 'JSXAttribute' &&
    !passesRestrictedAttributes(resolvedConfig, grandParent)
  ) {
    return;
  }
  const isParentJSXElement = grandParent.type === 'JSXElement';
  if (
    resolvedConfig.noStrings &&
    (isParentJSXElement || !resolvedConfig.ignoreProps)
  ) {
    reportLiteralNode(
      vctx.context,
      node,
      defaultMessageId(isParentJSXElement, resolvedConfig),
      resolvedConfig,
    );
  }
}

type Handler = (vctx: VisitorContext, node: AstNode) => void;
type NodeHandler = (node: unknown) => void;

function guarded(vctx: VisitorContext, handler: Handler): NodeHandler {
  // Listener nodes arrive as the parser's concrete node types;
  // this guard is the boundary where they become the structural
  // AstNode the handlers work with.
  return node => {
    if (isAstNode(node)) handler(vctx, node);
  };
}

export function createVisitors(vctx: VisitorContext): Rule.RuleListener {
  return {
    Literal: guarded(vctx, handleLiteral),
    JSXAttribute: guarded(vctx, handleJSXAttribute),
    JSXText: guarded(vctx, handleJSXText),
    TemplateLiteral: guarded(vctx, handleTemplateLiteral),
    ...(Object.keys(vctx.config.elementOverrides).length > 0
      ? {
          ImportDeclaration: guarded(vctx, handleImportDeclaration),
          VariableDeclaration: guarded(vctx, handleVariableDeclaration),
        }
      : {}),
  };
}
