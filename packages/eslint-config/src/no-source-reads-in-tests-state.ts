import {nameProp, nodeChild, nodeChildren} from './ast-node.js';
import type {AstNode, Variables} from './no-source-reads-in-tests-fragments.js';

export type FunctionFrame = {
  name: string | undefined;
  params: string[];
};

export type ReportContext = {
  report(descriptor: {
    node: AstNode;
    messageId: string;
    data?: {target: string};
  }): void;
};

export type RuleState = {
  context: ReportContext;
  variables: Variables;
  helpers: Map<string, number>;
  functionStack: FunctionFrame[];
  enumeratorHelpers: Set<string>;
};

export function createRuleState(context: ReportContext): RuleState {
  return {
    context,
    variables: new Map(),
    helpers: new Map(),
    functionStack: [],
    enumeratorHelpers: new Set(),
  };
}

export function registerHelper(state: RuleState, paramName: string): void {
  const fn = state.functionStack.at(-1);
  if (!fn?.name) return;
  const index = fn.params.indexOf(paramName);
  if (index !== -1) state.helpers.set(fn.name, index);
}

export function pushFunction(
  state: RuleState,
  node: AstNode,
  name?: string,
): void {
  const id = nodeChild(node, 'id');
  state.functionStack.push({
    name: name ?? (id ? nameProp(id) : undefined),
    params: nodeChildren(node, 'params')
      .filter(param => param.type === 'Identifier')
      .map(param => nameProp(param))
      .filter((paramName): paramName is string => paramName !== undefined),
  });
}

export function arrowName(node: AstNode): string | undefined {
  const parent = node.parent;
  if (parent?.type !== 'VariableDeclarator') return undefined;
  const id = nodeChild(parent, 'id');
  return id?.type === 'Identifier' ? nameProp(id) : undefined;
}

function forLoopRight(node: AstNode): AstNode | undefined {
  const parent = node.parent;
  const grandparent = parent?.parent;
  if (
    grandparent &&
    (grandparent.type === 'ForOfStatement' ||
      grandparent.type === 'ForInStatement')
  ) {
    return nodeChild(grandparent, 'right');
  }
  return undefined;
}

function patternInit(node: AstNode): AstNode | undefined {
  return nodeChild(node, 'init') ?? forLoopRight(node);
}

function patternElements(node: AstNode): AstNode[] {
  const id = nodeChild(node, 'id');
  if (!id) return [];
  return id.type === 'ArrayPattern'
    ? nodeChildren(id, 'elements')
    : nodeChildren(id, 'properties');
}

function handlePatternDeclarator(state: RuleState, node: AstNode): void {
  const init = patternInit(node);
  if (!init) return;
  for (const element of patternElements(node)) {
    const target =
      element.type === 'RestElement' ? nodeChild(element, 'argument') : element;
    if (!target) continue;
    const nameNode =
      target.type === 'Property' ? nodeChild(target, 'value') : target;
    if (nameNode?.type === 'Identifier') {
      const name = nameProp(nameNode);
      if (name) state.variables.set(name, init);
    }
  }
}

export function handleVariableDeclarator(
  state: RuleState,
  node: AstNode,
): void {
  const id = nodeChild(node, 'id');
  if (id?.type === 'ArrayPattern' || id?.type === 'ObjectPattern') {
    handlePatternDeclarator(state, node);
    return;
  }
  if (id?.type !== 'Identifier') return;
  const name = nameProp(id);
  if (!name) return;
  const init = nodeChild(node, 'init');
  if (init) {
    state.variables.set(name, init);
  } else {
    const right = forLoopRight(node);
    if (right) state.variables.set(name, right);
  }
}
