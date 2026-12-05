import {nameProp, nodeChild, nodeChildren} from './ast-node.js';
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
  const id = nodeChild(node, 'id');
  const ownName = id ? nameProp(id) : undefined;
  if (ownName) return ownName;
  if (parent?.type === 'VariableDeclarator') {
    const parentId = nodeChild(parent, 'id');
    return parentId?.type === 'Identifier' ? nameProp(parentId) : undefined;
  }
  if (parent?.type === 'Property') {
    const key = nodeChild(parent, 'key');
    return key?.type === 'Identifier' ? nameProp(key) : undefined;
  }
  return undefined;
}

function pushFunction(callCtx: CallContext, node: AstNode): void {
  callCtx.functionStack.push({
    name: functionName(node),
    params: new Set(
      nodeChildren(node, 'params')
        .filter(param => param.type === 'Identifier')
        .map(param => nameProp(param))
        .filter((name): name is string => name !== undefined),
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
  const callee = nodeChild(node, 'callee');
  const name = callee ? nameProp(callee) : undefined;
  if (!name) return;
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
  const callee = nodeChild(node, 'callee');
  if (!callee) return;
  const object = nodeChild(callee, 'object');
  if (
    memberPropertyName(callee) !== 'createElement' ||
    object?.type !== 'Identifier'
  ) {
    return;
  }
  const objectName = nameProp(object);
  if (!objectName) return;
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
  const callee = nodeChild(node, 'callee');
  if (callee?.type === 'Identifier') {
    handleIdentifierCall(callCtx, node);
  } else if (callee?.type === 'MemberExpression') {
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
