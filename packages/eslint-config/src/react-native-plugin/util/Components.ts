/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 * Utility class and functions for React component detection.
 * @author Yannick Croissant
 * Detection utilities and visitors live in the component-utils,
 * component-related, and component-detection sibling modules.
 * The upstream `Components` class is a plain factory here (this
 * codebase bans classes): `createComponents` builds the list, and
 * the `Components` object carries only the static `detect` wrapper.
 */
import type {Rule} from 'eslint';

import {unknownProp} from '../../ast-node.js';

import {
  createDetectionInstructions,
  mergeInstructions,
} from './component-detection.js';
import type {AstNode, ComponentEntry} from './component-types.js';
import {createComponentUtils} from './component-utils.js';

export type ComponentRule = (
  context: Rule.RuleContext,
  components: Components,
  utils: Record<string, (node: AstNode) => AstNode | boolean | null>,
) => Rule.RuleListener;

/** The components detected so far in one rule run. */
export type Components = {
  /** Add a node, or update it if already listed. Confidence: 0/1/2. */
  add(node: AstNode, confidence: number): void;
  /** Return only the components detected with confidence >= 2. */
  all(): Record<string, ComponentEntry>;
  /** Find a component in the list using its node. */
  get(node: AstNode): ComponentEntry | undefined;
  /** Count only the components detected with confidence >= 2. */
  length(): number;
  /** Update a component in the list. */
  set(node: AstNode, props: Record<string, unknown>): void;
};

type ComponentList = Record<string, ComponentEntry>;

function getId(node: AstNode): string {
  const range: unknown = unknownProp(node, 'range');
  return Array.isArray(range) ? range.join(':') : '';
}

function addToList(
  list: ComponentList,
  node: AstNode,
  confidence: number,
): void {
  const id = getId(node);
  const existing = list[id];
  if (existing) {
    existing.confidence =
      confidence === 0 || existing.confidence === 0
        ? 0
        : Math.max(existing.confidence, confidence);
    return;
  }
  list[id] = {confidence, node};
}

function confidentList(list: ComponentList): ComponentList {
  const result: ComponentList = {};
  for (const i of Object.keys(list)) {
    const entry = list[i];
    if (entry && entry.confidence >= 2) {
      result[i] = entry;
    }
  }
  return result;
}

function confidentCount(list: ComponentList): number {
  let length = 0;
  for (const i of Object.keys(list)) {
    const entry = list[i];
    if (entry && entry.confidence >= 2) {
      length += 1;
    }
  }
  return length;
}

function setInList(
  list: ComponentList,
  node: AstNode,
  props: Record<string, unknown>,
): void {
  let currentNode: AstNode | null | undefined = node;
  while (currentNode && !list[getId(currentNode)]) {
    currentNode = node.parent;
  }
  if (!currentNode) {
    return;
  }
  const id = getId(currentNode);
  const existing = list[id];
  if (existing) {
    list[id] = {...existing, ...props};
  }
}

/** Create an empty component list for one rule run. */
export function createComponents(): Components {
  const list: ComponentList = {};
  return {
    add: (node, confidence) => {
      addToList(list, node, confidence);
    },
    all: () => confidentList(list),
    get: node => list[getId(node)],
    length: () => confidentCount(list),
    set: (node, props) => {
      setInList(list, node, props);
    },
  };
}

/** Wrap a rule so detection runs alongside its own visitors. */
export const Components = {
  detect(
    rule: ComponentRule,
  ): (context: Rule.RuleContext) => Rule.RuleListener {
    return (context: Rule.RuleContext) => componentRule(rule, context);
  },
};

function componentRule(
  rule: ComponentRule,
  context: Rule.RuleContext,
): Rule.RuleListener {
  const components = createComponents();
  const utils = createComponentUtils(context.sourceCode, components);
  const detection = createDetectionInstructions(utils, components);
  const ruleInstructions = rule(
    context,
    components,
    utils as Record<string, (node: AstNode) => AstNode | boolean | null>,
  );
  return mergeInstructions(detection, ruleInstructions);
}
