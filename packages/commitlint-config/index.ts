/**
 * @spudly/commitlint-config — the shared commitlint base.
 *
 * The base is exactly @commitlint/config-conventional, so every repo
 * enforces the same commit-message contract. Repo-specific rules
 * stay in each consumer, layered on top of this base in its own
 * commitlint config; nothing repo-specific belongs here.
 */
import type {UserConfig} from '@commitlint/types';

const config: UserConfig = {
  extends: ['@commitlint/config-conventional'],
};

export default config;
