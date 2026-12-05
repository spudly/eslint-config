import type {Rule} from 'eslint';

import {
  hasProp,
  nameProp,
  nodeChild,
  nodeChildren,
  type AstNode,
} from '../../ast-node.js';

import type {ComponentEntry, ComponentLookup} from './component-types.js';

type SourceCode = Rule.RuleContext['sourceCode'];

// The ESLint SourceCode APIs expect the parser's concrete node
// types; AstNode is this codebase's structural view of the same
// nodes, so crossing that API boundary converts between the two
// views (the same documented boundary as component-utils.ts).
type EslintNode = Parameters<SourceCode['getScope']>[0];
type Scope = ReturnType<SourceCode['getScope']>;
type ScopeVariable = Scope['variables'][number];
type ScopeDefinition = ScopeVariable['defs'][number];

function toEslintNode(node: AstNode): EslintNode {
  return node as unknown as EslintNode;
}

function getComponentPath(node: AstNode): string[] {
  let currentNode: AstNode | undefined = node;
  const componentPath: string[] = [];
  while (currentNode) {
    const property = nodeChild(currentNode, 'property');
    if (property?.type === 'Identifier') {
      const propertyName = nameProp(property);
      if (propertyName) {
        componentPath.push(propertyName);
      }
    }
    const object = nodeChild(currentNode, 'object');
    if (object?.type === 'Identifier') {
      const objectName = nameProp(object);
      if (objectName) {
        componentPath.push(objectName);
      }
    }
    currentNode = object;
  }
  componentPath.reverse();
  return componentPath;
}

function findVariableInScope(
  sourceCode: SourceCode,
  node: AstNode,
  variableName: string,
): ScopeVariable | undefined {
  const {variables} = sourceCode.getScope(toEslintNode(node));
  for (const variable of variables) {
    if (variable.name === variableName) {
      return variable;
    }
  }
  return undefined;
}

function findDefInScope(
  variableInScope: ScopeVariable,
): ScopeDefinition | undefined {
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
): AstNode | undefined {
  let currentNode: AstNode | undefined = startNode;
  for (const pathPart of componentPath) {
    if (!currentNode) {
      return undefined;
    }
    if (!hasProp(currentNode, 'properties')) {
      continue;
    }
    const properties = nodeChildren(currentNode, 'properties');
    let matched: AstNode | undefined;
    for (const property of properties) {
      const key = nodeChild(property, 'key');
      if (key && nameProp(key) === pathPart) {
        matched = property;
        break;
      }
    }
    currentNode = matched
      ? nodeChild(matched, 'value')
      : nodeChild(currentNode, 'value');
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
  const defNode = defInScope.node as unknown as AstNode;
  const startNode = nodeChild(defNode, 'init') ?? defNode;
  const currentNode = traverseComponentPath(startNode, componentPath);
  return currentNode ? components.get(currentNode) : undefined;
}
