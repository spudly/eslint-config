import type {Rule} from 'eslint';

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
import type {
  AstNode,
  Config,
  ResolvedConfig,
} from './jsx-no-literals-config.js';
import {hasLettersOrNumbers} from './jsx-no-literals-config.js';

export type VisitorContext = {
  context: Rule.RuleContext;
  config: Config;
  renamedImportMap: Map<string, string>;
};

function resolveConfig(vctx: VisitorContext, node: AstNode): ResolvedConfig {
  return (
    getOverrideConfig(node, vctx.config, vctx.renamedImportMap) || vctx.config
  );
}

function literalBlockedByRestricted(
  node: AstNode,
  resolvedConfig: ResolvedConfig,
): boolean {
  if (resolvedConfig.restrictedAttributes.size === 0) return false;
  const {parent, grandParent} = getParentAndGrandParent(node);
  if (
    parent.type === 'JSXExpressionContainer' &&
    grandParent.type === 'JSXAttribute'
  ) {
    return !passesRestrictedAttributes(resolvedConfig, grandParent);
  }
  return false;
}

function handleLiteral(vctx: VisitorContext, node: AstNode): void {
  const resolvedConfig = resolveConfig(vctx, node);
  const hasJSXParent = hasJSXElementParentOrGrandParent(node);
  if (hasJSXParent && shouldAllowElement(resolvedConfig)) return;
  if (!isViableTextNode(node, resolvedConfig)) return;
  // An attribute value via {'…'} uses the direct-attribute gate.
  if (literalBlockedByRestricted(node, resolvedConfig)) return;
  if (hasJSXParent || !vctx.config.ignoreProps) {
    reportLiteralNode(
      vctx.context,
      node,
      defaultMessageId(hasJSXParent, resolvedConfig),
      resolvedConfig,
    );
  }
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
  const value: string = node.value.value;
  // Punctuation/symbol-only values are not copy.
  if (!hasLettersOrNumbers(value)) return;
  if (resolvedConfig.allowedStrings.has(value)) return;
  if (resolvedConfig.restrictedAttributes.size > 0) {
    if (passesRestrictedAttributes(resolvedConfig, node)) {
      reportInvalidProp(vctx, node, resolvedConfig);
    }
    return;
  }
  if (resolvedConfig.noStrings && !resolvedConfig.ignoreProps) {
    reportInvalidProp(vctx, node, resolvedConfig);
  }
}

function handleJSXAttribute(vctx: VisitorContext, node: AstNode): void {
  const isLiteralString =
    node.value &&
    node.value.type === 'Literal' &&
    typeof node.value.value === 'string';
  const isStringLiteral = node.value && node.value.type === 'StringLiteral';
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

export function createVisitors(
  vctx: VisitorContext,
): Record<string, (node: AstNode) => void> {
  const visitors: Record<string, (node: AstNode) => void> = {
    Literal: (node: AstNode) => {
      handleLiteral(vctx, node);
    },
    JSXAttribute: (node: AstNode) => {
      handleJSXAttribute(vctx, node);
    },
    JSXText: (node: AstNode) => {
      handleJSXText(vctx, node);
    },
    TemplateLiteral: (node: AstNode) => {
      handleTemplateLiteral(vctx, node);
    },
  };
  if (Object.keys(vctx.config.elementOverrides).length > 0) {
    visitors.ImportDeclaration = (node: AstNode) => {
      handleImportDeclaration(vctx, node);
    };
    visitors.VariableDeclaration = (node: AstNode) => {
      handleVariableDeclaration(vctx, node);
    };
  }
  return visitors;
}
