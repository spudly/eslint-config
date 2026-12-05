import {
  cookedValue,
  isAstNode,
  nameProp,
  nodeChild,
  nodeChildren,
  stringProp,
  type AstNode,
} from '../../ast-node.js';

const getStyleSheetObjectNames = (
  settings: Record<string, unknown>,
): string[] =>
  (settings['react-native/style-sheet-object-names'] as
    string[] | undefined) ?? ['StyleSheet'];

function containsStyleSheetObjectInNode(
  node: AstNode,
  objectNames: string[],
): boolean {
  if (node.type !== 'CallExpression') return false;
  const callee = nodeChild(node, 'callee');
  const object = callee ? nodeChild(callee, 'object') : undefined;
  const objectName = object ? nameProp(object) : undefined;
  return Boolean(objectName && objectNames.includes(objectName));
}

function containsCreateCallInNode(node: AstNode): boolean {
  const callee = nodeChild(node, 'callee');
  const property = callee ? nodeChild(callee, 'property') : undefined;
  return property !== undefined && nameProp(property) === 'create';
}

function isStyleSheetDeclarationInNode(
  node: AstNode,
  settings: Record<string, unknown>,
): boolean {
  const names = getStyleSheetObjectNames(settings);
  const sheet = containsStyleSheetObjectInNode(node, names);
  return sheet && containsCreateCallInNode(node);
}

// Properties of the object passed as the call's first argument
// (`StyleSheet.create({ ... })`); non-node entries are dropped.
function firstArgumentProperties(node: AstNode): AstNode[] {
  if (node.type !== 'CallExpression') return [];
  const first = nodeChildren(node, 'arguments')[0];
  return first ? nodeChildren(first, 'properties') : [];
}

function chunkProperties(properties: AstNode[]): AstNode[][] {
  const result: AstNode[][] = [];
  let chunk: AstNode[] = [];
  for (const property of properties) {
    if (property.type === 'Property') {
      chunk.push(property);
    } else if (chunk.length > 0) {
      result.push(chunk);
      chunk = [];
    }
  }
  if (chunk.length > 0) result.push(chunk);
  return result;
}

function expressionIdentifier(node: AstNode): string {
  switch (node.type) {
    case 'Identifier': {
      return nameProp(node) ?? '';
    }
    case 'Literal': {
      return stringProp(node, 'value') ?? '';
    }
    case 'TemplateLiteral': {
      const expressions = nodeChildren(node, 'expressions');
      return nodeChildren(node, 'quasis').reduce(
        (result: string, quasi: AstNode, index: number) =>
          result +
          (cookedValue(quasi) ?? '') +
          getExpressionIdentifier(expressions[index]),
        '',
      );
    }
    default: {
      return '';
    }
  }
}

function isEitherShortHand(property1: string, property2: string): boolean {
  const shorthands = new Set(['margin', 'padding', 'border', 'flex']);
  if (shorthands.has(property1)) return property2.startsWith(property1);
  if (shorthands.has(property2)) return property1.startsWith(property2);
  return false;
}

// Exported helpers accept `unknown` and narrow through `isAstNode`:
// callers in the vendored plugin still hand over untyped nodes, so
// the typed implementations above never see an un-narrowed node.
function containsStyleSheetObject(
  node: unknown,
  objectNames: string[],
): boolean {
  return isAstNode(node) && containsStyleSheetObjectInNode(node, objectNames);
}

function containsCreateCall(node: unknown): boolean {
  return isAstNode(node) && containsCreateCallInNode(node);
}

function isStyleSheetDeclaration(
  node: unknown,
  settings: Record<string, unknown>,
): boolean {
  return isAstNode(node) && isStyleSheetDeclarationInNode(node, settings);
}

function getStyleSheetName(node: unknown): string | undefined {
  if (!isAstNode(node)) return undefined;
  const parent = node.parent ?? undefined;
  const id = parent ? nodeChild(parent, 'id') : undefined;
  return id ? nameProp(id) : undefined;
}

function getStyleDeclarations(node: unknown): AstNode[] {
  if (!isAstNode(node)) return [];
  return firstArgumentProperties(node).filter(p => p.type === 'Property');
}

function getPropertiesChunks(properties: unknown): AstNode[][] {
  if (!Array.isArray(properties)) return [];
  const nodes = properties.filter((p): p is AstNode => isAstNode(p));
  return chunkProperties(nodes);
}

function getStyleDeclarationsChunks(node: unknown): AstNode[][] {
  return isAstNode(node) ? chunkProperties(firstArgumentProperties(node)) : [];
}

function getExpressionIdentifier(node: unknown): string {
  return isAstNode(node) ? expressionIdentifier(node) : '';
}

function getStylePropertyIdentifier(node: unknown): string {
  if (!isAstNode(node)) return '';
  const key = nodeChild(node, 'key');
  return key ? expressionIdentifier(key) : '';
}

function isStyleAttribute(node: unknown): boolean {
  if (!isAstNode(node) || node.type !== 'JSXAttribute') return false;
  const nameNode = nodeChild(node, 'name');
  const attributeName = nameNode ? nameProp(nameNode) : undefined;
  return attributeName?.toLowerCase().includes('style') ?? false;
}

export const declarationHelpers = {
  containsCreateCall,
  containsStyleSheetObject,
  getExpressionIdentifier,
  getPropertiesChunks,
  getStyleDeclarations,
  getStyleDeclarationsChunks,
  getStylePropertyIdentifier,
  getStyleSheetName,
  isEitherShortHand,
  isStyleAttribute,
  isStyleSheetDeclaration,
};
