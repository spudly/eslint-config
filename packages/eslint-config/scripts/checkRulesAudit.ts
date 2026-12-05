/**
 * checkRulesAudit — the finding computations for checkRules.ts.
 *
 * Split out of `checkRules.ts` so no file exceeds the max-lines
 * limit; `checkRules` builds the rule maps and calls these. The
 * categories and their policies: docs/config-rationale.md,
 * "check-rules audit".
 */
export type RuleInfo = {
  deprecated: boolean;
  replacedBy: string[];
  source: string;
};

export function computeDeprecatedUnknown(
  available: Map<string, RuleInfo>,
  configured: Map<string, Set<string>>,
  registeredPrefixes: Set<string>,
): {deprecated: string[]; unknown: string[]} {
  const deprecated: string[] = [];
  const unknown: string[] = [];
  for (const [ruleId, exportsSet] of configured) {
    const where = [...exportsSet].join(', ');
    const prefix = ruleId.includes('/')
      ? ruleId.slice(0, ruleId.lastIndexOf('/'))
      : null;
    if (available.has(ruleId)) {
      const info = available.get(ruleId);
      if (info?.deprecated) {
        const hint =
          info.replacedBy.length > 0
            ? ` — replaced by ${info.replacedBy.join(', ')}`
            : '';
        deprecated.push(`${ruleId} (configured in: ${where})${hint}`);
      }
    } else if (prefix === null || registeredPrefixes.has(prefix)) {
      // Core rule that no longer exists, or a rule of a plugin this
      // package registers that no longer exists in the installed plugin.
      unknown.push(`${ruleId} (configured in: ${where})`);
    }
  }
  return {deprecated, unknown};
}

export function computeMissing(
  available: Map<string, RuleInfo>,
  decided: Map<string, Set<string>>,
  idsByRuleObject: Map<object, Set<string>>,
): string[] {
  const missing: string[] = [];
  for (const [ruleId, info] of available) {
    if (info.deprecated) continue; // deprecated rules are removed, not added
    // Alias grouping: decided if any registered name of the same rule
    // object is configured.
    let isDecided = decided.has(ruleId);
    if (!isDecided) {
      for (const ids of idsByRuleObject.values()) {
        if (ids.has(ruleId)) {
          isDecided = [...ids].some(id => decided.has(id));
          break;
        }
      }
    }
    if (!isDecided) missing.push(`${ruleId} (from ${info.source})`);
  }
  return missing;
}
