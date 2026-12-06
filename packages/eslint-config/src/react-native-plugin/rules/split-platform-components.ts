/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 *
 * @fileoverview Android and IOS components should be
 * used in platform specific React Native components.
 * @author Tom Hastjarjanto
 * The filename comes from `context.filename`; the removed
 * `context.getFilename()` is not used.
 */
import type {Rule} from 'eslint';

import {
  isAstNode,
  nameProp,
  nodeChild,
  nodeChildren,
  stringProp,
  type AstNode,
} from '../../ast-node.js';

type SplitPlatformOptions = {
  androidPathRegex?: string;
  iosPathRegex?: string;
};

type PlatformState = {
  androidPathRegex: RegExp;
  iosPathRegex: RegExp;
  reactComponents: AstNode[];
};

const ANDROID_MESSAGE = 'Android components should be placed in android files';
const IOS_MESSAGE = 'IOS components should be placed in ios files';
const CONFLICT_MESSAGE = "IOS and Android components can't be mixed";

function getName(node: AstNode): string | undefined {
  if (node.type === 'Property') {
    const key = nodeChild(node, 'key') ?? nodeChild(node, 'argument');
    if (!key) return undefined;
    return key.type === 'Identifier' ? nameProp(key) : stringProp(key, 'value');
  }
  if (node.type === 'Identifier') {
    return nameProp(node);
  }
  return undefined;
}

function hasNodeWithName(nodes: AstNode[], name: string): boolean {
  return nodes.some(node => {
    const nodeName = getName(node);
    return nodeName?.includes(name);
  });
}

function reportComponent(
  context: Rule.RuleContext,
  state: PlatformState,
  node: AstNode,
  conflict: boolean,
): void {
  const propName = getName(node);
  if (propName === undefined) return;
  const filename = context.filename;
  if (propName.includes('IOS') && !state.iosPathRegex.test(filename)) {
    context.report({
      message: conflict ? CONFLICT_MESSAGE : IOS_MESSAGE,
      node,
    });
  }
  if (propName.includes('Android') && !state.androidPathRegex.test(filename)) {
    context.report({
      message: conflict ? CONFLICT_MESSAGE : ANDROID_MESSAGE,
      node,
    });
  }
}

function reportErrors(context: Rule.RuleContext, state: PlatformState): void {
  const components = state.reactComponents;
  const conflict =
    hasNodeWithName(components, 'IOS') &&
    hasNodeWithName(components, 'Android');
  for (const node of components) {
    reportComponent(context, state, node, conflict);
  }
}

function onImportDeclaration(state: PlatformState, node: AstNode): void {
  const source = nodeChild(node, 'source');
  if (!source || stringProp(source, 'value') !== 'react-native') return;
  for (const importSpecifier of nodeChildren(node, 'specifiers')) {
    if (importSpecifier.type !== 'ImportSpecifier') continue;
    const imported = nodeChild(importSpecifier, 'imported');
    if (imported) {
      state.reactComponents = [...state.reactComponents, imported];
    }
  }
}

function onVariableDeclarator(state: PlatformState, node: AstNode): void {
  const id = nodeChild(node, 'id');
  const init = nodeChild(node, 'init');
  if (id?.type !== 'ObjectPattern' || !init) return;
  if (nameProp(init) !== 'React') return;
  state.reactComponents = [
    ...state.reactComponents,
    ...nodeChildren(id, 'properties'),
  ];
}

function createState(context: Rule.RuleContext): PlatformState {
  const options = context.options[0] as SplitPlatformOptions | undefined;
  return {
    androidPathRegex: options?.androidPathRegex
      ? new RegExp(options.androidPathRegex)
      : /\.android\.[j|t]sx?$/,
    iosPathRegex: options?.iosPathRegex
      ? new RegExp(options.iosPathRegex)
      : /\.ios\.[j|t]sx?$/,
    reactComponents: [],
  };
}

type Handler = (state: PlatformState, node: AstNode) => void;

function guarded(state: PlatformState, handler: Handler) {
  // Listener nodes arrive as the parser's concrete node types; this
  // guard is the boundary where they become the structural AstNode.
  return (node: unknown) => {
    if (isAstNode(node)) handler(state, node);
  };
}

const rule: Rule.RuleModule = {
  create(context) {
    const state = createState(context);
    return {
      'ImportDeclaration': guarded(state, onImportDeclaration),
      'Program:exit': () => {
        reportErrors(context, state);
      },
      'VariableDeclarator': guarded(state, onVariableDeclarator),
    };
  },
  meta: {
    fixable: 'code',
    schema: [
      {
        additionalProperties: false,
        properties: {
          androidPathRegex: {
            type: 'string',
          },
          iosPathRegex: {
            type: 'string',
          },
        },
        type: 'object',
      },
    ],
  },
};

export default rule;
