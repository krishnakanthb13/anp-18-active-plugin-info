import {
  ENTRY_POINT_CATALOG,
  ENTRY_POINT_KEY_SET,
  ENTRY_POINT_MAP,
  ENTRY_POINT_ORDER_MAP
} from "./entryPoints.js";

/**
 * Extract all fenced code block contents from markdown.
 * @param {string} markdown
 * @returns {string[]}
 */
export function extractCodeBlocks(markdown) {
  if (typeof markdown !== "string" || !markdown) return [];
  const lineAnchoredRegex = /^[ \t]*```[^\n]*\r?\n([\s\S]*?)^[ \t]*```[ \t]*$/gm;
  const blocks = [];
  let match;
  while ((match = lineAnchoredRegex.exec(markdown)) !== null) {
    blocks.push(match[1]);
  }
  if (blocks.length > 0) return blocks;

  const inlineRegex = /```[^\n]*\n?([\s\S]*?)```/g;
  while ((match = inlineRegex.exec(markdown)) !== null) {
    blocks.push(match[1]);
  }
  return blocks;
}

/**
 * Split a Markdown table row into trimmed cells. Handles escaped pipes (`\|`),
 * a missing leading/trailing pipe, and preserves literal pipes inside a cell.
 * @param {string} line
 * @returns {string[]}
 */
function splitTableRow(line) {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);

  const cells = [];
  let current = "";
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\" && s[i + 1] === "|") {
      current += "|";
      i++;
      continue;
    }
    if (s[i] === "|") {
      cells.push(current);
      current = "";
      continue;
    }
    current += s[i];
  }
  cells.push(current);
  return cells;
}

/**
 * Parse the Amplenote plugin metadata table (name, icon, description, instructions, settings).
 * @param {string} markdown
 * @returns {{ name: string, icon: string, description: string, instructions: string, settings: string[] }}
 */
export function parsePluginMetadata(markdown) {
  const metadata = {
    name: "",
    icon: "",
    description: "",
    instructions: "",
    settings: []
  };
  if (typeof markdown !== "string" || !markdown) return metadata;

  const unescapeCell = (val) => val.replace(/\\([[\]|])/g, "$1");

  const lines = markdown.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    const cells = splitTableRow(trimmed);
    if (cells.length < 2) continue;

    const key = cells[0].toLowerCase().replace(/[`*_]/g, "").trim();
    // Metadata tables are strictly key/value; join any extra pipes back into the value.
    const value = unescapeCell(cells.slice(1).join("|").trim());
    if (!key || !value || /^[-:]+$/.test(key) || /^[-:]+$/.test(value)) continue;

    if (key === "name" && !metadata.name) metadata.name = value;
    else if (key === "icon" && !metadata.icon) metadata.icon = value;
    else if (key === "description" && !metadata.description) metadata.description = value;
    else if (key === "instructions" && !metadata.instructions) metadata.instructions = value;
    else if (key === "setting") metadata.settings.push(value);
  }
  return metadata;
}

function isIdentStart(ch) {
  return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_" || ch === "$";
}

function isIdentChar(ch) {
  return isIdentStart(ch) || (ch >= "0" && ch <= "9");
}

function isWhitespace(ch) {
  return ch === " " || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f" || ch === "\v";
}

function skipString(src, pos) {
  const quote = src[pos];
  let i = pos + 1;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src[i] === quote) {
      return i + 1;
    }
    i++;
  }
  return src.length;
}

function unquoteString(raw) {
  if (!raw || raw.length < 2) return raw;
  const inner = raw.slice(1, -1);
  return inner.replace(/\\(['"\\nrt])/g, (_, esc) => {
    if (esc === "n") return "\n";
    if (esc === "r") return "\r";
    if (esc === "t") return "\t";
    return esc;
  });
}

function skipTemplate(src, pos) {
  let i = pos + 1;
  while (i < src.length) {
    if (src[i] === "\\") {
      i += 2;
      continue;
    }
    if (src[i] === "`") {
      return i + 1;
    }
    if (src[i] === "$" && src[i + 1] === "{") {
      i = skipBalanced(src, i + 1, "{", "}");
      continue;
    }
    i++;
  }
  return src.length;
}

