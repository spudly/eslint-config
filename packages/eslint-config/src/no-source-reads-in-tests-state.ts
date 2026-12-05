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
  state.functionStack.push({
    name: name ?? (node.id?.name as string | undefined),
    params: (node.params as AstNode[])
      .filter(p => p.type === 'Identifier')
      .map(p => p.name as string),
  });
}

export function arrowName(node: AstNode): string | undefined {
  const parent = node.parent;
  return parent?.type === 'VariableDeclarator' &&
    parent.id.type === 'Identifier'
    ? (parent.id.name as string)
    : undefined;
}

function isForLoopParent(node: AstNode): boolean {
  return Boolean(
    node.parent?.parent &&
    (node.parent.parent.type === 'ForOfStatement' ||
      node.parent.parent.type === 'ForInStatement'),
  );
}

function patternInit(node: AstNode): AstNode {
  return (
    node.init ?? (isForLoopParent(node) ? node.parent.parent.right : undefined)
  );
}

function patternElements(node: AstNode): AstNode[] {
  return node.id.type === 'ArrayPattern'
    ? (node.id.elements as AstNode[])
    : (node.id.properties as AstNode[]);
}

function handlePatternDeclarator(state: RuleState, node: AstNode): void {
  const init = patternInit(node);
  if (!init) return;
  for (const element of patternElements(node)) {
    const target = element?.type === 'RestElement' ? element.argument : element;
    const nameNode = target?.type === 'Property' ? target.value : target;
    if (nameNode?.type === 'Identifier') {
      state.variables.set(nameNode.name as string, init);
    }
  }
}

export function handleVariableDeclarator(
  state: RuleState,
  node: AstNode,
): void {
  if (node.id.type === 'ArrayPattern' || node.id.type === 'ObjectPattern') {
    handlePatternDeclarator(state, node);
    return;
  }
  if (node.id.type !== 'Identifier') return;
  if (node.init) {
    state.variables.set(node.id.name as string, node.init);
  } else if (isForLoopParent(node)) {
    state.variables.set(node.id.name as string, node.parent.parent.right);
  }
}
