import {boolProp, nodeChild, stringProp, unknownProp} from './ast-node.js';
import type {AstNode} from './react-component-detection.js';

type RuleOptions = {
  IIFEs?: boolean;
  max?: number;
  skipBlankLines?: boolean;
  skipComments?: boolean;
};

export function parseOptions(raw: unknown): Required<RuleOptions> {
  if (typeof raw === 'number') {
    return {IIFEs: false, max: raw, skipBlankLines: false, skipComments: false};
  }
  const option = (raw ?? {}) as RuleOptions;
  return {
    IIFEs: Boolean(option.IIFEs),
    max: typeof option.max === 'number' ? option.max : 50,
    skipBlankLines: Boolean(option.skipBlankLines),
    skipComments: Boolean(option.skipComments),
  };
}

export function isIIFE(node: AstNode): boolean {
  const parent = node.parent;
  return (
    (node.type === 'FunctionExpression' ||
      node.type === 'ArrowFunctionExpression') &&
    Boolean(parent) &&
    parent?.type === 'CallExpression' &&
    nodeChild(parent, 'callee') === node
  );
}

export function isEmbedded(node: AstNode): boolean {
  const parent = node.parent;
  if (!parent || node !== unknownProp(parent, 'value')) return false;
  if (parent.type === 'MethodDefinition') return true;
  if (parent.type === 'Property') {
    return (
      boolProp(parent, 'method') ||
      stringProp(parent, 'kind') === 'get' ||
      stringProp(parent, 'kind') === 'set'
    );
  }
  return false;
}

function methodFunctionName(
  parent: AstNode,
  key: AstNode | undefined,
  nodeIdName: string | undefined,
  tokens: string[],
): string {
  const kind = stringProp(parent, 'kind');
  if (kind === 'constructor') return 'constructor';
  if (kind === 'get') tokens.push('getter');
  else if (kind === 'set') tokens.push('setter');
  else tokens.push('method');
  const name =
    key?.type === 'PrivateIdentifier'
      ? `#${stringProp(key, 'name') ?? ''}`
      : ((key ? stringProp(key, 'name') : undefined) ??
        (key ? stringProp(key, 'value') : undefined));
  if (name) tokens.push(`'${name}'`);
  else if (nodeIdName) tokens.push(`'${nodeIdName}'`);
  return tokens.join(' ');
}

export function functionName(node: AstNode): string {
  const parent = node.parent;
  const tokens: string[] = [];
  const isMethodParent =
    parent &&
    (parent.type === 'Property' ||
      parent.type === 'MethodDefinition' ||
      parent.type === 'PropertyDefinition');
  const key = parent ? nodeChild(parent, 'key') : undefined;
  if (isMethodParent && boolProp(parent, 'static')) tokens.push('static');
  if (
    isMethodParent &&
    !boolProp(parent, 'computed') &&
    key?.type === 'PrivateIdentifier'
  ) {
    tokens.push('private');
  }
  if (boolProp(node, 'async')) tokens.push('async');
  if (boolProp(node, 'generator')) tokens.push('generator');
  const nodeId = nodeChild(node, 'id');
  const nodeIdName = nodeId ? stringProp(nodeId, 'name') : undefined;
  if (isMethodParent) {
    return methodFunctionName(parent, key, nodeIdName, tokens);
  }
  if (node.type === 'ArrowFunctionExpression') tokens.push('arrow');
  tokens.push('function');
  if (nodeIdName) tokens.push(`'${nodeIdName}'`);
  return tokens.join(' ');
}
