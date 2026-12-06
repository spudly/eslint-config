import {
  calleeName,
  stringFragments,
} from './no-source-reads-in-tests-fragments.js';
import {nodeChild, nodeChildren} from './ast-node.js';
import type {AstNode} from './no-source-reads-in-tests-fragments.js';
import {
  derivesFromReaddir,
  identifiersIn,
  isLegitTarget,
  isSourceDirectory,
  isSourceTarget,
  READ_FUNCTIONS,
  sourceFragmentOf,
} from './no-source-reads-in-tests-helpers.js';
import {
  arrowName,
  createRuleState,
  handleVariableDeclarator,
  pushFunction,
  registerHelper,
} from './no-source-reads-in-tests-state.js';
import type {
  ReportContext,
  RuleState,
} from './no-source-reads-in-tests-state.js';

function handleNonReadCall(
  state: RuleState,
  node: AstNode,
  name: string,
): void {
  const paramIndex = state.helpers.get(name);
  if (paramIndex === undefined) return;
  const arg = nodeChildren(node, 'arguments')[paramIndex];
  if (!arg) return;
  const fragments = stringFragments(arg, state.variables);
  if (!isLegitTarget(fragments) && isSourceTarget(fragments)) {
    state.context.report({node, messageId: 'dynamicSourceRead'});
  }
}

function registerTargetParams(state: RuleState, target: AstNode): void {
  const fn = state.functionStack.at(-1);
  if (!fn) return;
  for (const id of identifiersIn(target)) {
    if (fn.params.includes(id)) registerHelper(state, id);
  }
}

function handleReaddir(
  state: RuleState,
  node: AstNode,
  fragments: string[],
): void {
  if (isSourceDirectory(fragments)) {
    state.context.report({node, messageId: 'dynamicSourceRead'});
  }
  const currentFn = state.functionStack.at(-1);
  if (currentFn?.name) state.enumeratorHelpers.add(currentFn.name);
}

function handleReadCall(state: RuleState, node: AstNode, name: string): void {
  const target = nodeChildren(node, 'arguments')[0];
  if (!target) return;
  registerTargetParams(state, target);
  const fragments = stringFragments(target, state.variables);
  if (isLegitTarget(fragments)) return;
  if (isSourceTarget(fragments)) {
    state.context.report({
      node,
      messageId: 'sourceRead',
      data: {target: sourceFragmentOf(fragments) ?? name},
    });
    return;
  }
  if (name === 'readdirSync') {
    handleReaddir(state, node, fragments);
    return;
  }
  if (
    derivesFromReaddir(target, state.variables, state.enumeratorHelpers) ||
    derivesFromReaddir(node, state.variables, state.enumeratorHelpers)
  ) {
    state.context.report({node, messageId: 'dynamicSourceRead'});
  }
}

function handleCallExpression(state: RuleState, node: AstNode): void {
  const callee = nodeChild(node, 'callee');
  const name = callee ? calleeName(callee) : undefined;
  if (!name) return;
  if (!READ_FUNCTIONS.has(name)) {
    handleNonReadCall(state, node, name);
    return;
  }
  handleReadCall(state, node, name);
}

export function createVisitors(context: ReportContext) {
  const state = createRuleState(context);
  const pop = () => {
    state.functionStack.pop();
  };
  return {
    'FunctionDeclaration': (node: AstNode) => {
      pushFunction(state, node);
    },
    'FunctionDeclaration:exit': pop,
    'FunctionExpression': (node: AstNode) => {
      pushFunction(state, node);
    },
    'FunctionExpression:exit': pop,
    'ArrowFunctionExpression': (node: AstNode) => {
      pushFunction(state, node, arrowName(node));
    },
    'ArrowFunctionExpression:exit': pop,
    'VariableDeclarator': (node: AstNode) => {
      handleVariableDeclarator(state, node);
    },
    'CallExpression': (node: AstNode) => {
      handleCallExpression(state, node);
    },
  };
}
