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

// AST nodes are handled structurally in the vendored code, so this
// alias is intentionally `any` (same as the untyped upstream source).
type AstNode = any;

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
    const key = node.key || node.argument;
    return key.type === 'Identifier' ? key.name : key.value;
  }
  if (node.type === 'Identifier') {
    return node.name;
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
  const propName = getName(node)!;
  const filename = context.filename;
  if (propName.includes('IOS') && !filename.match(state.iosPathRegex)) {
    context.report({
      message: conflict ? CONFLICT_MESSAGE : IOS_MESSAGE,
      node,
    });
  }
  if (propName.includes('Android') && !filename.match(state.androidPathRegex)) {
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
  if (node.source.value === 'react-native') {
    node.specifiers.forEach((importSpecifier: AstNode) => {
      if (importSpecifier.type === 'ImportSpecifier') {
        state.reactComponents = state.reactComponents.concat(
          importSpecifier.imported,
        );
      }
    });
  }
}

function onVariableDeclarator(state: PlatformState, node: AstNode): void {
  const destructuring =
    node.init && node.id && node.id.type === 'ObjectPattern';
  const statelessDestructuring = destructuring && node.init.name === 'React';
  if (destructuring && statelessDestructuring) {
    state.reactComponents = state.reactComponents.concat(node.id.properties);
  }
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

const rule: Rule.RuleModule = {
  create(context) {
    const state = createState(context);
    return {
      'ImportDeclaration': (node: AstNode) => {
        onImportDeclaration(state, node);
      },
      'Program:exit': () => {
        reportErrors(context, state);
      },
      'VariableDeclarator': (node: AstNode) => {
        onVariableDeclarator(state, node);
      },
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
