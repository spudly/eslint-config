---
'@spudly/eslint-config': minor
---

Bump eslint-plugin-unicorn from ^65.0.0 to ^73.0.0 (engines floor raised to node >=22.0.0 to match) and apply Stephen's per-rule review of the v66–v73 additions (issue #139): 152 rules enabled at 'warn' (auto-upgrading to 'error' on 2027-01-11), including the new unicorn/no-barrel-files at 'warn', 9 rules explicitly left 'off', and the carried renames unicorn/no-array-for-each → unicorn/no-for-each ('error') and unicorn/prevent-abbreviations → unicorn/name-replacements ('off'); the deleted unicorn/no-hex-escape is replaced by unicorn/prefer-unicode-code-point-escapes. unicorn/max-nested-calls is ['warn', {max: 3}] for source files and 'off' for test files.