function skipRegex(src, pos) {
  let i = pos + 1;
  let inClass = false;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === "[") inClass = true;
    else if (ch === "]" && inClass) inClass = false;
    else if (ch === "/" && !inClass) {
      i++;
      while (i < src.length && isIdentStart(src[i])) i++;
      return i;
    } else if (ch === "\n" || ch === "\r") {
      return pos + 1;
    }
    i++;
  }
  return src.length;
}

function isRegexStart(src, slashPos) {
  let i = slashPos - 1;
  while (i >= 0 && isWhitespace(src[i])) i--;
  if (i < 0) return true;
  const prev = src[i];
  if ("=({[,:;!&|?~^+-*%<>".includes(prev)) return true;
  if (isIdentChar(prev)) {
    let start = i;
    while (start > 0 && isIdentChar(src[start - 1])) start--;
    const word = src.slice(start, i + 1);
    return word === "return" || word === "case" || word === "throw" || word === "typeof" || word === "in" || word === "of";
  }
  return false;
}

function skipWsAndComments(src, pos) {
  let i = pos;
  while (i < src.length) {
    if (isWhitespace(src[i])) {
      i++;
      continue;
    }
    if (src[i] === "/" && src[i + 1] === "/") {
      i += 2;
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (src[i] === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? src.length : end + 2;
      continue;
    }
    break;
  }
  return i;
}

function skipToken(src, pos) {
  const ch = src[pos];
  if (ch === "'" || ch === '"') return skipString(src, pos);
  if (ch === "`") return skipTemplate(src, pos);
  if (ch === "/" && src[pos + 1] === "/") {
    let i = pos + 2;
    while (i < src.length && src[i] !== "\n") i++;
    return i;
  }
  if (ch === "/" && src[pos + 1] === "*") {
    const end = src.indexOf("*/", pos + 2);
    return end === -1 ? src.length : end + 2;
  }
  if (ch === "/" && isRegexStart(src, pos)) return skipRegex(src, pos);
  return pos + 1;
}

function skipBalanced(src, openPos, openCh, closeCh) {
  let depth = 1;
  let i = openPos + 1;
  while (i < src.length && depth > 0) {
    const ch = src[i];
    if (ch === openCh) {
      depth++;
      i++;
    } else if (ch === closeCh) {
      depth--;
      i++;
    } else {
      i = skipToken(src, i);
    }
  }
  return i;
}

function skipPropertyValue(src, startPos) {
  let i = startPos;
  while (i < src.length) {
    i = skipWsAndComments(src, i);
    if (i >= src.length) break;
    const ch = src[i];
    if (ch === "," || ch === "}") return i;
    if (ch === "{") i = skipBalanced(src, i, "{", "}");
    else if (ch === "(") i = skipBalanced(src, i, "(", ")");
    else if (ch === "[") i = skipBalanced(src, i, "[", "]");
    else i = skipToken(src, i);
  }
  return i;
}

const STATEMENT_KEYWORDS = new Set([
  "var", "let", "const", "if", "for", "while", "do", "switch", "try", "return", "throw", "function", "class"
]);

/**
 * Read a single JS object literal property key (identifier, string, or computed bracket key).
 * Returns `{ key, isIdentifier, nextPos }` or `null` if invalid.
 */
function readPropertyKey(src, startPos) {
  let i = startPos;

  // Optional async/get/set modifier before method or property name
  if (isIdentStart(src[i])) {
    let end = i + 1;
    while (end < src.length && isIdentChar(src[end])) end++;
    const word = src.slice(i, end);
    const afterWord = skipWsAndComments(src, end);
    const isModifier = word === "async" || word === "get" || word === "set";
    if (isModifier && !":(,}".includes(src[afterWord])) {
      i = afterWord;
    }
  }

  if (src[i] === "*") {
    i = skipWsAndComments(src, i + 1);
  }

  if (src[i] === "'" || src[i] === '"') {
    const end = skipString(src, i);
    return { key: unquoteString(src.slice(i, end)), isIdentifier: false, nextPos: end };
  }

  if (src[i] === "[") {
    const end = skipBalanced(src, i, "[", "]");
    return { key: src.slice(i, end), isIdentifier: false, nextPos: end };
  }

  if (isIdentStart(src[i])) {
    let end = i + 1;
    while (end < src.length && isIdentChar(src[end])) end++;
    return { key: src.slice(i, end), isIdentifier: true, nextPos: end };
  }

  return null;
}

/**
 * Parse direct properties of an object literal starting at `openBracePos`.
 * Returns `{ props, endPos }` or null if the block looks like a statement block.
 */
function parseObjectLiteralProperties(src, openBracePos) {
  const props = [];
  let i = openBracePos + 1;

  while (i < src.length) {
    i = skipWsAndComments(src, i);
    if (i >= src.length) break;
    if (src[i] === "}") {
      i++;
      break;
    }
    if (src[i] === ",") {
      i++;
      continue;
    }
    if (src[i] === ";") return null;

    if (src.slice(i, i + 3) === "...") {
      i = skipPropertyValue(src, i + 3);
      continue;
    }

    const keyInfo = readPropertyKey(src, i);
    if (!keyInfo) return null;

    const { key, isIdentifier } = keyInfo;
    i = skipWsAndComments(src, keyInfo.nextPos);
    if (i >= src.length) break;

    if (isIdentifier && STATEMENT_KEYWORDS.has(key) && !":(,}".includes(src[i])) {
      return null;
    }

    if (src[i] === "(") {
      const afterParams = skipBalanced(src, i, "(", ")");
      const bodyStart = skipWsAndComments(src, afterParams);
      if (src[bodyStart] !== "{") return null;
      const bodyEnd = skipBalanced(src, bodyStart, "{", "}");
      props.push({
        key,
        valueKind: "function",
        valueText: src.slice(bodyStart, bodyEnd),
        objectOpenPos: -1
      });
      i = bodyEnd;
      continue;
    }

    if (src[i] === ":") {
      const valStart = skipWsAndComments(src, i + 1);
      if (src[valStart] === "{") {
        const valEnd = skipBalanced(src, valStart, "{", "}");
        props.push({
          key,
          valueKind: "object",
          valueText: src.slice(valStart, valEnd),
          objectOpenPos: valStart
        });
        i = valEnd;
      } else {
        const valEnd = skipPropertyValue(src, valStart);
        props.push({
          key,
          valueKind: "other",
          valueText: src.slice(valStart, valEnd),
          objectOpenPos: -1
        });
        i = valEnd;
      }
      continue;
    }

    if (src[i] === "," || src[i] === "}") {
      props.push({
        key,
        valueKind: "shorthand",
        valueText: key,
        objectOpenPos: -1
      });
      if (src[i] === "}") {
        i++;
        break;
      }
      continue;
    }

    return null;
  }

  return { props, endPos: i };
}

function isObjectLiteralPosition(src, bracePos) {
  let i = bracePos - 1;
  while (i >= 0 && isWhitespace(src[i])) i--;
  if (i < 0) return true;
  if (src[i] === ">" && i > 0 && src[i - 1] === "=") return false; // arrow body => {
  const prev = src[i];
  if ("=([,:?".includes(prev)) return true;
  if (isIdentChar(prev)) {
    let start = i;
    while (start > 0 && isIdentChar(src[start - 1])) start--;
    const word = src.slice(start, i + 1);
    return word === "return" || word === "default";
  }
  return false;
}

/**
 * True when a raw property value looks like a function/arrow expression rather
 * than a primitive literal or member access. Used to keep string-keyed arrow
 * sub-commands while ignoring helper state such as `_counter: 0`.
 * @param {string} valueText
 * @returns {boolean}
 */
function looksLikeFunctionValue(valueText) {
  if (!valueText) return false;
  const t = valueText.trim();
  if (t.includes("=>")) return true;
  return /^(async\s*)?function\b/.test(t);
}

/**
 * Collect named sub-commands from an action object. Supports arbitrarily nested
 * groups: each non-`check`/`run` key that resolves to a function, arrow, or object
 * is a sub-command; helper props (names starting with `_`, or primitives that are
 * not callable) are ignored so plugin internals don't leak as fake commands.
 * @param {string} src
 * @param {object[]} innerProps
 * @param {string} [prefix] - dotted prefix for nested labels
 * @param {object[]} [out]
 * @returns {Array<{ label: string, hasCheck: boolean, customLabel: string }>}
 */
function collectSubOptions(src, innerProps, prefix = "", out = []) {
  for (const child of innerProps) {
    if (child.key === "check" || child.key === "run") continue;
    // Skip private/helper props and non-callable literals (numbers, strings, …).
    if (child.key.startsWith("_")) continue;

    const label = prefix ? `${prefix}.${child.key}` : child.key;
    const isObject = child.valueKind === "object" && child.objectOpenPos >= 0;
    const isCallable =
      child.valueKind === "function" ||
      child.valueKind === "shorthand" ||
      (child.valueKind === "other" && looksLikeFunctionValue(child.valueText));

    if (isObject) {
      const info = analyzeCheckableObject(src, child.objectOpenPos);
      const nested = (info.innerProps || []).filter(
        (p) => p.key !== "check" && p.key !== "run"
      );
      if (nested.length > 0) {
        collectSubOptions(src, info.innerProps, label, out);
      } else {
        out.push({ label, hasCheck: info.hasCheck, customLabel: info.customLabel });
      }
      continue;
    }

    if (isCallable) {
      out.push({ label, hasCheck: false, customLabel: "" });
    }
    // `other` non-callable values (numbers, strings, members) are helper state.
  }
  return out;
}
function extractSimpleReturnString(fnText) {
  if (!fnText) return "";
  const match = fnText.match(/\breturn\s+(['"])((?:\\.|(?!\1).)*)\1\s*;?/);
  return match ? match[2] : "";
}

function analyzeCheckableObject(src, openBracePos) {
  const parsed = parseObjectLiteralProperties(src, openBracePos);
  if (!parsed) return { hasCheck: false, customLabel: "", innerProps: null };
  const innerProps = parsed.props;
  const checkProp = innerProps.find((p) => p.key === "check");
  const hasCheck = Boolean(checkProp);
  const customLabel = checkProp ? extractSimpleReturnString(checkProp.valueText) : "";
  return { hasCheck, customLabel, innerProps };
}

function buildDetectedEntryPoint(meta, { hasCheck = false, customLabel = "", subOptions = [] } = {}) {
  return {
    key: meta.key,
    label: meta.label,
    category: meta.category,
    signature: meta.signature,
    where: meta.where,
    walkthrough: meta.walkthrough,
    checkNote: meta.checkNote,
    hasCheck,
    customLabel,
    subOptions
  };
}

function extractEntryPointDetails(src, pluginProps) {
  const detected = [];
  const seenKeys = new Set();

  for (const prop of pluginProps) {
    if (!ENTRY_POINT_KEY_SET.has(prop.key) || seenKeys.has(prop.key)) continue;
    seenKeys.add(prop.key);

    let hasCheck = false;
    let customLabel = "";
    const subOptions = [];

    if (prop.valueKind === "object" && prop.objectOpenPos >= 0) {
      const { hasCheck: objHasCheck, customLabel: objLabel, innerProps } = analyzeCheckableObject(
        src,
        prop.objectOpenPos
      );

      if (innerProps && innerProps.length > 0) {
        const onlyCheckOrRun = innerProps.every((p) => p.key === "check" || p.key === "run");
        if (onlyCheckOrRun) {
          hasCheck = objHasCheck;
          customLabel = objLabel;
        } else {
          const collected = collectSubOptions(src, innerProps);
          subOptions.push(...collected);
        }
      }
    }

    detected.push(buildDetectedEntryPoint(ENTRY_POINT_MAP[prop.key], { hasCheck, customLabel, subOptions }));
  }

  // Order by official catalog order so UI/reports stay consistent
  detected.sort((a, b) => (ENTRY_POINT_ORDER_MAP.get(a.key) ?? 999) - (ENTRY_POINT_ORDER_MAP.get(b.key) ?? 999));
  return detected;
}

/**
 * Detect entry-point keys that appear in real code position (not inside strings,
 * comments, template literals, or regexes). An identifier counts only when it is
 * followed by `:`, `(`, or `=` and preceded by `.` — i.e. it is a property key,
 * method definition/call, or assignment, not a passing mention.
 * @param {string} code
 * @returns {string[]} detected keys in catalog order
 */
function detectEntryPointKeysInCode(code) {
  const found = new Set();
  let i = 0;
  while (i < code.length) {
    const ch = code[i];

    if (ch === "'" || ch === '"' || ch === "`") {
      i = skipToken(code, i);
      continue;
    }
    if (ch === "/" && (code[i + 1] === "/" || code[i + 1] === "*")) {
      i = skipToken(code, i);
      continue;
    }
    if (ch === "/" && isRegexStart(code, i)) {
      i = skipToken(code, i);
      continue;
    }

    if (isIdentStart(ch)) {
      let end = i + 1;
      while (end < code.length && isIdentChar(code[end])) end++;
      const word = code.slice(i, end);

      if (ENTRY_POINT_KEY_SET.has(word)) {
        const before = i > 0 ? code[i - 1] : "";
        const after = skipWsAndComments(code, end);
        const nextCh = code[after] || "";
        const isMemberOrAccess = before === ".";
        const isDefinition = nextCh === ":" || nextCh === "(" || nextCh === "=";
        if (isDefinition || isMemberOrAccess) found.add(word);
      }
      i = end;
      continue;
    }

    i = skipToken(code, i);
  }

  return ENTRY_POINT_CATALOG
    .filter((entry) => found.has(entry.key))
    .map((entry) => entry.key);
}

function findPluginObjectInCode(code) {
  if (!code || typeof code !== "string") return [];
  let bestMatch = null;
  let bestCount = 0;

  let i = 0;
  while (i < code.length) {
    i = skipWsAndComments(code, i);
    if (i >= code.length) break;

    if (code[i] === "{" && isObjectLiteralPosition(code, i)) {
      const parsed = parseObjectLiteralProperties(code, i);
      if (parsed) {
        const matchCount = parsed.props.filter((p) => ENTRY_POINT_KEY_SET.has(p.key)).length;
        if (matchCount > bestCount) {
          bestCount = matchCount;
          bestMatch = parsed.props;
        }
        // Jump past parsed object literal so scanning remains strictly O(N)
        i = Math.max(i + 1, parsed.endPos);
        continue;
      }
      i++;
      continue;
    }

    i = skipToken(code, i);
  }

  if (bestMatch && bestCount > 0) {
    return extractEntryPointDetails(code, bestMatch);
  }

  // Fallback for non-standard wrappers: token-aware detection that ignores keys
  // appearing only inside strings/comments/templates/regexes.
  return detectEntryPointKeysInCode(code).map((key) => buildDetectedEntryPoint(ENTRY_POINT_MAP[key]));
}

/**
 * Parse a plugin note's markdown into metadata and detected entry points.
 * @param {string} markdown
 * @returns {{ metadata: object, entryPoints: Array<object> }}
 */
export function parsePluginNote(markdown) {
  const metadata = parsePluginMetadata(markdown);
  const codeBlocks = extractCodeBlocks(markdown);

  let entryPoints = [];
  for (const block of codeBlocks) {
    const parsed = findPluginObjectInCode(block);
    if (parsed.length > 0) {
      entryPoints = parsed;
      break;
    }
  }

  return { metadata, entryPoints };
}
