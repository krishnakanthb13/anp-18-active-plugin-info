# Security Audit — `active-plugin-info` (Re-Audit)
**Date**: 2026-12-05
**Auditor**: Agent

## Summary
| Severity | Count |
|---|---|
| 🔴 Critical | 0 |
| 🟡 Warning | 1 |
| 🟢 Passed | 7 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- **Workspace root `devDependencies` advisory (`npm audit`)**: `npm audit` at the repo root reports **19 moderate** advisories (0 high, 0 critical) from transitive `glob <=14.0.5` inside Jest (`jest` / `ts-jest`), whose auto-fix requires a breaking downgrade (`jest@25.0.0`) outside this plugin's scope. `npm audit --omit=dev` reports **0 vulnerabilities**, and `anp-18-active-plugin-info` bundles zero external runtime npm packages.

### 🟢 Passed
- **Resolved `innerHTML` warning**: Replaced all `innerHTML` assignments in [embedHtml.js](./lib/embedHtml.js) (`themeIcon`, `pluginSelect`, `contentArea`) with pure DOM node construction (`document.createElement`, `document.createElementNS`, `.textContent`, `.replaceChildren()`); confirmed 0 `innerHTML` occurrences on re-scan.
- No hardcoded credentials, API keys, passwords, or long secret literals found across `active-plugin-info.js`, `lib/*.js`, or `build/active-plugin-info.compiled.js`.
- No `eval()`, `new Function()`, `document.write()`, `outerHTML`, or `insertAdjacentHTML` usage anywhere in plugin source files.
- Untrusted third-party plugin notes are parsed statically via a character-level JS scanner in [pluginParser.js](./lib/pluginParser.js) without executing any parsed code.
- All dynamic UI text (`statusText`, `loadingTitle`, `loadingSub`, `pluginCountBadge`, `refreshTimeBadge`, `filteredCountHint`, `<option>`, and all card fields) uses `.textContent` / `document.createTextNode` exclusively.
- `navigateToNote` validates that the target `noteUUID` is a non-empty string before calling `app.navigate()` ([active-plugin-info.js](./active-plugin-info.js#L152-L157), [api.js](./lib/api.js#L223-L234)).
- Zero external runtime npm dependencies; `npm audit --omit=dev` passed with 0 vulnerabilities.

---

# Security Audit — `active-plugin-info` (Re-Audit)
**Date**: 2026-12-05
**Auditor**: Agent

## Summary
| Severity | Count |
|---|---|
| 🔴 Critical | 0 |
| 🟡 Warning | 1 |
| 🟢 Passed | 7 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- **Workspace root `devDependencies` advisory (`npm audit`)**: `npm audit` at the repo root reports **19 moderate** advisories (0 high, 0 critical) from transitive `glob <=14.0.5` inside Jest (`jest` / `ts-jest`), whose auto-fix requires a breaking downgrade (`jest@25.0.0`) outside this plugin's scope. `npm audit --omit=dev` reports **0 vulnerabilities**, and `anp-18-active-plugin-info` bundles zero external runtime npm packages.

### 🟢 Passed
- **Resolved `innerHTML` warning**: Replaced all `innerHTML` assignments in [embedHtml.js](./lib/embedHtml.js) (`themeIcon`, `pluginSelect`, `contentArea`) with pure DOM node construction (`document.createElement`, `document.createElementNS`, `.textContent`, `.replaceChildren()`); confirmed 0 `innerHTML` occurrences on re-scan.
- No hardcoded credentials, API keys, passwords, or long secret literals found across `active-plugin-info.js`, `lib/*.js`, or `build/active-plugin-info.compiled.js`.
- No `eval()`, `new Function()`, `document.write()`, `outerHTML`, or `insertAdjacentHTML` usage anywhere in plugin source files.
- Untrusted third-party plugin notes are parsed statically via a character-level JS scanner in [pluginParser.js](./lib/pluginParser.js) without executing any parsed code.
- All dynamic UI text (`statusText`, `loadingTitle`, `loadingSub`, `pluginCountBadge`, `refreshTimeBadge`, `filteredCountHint`, `<option>`, and all card fields) uses `.textContent` / `document.createTextNode` exclusively.
- `navigateToNote` validates that the target `noteUUID` is a non-empty string before calling `app.navigate()` ([active-plugin-info.js](./active-plugin-info.js#L152-L157), [api.js](./lib/api.js#L223-L234)).
- Zero external runtime npm dependencies; `npm audit --omit=dev` passed with 0 vulnerabilities.

---

# Security Audit — `active-plugin-info`
**Date**: 2026-12-05
**Auditor**: Agent

## Summary
| Severity | Count |
|---|---|
| 🔴 Critical | 0 |
| 🟡 Warning | 2 |
| 🟢 Passed | 6 |

## Findings

### 🔴 Critical
- None found.

### 🟡 Warning
- **`innerHTML` assignments in embed UI** ([embedHtml.js](./lib/embedHtml.js#L1068), [lines 1255–1362](./lib/embedHtml.js#L1255-L1362)): `themeIcon.innerHTML` assigns static SVG literals (`moonSvg`/`sunSvg`), `pluginSelect.innerHTML = ""` clears options, and `contentArea.innerHTML` constructs HTML cards from plugin note metadata/code strings that are sanitized via `escapeHtml()` (and `serializeInitialState()` escapes `<`, `>`, `&`, `\u2028`, `\u2029`). Flagged for review; consider DOM node construction if stricter CSP or zero-`innerHTML` policy is desired later.
- **Root dev-dependency advisories (`npm audit`)**: `npm audit` reported **19 moderate** advisories (0 high, 0 critical) in root `devDependencies`; `npm audit --omit=dev` reported **0 vulnerabilities** (`anp-18-active-plugin-info` bundles zero external runtime npm packages).

### 🟢 Passed
- No hardcoded credentials, API keys, passwords, or long secret literals found across `active-plugin-info.js`, `lib/*.js`, or `build/active-plugin-info.compiled.js` (`APL_SETTING_KEY` and `THEME_STORAGE_KEY` are non-secret key names).
- No `eval()`, `new Function()`, `document.write()`, `outerHTML`, or `insertAdjacentHTML` usage anywhere in plugin source files.
- Untrusted third-party plugin notes are parsed statically via a character-level JS scanner in [pluginParser.js](./lib/pluginParser.js) without executing any parsed code.
- `statusText`, `loadingTitle`, `loadingSub`, `pluginCountBadge`, `refreshTimeBadge`, `filteredCountHint`, and `<option>` labels use `.textContent` rather than HTML injection.
- `navigateToNote` validates that the target `noteUUID` is a non-empty string before calling `app.navigate()` ([active-plugin-info.js](./active-plugin-info.js#L152-L157), [api.js](./lib/api.js#L223-L234)).
- Zero external runtime npm dependencies; production `npm audit --omit=dev` passed with 0 vulnerabilities.
