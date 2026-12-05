import type {AstNode} from './stylesheet-context.js';

const getStyleSheetObjectNames = (
  settings: Record<string, unknown>,
): string[] =>
  (settings['react-native/style-sheet-object-names'] as
    string[] | undefined) ?? ['StyleSheet'];

function containsStyleSheetObject(
  node: AstNode,
  objectNames: string[],
): boolean {
  return Boolean(
    node &&
    node.type === 'CallExpression' &&
    node.callee?.object?.name &&
    objectNames.includes(node.callee.object.name),
  );
}

function containsCreateCall(node: AstNode): boolean {
  return Boolean(
    node &&
    node.callee &&
    node.callee.property &&
    node.callee.property.name === 'create',
  );
}

function isStyleSheetDeclaration(
  node: AstNode,
  settings: Record<string, unknown>,
): boolean {
  const objectNames = getStyleSheetObjectNames(settings);
  return Boolean(
    containsStyleSheetObject(node, objectNames) && containsCreateCall(node),
  );
}

function getStyleSheetName(node: AstNode): string | undefined {
  if (node?.parent?.id) {
    return node.parent.id.name;
  }
  return undefined;
}

function getStyleDeclarations(node: AstNode): AstNode[] {
  if (
    node &&
    node.type === 'CallExpression' &&
    node.arguments?.[0]?.properties
  ) {
    return node.arguments[0].properties.filter(
      (property: AstNode) => property.type === 'Property',
    );
  }
  return [];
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
  if (chunk.length > 0) {
    result.push(chunk);
  }
  return result;
}

function getStyleDeclarationsChunks(node: AstNode): AstNode[][] {
  if (
    node &&
    node.type === 'CallExpression' &&
    node.arguments?.[0]?.properties
  ) {
    return chunkProperties(node.arguments[0].properties);
  }
  return [];
}

function getExpressionIdentifier(node: AstNode): string {
  if (!node) return '';
  switch (node.type) {
    case 'Identifier': {
      return node.name;
    }
    case 'Literal': {
      return node.value;
    }
    case 'TemplateLiteral': {
      return node.quasis.reduce(
        (result: string, quasi: AstNode, index: number) =>
          result +
          quasi.value.cooked +
          getExpressionIdentifier(node.expressions[index]),
        '',
      );
    }
    default: {
      return '';
    }
  }
}

function getStylePropertyIdentifier(node: AstNode): string {
  if (node?.key) {
    return getExpressionIdentifier(node.key);
  }
  return '';
}

function isStyleAttribute(node: AstNode): boolean {
  return Boolean(
    node.type === 'JSXAttribute' &&
    node.name?.name?.toLowerCase().includes('style'),
  );
}

function isEitherShortHand(property1: string, property2: string): boolean {
  const shorthands = new Set(['margin', 'padding', 'border', 'flex']);
  if (shorthands.has(property1)) {
    return property2.startsWith(property1);
  }
  if (shorthands.has(property2)) {
    return property1.startsWith(property2);
  }
  return false;
}

export const declarationHelpers = {
  containsCreateCall,
  containsStyleSheetObject,
  getExpressionIdentifier,
  getPropertiesChunks: chunkProperties,
  getStyleDeclarations,
  getStyleDeclarationsChunks,
  getStylePropertyIdentifier,
  getStyleSheetName,
  isEitherShortHand,
  isStyleAttribute,
  isStyleSheetDeclaration,
};
