/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 * Utility class and functions for React component detection.
 * @author Yannick Croissant
 * Detection utilities and visitors live in the component-utils,
 * component-related, and component-detection sibling modules.
 */
import type {Rule} from 'eslint';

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

/** Components */
export class Components {
  private list: Record<string, ComponentEntry> = {};

  private getId(node: AstNode): string {
    return node?.range.join(':');
  }

  /** Add a node, or update it if already listed. Confidence: 0/1/2. */
  add(node: AstNode, confidence: number): void {
    const id = this.getId(node);
    if (this.list[id]) {
      this.list[id].confidence =
        confidence === 0 || this.list[id].confidence === 0
          ? 0
          : Math.max(this.list[id].confidence, confidence);
      return;
    }
    this.list[id] = {confidence, node};
  }

  /** Find a component in the list using its node. */
  get(node: AstNode): ComponentEntry | undefined {
    const id = this.getId(node);
    return this.list[id];
  }

  /** Update a component in the list. */
  set(node: AstNode, props: Record<string, unknown>): void {
    let currentNode = node;
    while (currentNode && !this.list[this.getId(currentNode)]) {
      currentNode = node.parent;
    }
    if (!currentNode) {
      return;
    }
    const id = this.getId(currentNode);
    this.list[id] = {...(this.list[id] as ComponentEntry), ...props};
  }

  /** Return only the components detected with confidence >= 2. */
  all(): Record<string, ComponentEntry> {
    const list: Record<string, ComponentEntry> = {};
    for (const i of Object.keys(this.list)) {
      if ((this.list[i] as ComponentEntry).confidence >= 2) {
        list[i] = this.list[i] as ComponentEntry;
      }
    }
    return list;
  }

  /** Count only the components detected with confidence >= 2. */
  length(): number {
    let length = 0;
    for (const i of Object.keys(this.list)) {
      if ((this.list[i] as ComponentEntry).confidence >= 2) {
        length += 1;
      }
    }
    return length;
  }

  /** Wrap a rule so detection runs alongside its own visitors. */
  static detect(
    rule: ComponentRule,
  ): (context: Rule.RuleContext) => Rule.RuleListener {
    return (context: Rule.RuleContext) => componentRule(rule, context);
  }
}

function componentRule(
  rule: ComponentRule,
  context: Rule.RuleContext,
): Rule.RuleListener {
  const components = new Components();
  const utils = createComponentUtils(context.sourceCode, components);
  const detection = createDetectionInstructions(utils, components);
  const ruleInstructions = rule(
    context,
    components,
    utils as Record<string, (node: AstNode) => AstNode | boolean | null>,
  );
  return mergeInstructions(detection, ruleInstructions);
}
