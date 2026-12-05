# Security Audit — `active-plugin-info`

**Date:** 2026-12-05
**Auditor:** Agent
**Scope:** `active-plugin-info.js`, `lib/*.js`, `build/active-plugin-info.compiled.js`

## Summary

| Severity | Count |
|---|---|
| 🔴 Critical | 0 |
| 🟡 Warning | 1 |
| 🟢 Passed | 9 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- **Workspace-root `devDependencies` advisory (`npm audit`)**: `npm audit` at the repo root reports **19 moderate** advisories (0 high, 0 critical) from transitive `glob <=14.0.5` inside Jest (`jest` / `ts-jest`). The auto-fix requires a breaking downgrade (`jest@25.0.0`) that is outside this plugin's scope. `npm audit --omit=dev` reports **0 vulnerabilities**, and `anp-18-active-plugin-info` bundles **zero** external runtime npm packages.

### 🟢 Passed
- **Zero `innerHTML`**: The viewer builds its entire DOM via `document.createElement`, `document.createElementNS`, `.textContent`, and `.replaceChildren()`. Confirmed 0 `innerHTML` / `outerHTML` / `insertAdjacentHTML` occurrences across `lib/*.js` and the compiled bundle.
- **Initial-state escaping**: `serializeInitialState()` escapes `<`, `>`, `&`, U+2028, and U+2029 before embedding JSON in the `<script>` block.
- **No code execution of untrusted input**: Third-party plugin notes are parsed by a character-level lexical scanner (`lib/pluginParser.js`) that understands strings, template literals, comments, and regex literals. There is no `eval()`, `new Function()`, or `document.write()` applied to inspected plugin code.
- **Static analysis is token-aware**: The non-standard-wrapper fallback (`detectEntryPointKeysInCode`) ignores identifiers that appear only inside strings, comments, templates, or regexes, so hook names mentioned in prose are not reported as implemented.
- **No hardcoded secrets**: No credentials, API keys, passwords, or long secret literals found. `APL_SETTING_KEY` and `THEME_STORAGE_KEY` are non-secret key names.
- **Text-only dynamic output**: All dynamic UI text (`statusText`, badges, `<option>` labels, card fields, report markdown) uses `.textContent` / `document.createTextNode` or markdown-escaped strings (`escapeLinkLabel`, `escapeInlineMarkdown`).
- **Markdown injection guarded**: Report builders escape link-label delimiters (`[`, `]`, `(`, `)`) and collapse/escape newlines, pipes, and emphasis characters so a plugin name/description cannot corrupt report structure.
- **Input validation**: `navigateToNote` rejects empty/non-string UUIDs before calling `app.navigate()`; `isPluginNote` validates its UUID argument.
- **Bounded side effects**: Report pruning deletes only timestamped `Active_Plugin_Info_*` notes beyond the retention limit, never the list note or the just-created report, and failures are logged, never thrown.

## Verification commands

```bash
node --experimental-vm-modules node_modules/jest/bin/jest.js "anp-18-active-plugin-info/test"   # 7 suites, 71 tests
npx eslint "anp-18-active-plugin-info/**/*.js"                                                   # 0 errors
npx prettier --check "anp-18-active-plugin-info/{lib,test}/*.js" "anp-18-active-plugin-info/*.js" # clean
npm audit --omit=dev                                                                             # 0 vulnerabilities
```
