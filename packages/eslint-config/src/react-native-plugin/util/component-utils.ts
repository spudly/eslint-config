import type {Rule} from 'eslint';

import {getRelatedComponent} from './component-related.js';
import type {
  AstNode,
  ComponentEntry,
  ComponentLookup,
} from './component-types.js';

type SourceCode = Rule.RuleContext['sourceCode'];

export type ComponentUtils = {
  getParentComponent(node: AstNode): AstNode;
  getParentES5Component(node: AstNode): AstNode;
  getParentES6Component(node: AstNode): AstNode;
  getParentStatelessComponent(node: AstNode): AstNode;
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
  const returnsJSX =
    node[property] &&
    (node[property].type === 'JSXElement' ||
      node[property].type === 'JSXFragment');
  const returnsReactCreateElement =
    node[property] &&
    node[property].callee &&
    node[property].callee.property &&
    node[property].callee.property.name === 'createElement';
  return Boolean(returnsJSX || returnsReactCreateElement);
}

function getParentES5Component(
  sourceCode: SourceCode,
  utils: ComponentUtils,
  node: AstNode,
): AstNode {
  let scope: ReturnType<SourceCode['getScope']> | null =
    sourceCode.getScope(node);
  while (scope) {
    const block = scope.block as unknown as AstNode;
    const componentNode = block?.parent?.parent;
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
): AstNode {
  let scope: ReturnType<SourceCode['getScope']> | null =
    sourceCode.getScope(node);
  while (scope && scope.type !== 'class') {
    scope = scope.upper;
  }
  const componentNode = scope && (scope.block as unknown as AstNode);
  if (!componentNode || !utils.isES6Component(componentNode)) {
    return null;
  }
  return componentNode;
}

function getParentStatelessComponent(
  sourceCode: SourceCode,
  node: AstNode,
): AstNode {
  let scope: ReturnType<SourceCode['getScope']> | null =
    sourceCode.getScope(node);
  while (scope) {
    const componentNode = scope.block as unknown as AstNode;
    const isFunction = /Function/.test(componentNode.type);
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
        utils.getParentES6Component(node) ||
        utils.getParentES5Component(node) ||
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
      return /^(React\.)?createClass$/.test(
        sourceCode.getText(node.parent.callee),
      );
    },
    isES6Component(node) {
      if (!node.superClass) return false;
      return /^(React\.)?(Pure)?Component$/.test(
        sourceCode.getText(node.superClass),
      );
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
