import type {Rule} from 'eslint';

import {nameProp, nodeChild, type AstNode} from '../../ast-node.js';

import {getRelatedComponent} from './component-related.js';
import type {ComponentEntry, ComponentLookup} from './component-types.js';

type SourceCode = Rule.RuleContext['sourceCode'];

// The ESLint SourceCode APIs expect the parser's concrete node
// types; AstNode is this codebase's structural view of the same
// nodes, so crossing that API boundary converts between the two
// views (the reverse of the `scope.block as unknown as AstNode`
// conversions below, which were already in this module).
type EslintNode = Parameters<SourceCode['getScope']>[0];
type Scope = ReturnType<SourceCode['getScope']> | null;

function toEslintNode(node: AstNode): EslintNode {
  return node as unknown as EslintNode;
}

export type ComponentUtils = {
  getParentComponent(node: AstNode): AstNode | null;
  getParentES5Component(node: AstNode): AstNode | null;
  getParentES6Component(node: AstNode): AstNode | null;
  getParentStatelessComponent(node: AstNode): AstNode | null;
  getRelatedComponent(node: AstNode): ComponentEntry | null | undefined;
  isES5Component(node: AstNode): boolean;
  isES6Component(node: AstNode): boolean;
  isReturningJSX(node: AstNode): boolean;
};

function isReturningJSX(node: AstNode): boolean {
  let property: string;
  switch (node.type) {
    case 'ReturnStatement': {
      property = 'argument';
      break;
    }
    case 'ArrowFunctionExpression': {
      property = 'body';
      break;
    }
    default: {
      return false;
    }
  }
  const child = nodeChild(node, property);
  if (!child) return false;
  const returnsJSX = ['JSXElement', 'JSXFragment'].includes(child.type);
  const callee = nodeChild(child, 'callee');
  const calleeProperty = callee ? nodeChild(callee, 'property') : undefined;
  const returnsReactCreateElement =
    calleeProperty !== undefined &&
    nameProp(calleeProperty) === 'createElement';
  return returnsJSX || returnsReactCreateElement;
}

function getParentES5Component(
  sourceCode: SourceCode,
  utils: ComponentUtils,
  node: AstNode,
): AstNode | null {
  let scope: Scope = sourceCode.getScope(toEslintNode(node));
  while (scope) {
    const block = scope.block as unknown as AstNode;
    const componentNode = block.parent?.parent;
    if (componentNode && utils.isES5Component(componentNode)) {
      return componentNode;
    }
    scope = scope.upper;
  }
  return null;
}

function getParentES6Component(
  sourceCode: SourceCode,
  utils: ComponentUtils,
  node: AstNode,
): AstNode | null {
  let scope: Scope = sourceCode.getScope(toEslintNode(node));
  while (scope && scope.type !== 'class') {
    scope = scope.upper;
  }
  const componentNode = scope ? (scope.block as unknown as AstNode) : null;
  return componentNode && utils.isES6Component(componentNode)
    ? componentNode
    : null;
}

function getParentStatelessComponent(
  sourceCode: SourceCode,
  node: AstNode,
): AstNode | null {
  let scope: Scope = sourceCode.getScope(toEslintNode(node));
  while (scope) {
    const componentNode = scope.block as unknown as AstNode;
    const isFunction = componentNode.type.includes('Function');
    const parentType = componentNode.parent?.type;
    const isNotMethod = parentType !== 'MethodDefinition';
    const isNotArgument = parentType !== 'CallExpression';
    if (isFunction && isNotMethod && isNotArgument) {
      return componentNode;
    }
    scope = scope.upper;
  }
  return null;
}

function parentUtils(
  sourceCode: SourceCode,
  components: ComponentLookup,
  utils: ComponentUtils,
): Partial<ComponentUtils> {
  return {
    getParentComponent(node) {
      return (
        utils.getParentES6Component(node) ??
        utils.getParentES5Component(node) ??
        utils.getParentStatelessComponent(node)
      );
    },
    getParentES5Component(node) {
      return getParentES5Component(sourceCode, utils, node);
    },
    getParentES6Component(node) {
      return getParentES6Component(sourceCode, utils, node);
    },
    getParentStatelessComponent(node) {
      return getParentStatelessComponent(sourceCode, node);
    },
    getRelatedComponent(node) {
      return getRelatedComponent(node, sourceCode, components);
    },
  };
}

function predicateUtils(sourceCode: SourceCode): Partial<ComponentUtils> {
  return {
    isES5Component(node) {
      if (!node.parent) return false;
      const callee = nodeChild(node.parent, 'callee');
      return callee
        ? /^(React\.)?createClass$/.test(
            sourceCode.getText(toEslintNode(callee)),
          )
        : false;
    },
    isES6Component(node) {
      const superClass = nodeChild(node, 'superClass');
      return superClass
        ? /^(React\.)?(Pure)?Component$/.test(
            sourceCode.getText(toEslintNode(superClass)),
          )
        : false;
    },
    isReturningJSX,
  };
}

/** Utilities for component detection, bound to one rule run. */
export function createComponentUtils(
  sourceCode: SourceCode,
  components: ComponentLookup,
): ComponentUtils {
  const utils = {} as ComponentUtils;
  Object.assign(utils, predicateUtils(sourceCode));
  Object.assign(utils, parentUtils(sourceCode, components, utils));
  return utils;
}
