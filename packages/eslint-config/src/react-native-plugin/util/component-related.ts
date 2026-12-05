import type {Rule} from 'eslint';

import type {
  AstNode,
  ComponentEntry,
  ComponentLookup,
} from './component-types.js';

type SourceCode = Rule.RuleContext['sourceCode'];

function getComponentPath(node: AstNode): string[] {
  let currentNode: AstNode = node;
  const componentPath: string[] = [];
  while (currentNode) {
    if (currentNode.property && currentNode.property.type === 'Identifier') {
      componentPath.push(currentNode.property.name);
    }
    if (currentNode.object && currentNode.object.type === 'Identifier') {
      componentPath.push(currentNode.object.name);
    }
    currentNode = currentNode.object;
  }
  componentPath.reverse();
  return componentPath;
}

function findVariableInScope(
  sourceCode: SourceCode,
  node: AstNode,
  variableName: string,
): AstNode {
  const {variables} = sourceCode.getScope(node);
  for (const variable of variables) {
    if (variable.name === variableName) {
      return variable;
    }
  }
  return undefined;
}

function findDefInScope(variableInScope: AstNode): AstNode {
  for (const def of variableInScope.defs) {
    if (
      def.type === 'ClassName' ||
      def.type === 'FunctionName' ||
      def.type === 'Variable'
    ) {
      return def;
    }
  }
  return undefined;
}

function traverseComponentPath(
  startNode: AstNode,
  componentPath: string[],
): AstNode {
  let currentNode: AstNode = startNode;
  for (const pathPart of componentPath) {
    if (!currentNode.properties) {
      continue;
    }
    for (const property of currentNode.properties) {
      if (property.key.name === pathPart) {
        currentNode = property;
        break;
      }
    }
    if (!currentNode) {
      return null;
    }
    currentNode = currentNode.value;
  }
  return currentNode;
}

/** Get the related component from a node. */
export function getRelatedComponent(
  node: AstNode,
  sourceCode: SourceCode,
  components: ComponentLookup,
): ComponentEntry | null | undefined {
  const componentPath = getComponentPath(node);
  const variableName = componentPath.shift();
  if (!variableName) {
    return null;
  }
  const variableInScope = findVariableInScope(sourceCode, node, variableName);
  if (!variableInScope) {
    return null;
  }
  const defInScope = findDefInScope(variableInScope);
  if (!defInScope) {
    return null;
  }
  const startNode =
    (defInScope.node as unknown as AstNode).init || defInScope.node;
  const currentNode = traverseComponentPath(startNode, componentPath);
  return components.get(currentNode);
}
