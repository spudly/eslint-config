import type {AstNode, BindingSets} from './no-create-element-bindings.js';
import {memberPropertyName} from './no-create-element-bindings.js';
import {collectBindings} from './no-create-element-collect.js';
import {isPascalCase} from './react-component-detection.js';

/**
 * Visitor factory for `no-create-element`: tracks enclosing
 * functions (for `allowFunctions` and parameter shadowing) and
 * reports element-creation and direct component calls. See
 * docs/jsx-and-create-element-rationale.md.
 */

type FunctionFrame = {name?: string; params: Set<string>};

export type ReportContext = {
  report: (descriptor: {
    node: AstNode;
    messageId: string;
    data: {name: string};
  }) => void;
};

export type CallContext = {
  context: ReportContext;
  sets: BindingSets;
  allowFunctions: Set<string>;
  functionStack: FunctionFrame[];
};

function functionName(node: AstNode): string | undefined {
  const parent = node.parent;
  return (
    (node.id?.name as string | undefined) ??
    (parent?.type === 'VariableDeclarator' && parent.id.type === 'Identifier'
      ? (parent.id.name as string)
      : undefined) ??
    (parent?.type === 'Property' && parent.key.type === 'Identifier'
      ? (parent.key.name as string)
      : undefined)
  );
}

function pushFunction(callCtx: CallContext, node: AstNode): void {
  callCtx.functionStack.push({
    name: functionName(node),
    params: new Set(
      (node.params as AstNode[])
        .filter(p => p.type === 'Identifier')
        .map(p => p.name as string),
    ),
  });
}

function inAllowedFunction(callCtx: CallContext): boolean {
  return callCtx.functionStack.some(
    frame => frame.name && callCtx.allowFunctions.has(frame.name),
  );
}

function paramShadowed(callCtx: CallContext, name: string): boolean {
  return callCtx.functionStack.some(frame => frame.params.has(name));
}

function handleIdentifierCall(callCtx: CallContext, node: AstNode): void {
  const name = node.callee.name as string;
  if (
    callCtx.sets.createElementFns.has(name) &&
    !paramShadowed(callCtx, name)
  ) {
    callCtx.context.report({node, messageId: 'createElement', data: {name}});
    return;
  }
  // Direct invocation of an imported or proven local component.
  if (
    isPascalCase(name) &&
    !paramShadowed(callCtx, name) &&
    (callCtx.sets.importedComponents.has(name) ||
      callCtx.sets.localComponents.has(name))
  ) {
    callCtx.context.report({
      node,
      messageId: 'directComponentCall',
      data: {name},
    });
  }
}

function handleMemberCall(callCtx: CallContext, node: AstNode): void {
  const {callee} = node;
  if (
    memberPropertyName(callee) !== 'createElement' ||
    callee.object.type !== 'Identifier'
  ) {
    return;
  }
  const objectName = callee.object.name as string;
  if (paramShadowed(callCtx, objectName)) return;
  const isReactObject = callCtx.sets.reactObjects.has(objectName);
  const isGlobalReact =
    objectName === 'React' &&
    !callCtx.sets.reactObjects.has(objectName) &&
    !callCtx.sets.shadowed.has(objectName);
  if (isReactObject || isGlobalReact) {
    callCtx.context.report({
      node,
      messageId: 'createElement',
      data: {name: `${objectName}.createElement`},
    });
  }
}

function handleCallExpression(callCtx: CallContext, node: AstNode): void {
  if (inAllowedFunction(callCtx)) return;
  if (node.callee.type === 'Identifier') {
    handleIdentifierCall(callCtx, node);
  } else if (node.callee.type === 'MemberExpression') {
    handleMemberCall(callCtx, node);
  }
}

export function createVisitors(
  callCtx: CallContext,
): Record<string, (node: AstNode) => void> {
  const onFunction = (node: AstNode) => {
    pushFunction(callCtx, node);
  };
  const onFunctionExit = () => {
    callCtx.functionStack.pop();
  };
  return {
    'Program': (node: AstNode) => {
      collectBindings(callCtx.sets, node);
    },
    'FunctionDeclaration': onFunction,
    'FunctionDeclaration:exit': onFunctionExit,
    'FunctionExpression': onFunction,
    'FunctionExpression:exit': onFunctionExit,
    'ArrowFunctionExpression': onFunction,
    'ArrowFunctionExpression:exit': onFunctionExit,
    'CallExpression': (node: AstNode) => {
      handleCallExpression(callCtx, node);
    },
  };
}
