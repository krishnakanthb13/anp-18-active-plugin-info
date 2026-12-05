(() => {
// anp-18-active-plugin-info/lib/constants.js
var PLUGIN_GROUP = "plugin";
var REPORT_HEADER = "## Active Plugins and Their Entry Points";
var REPORT_FOOTER = "---";
var REPORT_FILENAME_PREFIX = "Active_Plugin_Info";
var APL_NOTE_NAME = "Active_Plugin_Info";
var APL_TAGS = ["-reports/-active-plugin-info"];
var APL_SETTING_KEY = "Active Plugins List Note UUID [Do not Edit!]";
var AMPLENOTE_NOTES_URL = "https://www.amplenote.com/notes/";
var ENTRY_POINT_CATEGORIES = {
  USER_INVOKED_MENU: "User-Invoked Menu",
  TEXT_INSERTION: "Text Insertion & Editing",
  EMBEDS: "Embeds & Interactive UI",
  TASKS: "Tasks & Scheduling",
  BACKGROUND: "Automatic / Background Hooks",
  PLUGIN_COMMUNICATION: "Plugin Communication",
  SETTINGS: "Settings"
};
var REPORT_RETENTION_LIMIT = 10;
var EMBED_CONFIG = {
  id: "active-plugin-info",
  aspectRatio: 1,
  pluginUrlPrefix: "https://www.amplenote.com/notes/plugins/"
};

// anp-18-active-plugin-info/lib/entryPoints.js
var ENTRY_POINT_CATALOG = [
  {
    key: "appOption",
    label: "App Option (Global Command)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "appOption(app)",
    where: "Quick Open / Jump to Note (Cmd+O / Ctrl+O on desktop/web, Quick Search on mobile)",
    walkthrough: "Press Cmd+O (Mac) or Ctrl+O (Windows/Linux) from anywhere in Amplenote, type the plugin name or command label, and select it to run globally without needing a specific note open.",
    checkNote: "Supports check() to hide the command or return a custom display label."
  },
  {
    key: "noteOption",
    label: "Note Option (Note Actions Menu)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "noteOption(app, noteUUID)",
    where: "Three-dot Note Actions menu (\u22EF) at the top-right of an open note",
    walkthrough: "Open any note, click the three-dot (\u22EF) menu in the top-right corner of the note editor, and choose this plugin's option to run it on the currently open note.",
    checkNote: "Supports check(app, noteUUID) to only appear on matching notes."
  },
  {
    key: "dailyJotOption",
    label: "Daily Jot Option (Jots Suggestion)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "dailyJotOption(app, noteHandle)",
    where: "Suggestion bar below today's Daily Jot in Jots mode",
    walkthrough: "Switch to Jots mode (Cmd/Ctrl+J) and scroll to the bottom of today's Daily Jot. Click the plugin's Run button (or custom label) shown below the note.",
    checkNote: "Supports check(app, noteHandle) to customize the button text or hide it."
  },
  {
    key: "taskOption",
    label: "Task Option (Task Command '!')",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "taskOption(app, task)",
    where: "Task commands menu inside any task (type '!')",
    walkthrough: "Click inside any task's text in a note and type '!' to open the Task Commands menu, then select the plugin command to act on that specific task.",
    checkNote: "Supports check(app, task) to hide the option for certain tasks."
  },
  {
    key: "eventOption",
    label: "Event Option (Calendar Popup)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "eventOption(app, taskUUID)",
    where: "Calendar event popup menu in Calendar mode",
    walkthrough: "Open Calendar mode, click on a scheduled task or scheduled bullet event to open its popup card, and click the plugin option inside that popup.",
    checkNote: "Supports check(app, taskUUID) to show only for eligible events."
  },
  {
    key: "imageOption",
    label: "Image Option (Image Dropdown)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "imageOption(app, image)",
    where: "Drop-down menu on an image inside a note",
    walkthrough: "Hover over or click an image embedded in a note, open the image's drop-down menu, and select the plugin action to inspect or update that image.",
    checkNote: "Supports check(app, image) to filter which images show the option."
  },
  {
    key: "linkOption",
    label: "Link Option (Rich Footnote Popup)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "linkOption(app, link)",
    where: "Rich Footnote / link popup when the cursor is inside a link",
    walkthrough: "Click or place your text cursor inside a hyperlink in a note to reveal its Rich Footnote popup, then click the plugin's button inside that popup.",
    checkNote: "Supports check(app, link) to show only for matching links."
  },
  {
    key: "linkTarget",
    label: "Link Target (plugin:// Link)",
    category: ENTRY_POINT_CATEGORIES.USER_INVOKED_MENU,
    signature: "linkTarget(app, ...args)",
    where: "Clickable plugin://<plugin-UUID> links inside notes",
    walkthrough: "Click or tap a plugin://<UUID> link embedded inside a note. Amplenote routes the click (along with any ?query parameters) directly to this handler.",
    checkNote: "Supports check(app, ...args) to disable invalid plugin links."
  },
  {
    key: "insertText",
    label: "Insert Text ({Expression})",
    category: ENTRY_POINT_CATEGORIES.TEXT_INSERTION,
    signature: "insertText(app)",
    where: "Inside a note body or note title when typing '{'",
    walkthrough: "While editing a note body or title, type '{' followed by the plugin name or custom keyword, then pick it from the auto-complete popup to insert text at your cursor.",
    checkNote: "check(app) can return a custom {keyword} string instead of the plugin name."
  },
  {
    key: "replaceText",
    label: "Replace Text (Selection Toolbar)",
    category: ENTRY_POINT_CATEGORIES.TEXT_INSERTION,
    signature: "replaceText(app, text)",
    where: "Text selection toolbar after highlighting text in a note",
    walkthrough: "Highlight a span of text inside a note to open the floating selection menu, then click the plugin's option to transform or replace the selected text.",
    checkNote: "check(app, text) can return a custom menu label or hide when selection doesn't match."
  },
  {
    key: "renderEmbed",
    label: "Render Embed (Interactive HTML UI)",
    category: ENTRY_POINT_CATEGORIES.EMBEDS,
    signature: "renderEmbed(app, ...args)",
    where: "Peek Viewer sidebar, Full-Screen plugin view, or embedded note block",
    walkthrough: "Renders custom interactive HTML/UI inside an isolated frame\u2014typically launched by another action (via app.openSidebarEmbed or app.openEmbed) or embedded inside a note.",
    checkNote: "Supports check(app, ...args) to hide or block rendering."
  },
  {
    key: "onEmbedCall",
    label: "Embed Callback (UI Bridge)",
    category: ENTRY_POINT_CATEGORIES.EMBEDS,
    signature: "onEmbedCall(app, ...args)",
    where: "Internal bridge from buttons/controls inside renderEmbed UI",
    walkthrough: "Not triggered directly from an Amplenote menu; runs behind the scenes whenever buttons or scripts inside this plugin's HTML embed call window.callAmplenotePlugin(...).",
    checkNote: "Does not use check()."
  },
  {
    key: "suggestScheduledTasks",
    label: "Suggest Scheduled Tasks (Calendar Suggest)",
    category: ENTRY_POINT_CATEGORIES.TASKS,
    signature: "suggestScheduledTasks(app, { startAt, endAt, schedulableTasks, scheduledTasks, previousSuggestions, taskDomain })",
    where: "Suggest scheduling button/panel in Calendar mode",
    walkthrough: "Open Calendar mode and trigger task scheduling suggestions. Only the first installed plugin implementing this hook supplies suggested time slots for unscheduled tasks.",
    checkNote: "check(app, { previousSuggestions }) controls whether the Suggest button stays enabled."
  },
  {
    key: "suggestTaskTargetNotes",
    label: "Suggest Task Target Notes (Task Routing)",
    category: ENTRY_POINT_CATEGORIES.TASKS,
    signature: "suggestTaskTargetNotes(app, task, suggestedNoteHandles)",
    where: "Target note picker when adding or routing a task",
    walkthrough: "Runs automatically when choosing a destination note for a task (such as Quick To-Do capture), reordering or prioritizing suggested target notes.",
    checkNote: "Supports check(app, task, suggestedNoteHandles) to skip suggesting."
  },
  {
    key: "onNavigate",
    label: "On Navigate (Location Listener)",
    category: ENTRY_POINT_CATEGORIES.BACKGROUND,
    signature: "onNavigate(app, url)",
    where: "Runs automatically in the background on navigation",
    walkthrough: "Has no manual menu button. Fires automatically whenever you switch notes or views (Notes, Jots, Tasks, Calendar) so the plugin can react to the new URL.",
    checkNote: "Does not use check()."
  },
  {
    key: "onNoteCreated",
    label: "On Note Created (Creation Listener)",
    category: ENTRY_POINT_CATEGORIES.BACKGROUND,
    signature: "onNoteCreated(app, noteHandle)",
    where: "Runs automatically in the background when a note is created",
    walkthrough: "Has no manual menu button. Fires automatically whenever you create a new note on the current client (e.g., to auto-tag or initialize new notes).",
    checkNote: "Supports check(app, noteHandle) to filter which created notes trigger it."
  },
  {
    key: "onPluginCall",
    label: "On Plugin Call (Inter-Plugin API)",
    category: ENTRY_POINT_CATEGORIES.PLUGIN_COMMUNICATION,
    signature: "onPluginCall(app, sourcePlugin, ...args)",
    where: "Invoked programmatically by another plugin via app.callPlugin()",
    walkthrough: "Has no direct UI menu button. Another installed plugin calls this plugin in the background via app.callPlugin() to request data or run a shared service.",
    checkNote: "Supports check(app, sourcePlugin) to authorize which calling plugins are allowed."
  },
  {
    key: "validateSettings",
    label: "Validate Settings (Settings Guard)",
    category: ENTRY_POINT_CATEGORIES.SETTINGS,
    signature: "validateSettings(app, settings)",
    where: "Account Settings \u2192 Plugins \u2192 this plugin's settings form",
    walkthrough: "Open Settings \u2192 Plugins, edit this plugin's settings fields, and save. Amplenote automatically runs this hook to check your values and show validation errors if invalid.",
    checkNote: "Does not use check()."
  }
];
var ENTRY_POINT_MAP = Object.fromEntries(
  ENTRY_POINT_CATALOG.map((entry) => [entry.key, entry])
);
var ENTRY_POINT_KEYS = ENTRY_POINT_CATALOG.map((entry) => entry.key);
var ENTRY_POINT_KEY_SET = new Set(ENTRY_POINT_KEYS);
var ENTRY_POINT_ORDER_MAP = new Map(
  ENTRY_POINT_CATALOG.map((entry, idx) => [entry.key, idx])
);

// anp-18-active-plugin-info/lib/pluginParser.js
function extractCodeBlocks(markdown) {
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
function parsePluginMetadata(markdown) {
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
  return ch >= "a" && ch <= "z" || ch >= "A" && ch <= "Z" || ch === "_" || ch === "$";
}
function isIdentChar(ch) {
  return isIdentStart(ch) || ch >= "0" && ch <= "9";
}
function isWhitespace(ch) {
  return ch === " " || ch === "	" || ch === "\n" || ch === "\r" || ch === "\f" || ch === "\v";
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
    if (esc === "t") return "	";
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
var STATEMENT_KEYWORDS = /* @__PURE__ */ new Set([
  "var",
  "let",
  "const",
  "if",
  "for",
  "while",
  "do",
  "switch",
  "try",
  "return",
  "throw",
  "function",
  "class"
]);
function readPropertyKey(src, startPos) {
  let i = startPos;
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
  if (src[i] === ">" && i > 0 && src[i - 1] === "=") return false;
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
function looksLikeFunctionValue(valueText) {
  if (!valueText) return false;
  const t = valueText.trim();
  if (t.includes("=>")) return true;
  return /^(async\s*)?function\b/.test(t);
}
function collectSubOptions(src, innerProps, prefix = "", out = []) {
  for (const child of innerProps) {
    if (child.key === "check" || child.key === "run") continue;
    if (child.key.startsWith("_")) continue;
    const label = prefix ? `${prefix}.${child.key}` : child.key;
    const isObject = child.valueKind === "object" && child.objectOpenPos >= 0;
    const isCallable = child.valueKind === "function" || child.valueKind === "shorthand" || child.valueKind === "other" && looksLikeFunctionValue(child.valueText);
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
  const seenKeys = /* @__PURE__ */ new Set();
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
  detected.sort((a, b) => (ENTRY_POINT_ORDER_MAP.get(a.key) ?? 999) - (ENTRY_POINT_ORDER_MAP.get(b.key) ?? 999));
  return detected;
}
function detectEntryPointKeysInCode(code) {
  const found = /* @__PURE__ */ new Set();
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
  return ENTRY_POINT_CATALOG.filter((entry) => found.has(entry.key)).map((entry) => entry.key);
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
  return detectEntryPointKeysInCode(code).map((key) => buildDetectedEntryPoint(ENTRY_POINT_MAP[key]));
}
function parsePluginNote(markdown) {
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

// anp-18-active-plugin-info/lib/report.js
function escapeLinkLabel(text) {
  return String(text ?? "").replace(/([[\]()])/g, "\\$1");
}
function escapeInlineMarkdown(text) {
  return String(text ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim().replace(/([`*_|])/g, "\\$1");
}
function sortNotesByName(notes) {
  const safeNotes = Array.isArray(notes) ? notes : [];
  return [...safeNotes].sort(
    (a, b) => (a?.name || "Untitled Note").localeCompare(b?.name || "Untitled Note")
  );
}
function formatNoteLink(label, noteUUID) {
  return `[${escapeLinkLabel(label)}](${AMPLENOTE_NOTES_URL}${noteUUID})`;
}
function formatFilenameStamp(now) {
  const iso = now.toISOString();
  const YYMMDD = iso.slice(2, 10).replace(/-/g, "");
  const HHMMSS = iso.slice(11, 19).replace(/:/g, "");
  return `${YYMMDD}_${HHMMSS}`;
}
function buildReportFilename(now = /* @__PURE__ */ new Date()) {
  return `${REPORT_FILENAME_PREFIX}_${formatFilenameStamp(now)}`;
}
function formatReadableTimestamp(now = /* @__PURE__ */ new Date()) {
  return now.toISOString().replace("T", " ").slice(0, 19) + " UTC";
}
function formatEntryPointCommands(entry) {
  if (entry?.subOptions?.length > 0) {
    const items = entry.subOptions.map((sub) => {
      const checkTag = sub.hasCheck ? " _(conditional `check()`)_" : "";
      const labelHint = sub.customLabel ? ` -> label: \`"${sub.customLabel}"\`` : "";
      return `\`"${sub.label}"\`${labelHint}${checkTag}`;
    });
    return items.join(", ");
  }
  const parts = [];
  if (entry?.customLabel) parts.push(`Custom keyword/label: \`"${entry.customLabel}"\``);
  if (entry?.hasCheck) parts.push("Uses `check()` condition");
  return parts.join(" \xB7 ");
}
function buildActivePluginsListNote(plugins, now = /* @__PURE__ */ new Date()) {
  const safePlugins = Array.isArray(plugins) ? plugins : [];
  const lines = [
    "## Active Plugins List",
    "",
    `Total Installed Plugins: **${safePlugins.length}** \xB7 Last Updated: \`${formatReadableTimestamp(now)}\``,
    ""
  ];
  safePlugins.forEach((plugin, index) => {
    const entryPoints = Array.isArray(plugin?.entryPoints) ? plugin.entryPoints : [];
    const link = formatNoteLink(plugin?.name || "Untitled Note", plugin?.uuid || "");
    const count = entryPoints.length;
    const keysSummary = count > 0 ? entryPoints.map((ep) => `\`${ep.key}\``).join(", ") : "_no entry points detected_";
    const plural = count === 1 ? "entry point" : "entry points";
    lines.push(`${index + 1}. ${link} \u2014 **${count}** ${plural} (${keysSummary})`);
  });
  return lines.join("\n");
}
function formatDetailedPluginSection(plugin) {
  const name = plugin?.name || "Untitled Note";
  const entryPoints = Array.isArray(plugin?.entryPoints) ? plugin.entryPoints : [];
  const lines = [`### ${escapeInlineMarkdown(name)}<!-- {"collapsed":true} -->`];
  lines.push(`- **Plugin Note:** ${formatNoteLink("Open Note", plugin?.uuid || "")}`);
  if (plugin?.metadata?.description) {
    lines.push(`- **Description:** ${escapeInlineMarkdown(plugin.metadata.description)}`);
  }
  if (plugin?.metadata?.instructions) {
    lines.push(`- **Instructions:** ${escapeInlineMarkdown(plugin.metadata.instructions)}`);
  }
  if (plugin?.metadata?.icon) {
    lines.push(`- **Icon:** \`${escapeInlineMarkdown(plugin.metadata.icon)}\``);
  }
  if (plugin?.metadata?.settings?.length > 0) {
    lines.push(
      `- **Settings:** ${plugin.metadata.settings.map((s) => `\`${s}\``).join(", ")}`
    );
  }
  if (entryPoints.length === 0) {
    lines.push("- **Entry Points:** _None detected in code block_");
    lines.push("");
    return lines.join("\n");
  }
  lines.push(`- **Entry Points (${entryPoints.length}):**`);
  entryPoints.forEach((entry, idx) => {
    lines.push(`  ${idx + 1}. **\`${entry.key}\`** \u2014 ${escapeInlineMarkdown(entry.label)}`);
    lines.push(`     - **Where:** ${escapeInlineMarkdown(entry.where)}`);
    lines.push(`     - **How to call:** ${escapeInlineMarkdown(entry.walkthrough)}`);
    const commandsSummary = formatEntryPointCommands(entry);
    if (commandsSummary) {
      lines.push(`     - **Commands / Options:** ${commandsSummary}`);
    }
  });
  lines.push("");
  return lines.join("\n");
}
function buildDetailedPluginReport(plugins, now = /* @__PURE__ */ new Date()) {
  const safePlugins = Array.isArray(plugins) ? plugins : [];
  const counts = /* @__PURE__ */ new Map();
  for (const plugin of safePlugins) {
    const entryPoints = Array.isArray(plugin?.entryPoints) ? plugin.entryPoints : [];
    for (const ep of entryPoints) {
      counts.set(ep.key, (counts.get(ep.key) || 0) + 1);
    }
  }
  const lines = [
    REPORT_HEADER,
    "",
    `Total Installed Plugins: **${safePlugins.length}** \xB7 Generated: \`${formatReadableTimestamp(now)}\``,
    ""
  ];
  if (counts.size > 0) {
    lines.push(`### Entry Point Usage Summary<!-- {"collapsed":true} -->`);
    for (const [key, count] of counts.entries()) {
      const plural = count === 1 ? "plugin" : "plugins";
      lines.push(`- \`${key}\`: **${count}** ${plural}`);
    }
    lines.push("", REPORT_FOOTER, "");
  }
  for (const plugin of safePlugins) {
    lines.push(formatDetailedPluginSection(plugin));
  }
  lines.push(REPORT_FOOTER);
  return lines.join("\n");
}

// anp-18-active-plugin-info/lib/api.js
function assertApp(app) {
  if (!app || typeof app !== "object") {
    throw new TypeError("Amplenote app interface is required.");
  }
}
function wrapError(context, err) {
  const wrapped = new Error(`${context}: ${err?.message || String(err)}`);
  wrapped.cause = err;
  return wrapped;
}
function yieldToEventLoop() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
async function fetchPluginNotes(app) {
  assertApp(app);
  try {
    const notes = await app.filterNotes({ group: PLUGIN_GROUP });
    return Array.isArray(notes) ? notes : [];
  } catch (err) {
    throw wrapError("Failed to fetch installed plugin notes", err);
  }
}
async function isPluginNote(app, noteUUID) {
  assertApp(app);
  if (typeof noteUUID !== "string" || !noteUUID) return false;
  const pluginNotes = await fetchPluginNotes(app);
  return pluginNotes.some((note) => note.uuid === noteUUID);
}
async function refreshNotesList(app) {
  assertApp(app);
  if (typeof app.context?.refreshNotesList !== "function") {
    return false;
  }
  try {
    return Boolean(await app.context.refreshNotesList());
  } catch (err) {
    console.warn("[ActivePluginInfo] refreshNotesList failed:", err);
    return false;
  }
}
function setPluginStatus(app, message) {
  if (typeof app?.context?.setStatus !== "function") return;
  try {
    app.context.setStatus(String(message ?? ""));
  } catch (err) {
    console.warn("[ActivePluginInfo] setStatus failed:", err);
  }
}
async function scanSinglePlugin(app, noteHandle) {
  assertApp(app);
  const uuid = typeof noteHandle?.uuid === "string" ? noteHandle.uuid : "";
  if (!uuid) {
    return {
      uuid: "",
      name: noteHandle?.name || "Untitled Note",
      metadata: { name: "", icon: "", description: "", instructions: "", settings: [] },
      entryPoints: [],
      scanned: true
    };
  }
  let markdown = "";
  try {
    markdown = await app.getNoteContent({ uuid }) || "";
  } catch (err) {
    console.warn(`[ActivePluginInfo] Could not read note ${uuid}:`, err);
  }
  const { metadata, entryPoints } = parsePluginNote(markdown);
  const name = noteHandle?.name || metadata.name || "Untitled Note";
  return {
    uuid,
    name,
    metadata,
    entryPoints,
    scanned: true
  };
}
async function scanPluginBatch(app, noteHandles) {
  assertApp(app);
  const safeHandles = Array.isArray(noteHandles) ? noteHandles : [];
  const results = [];
  for (let i = 0; i < safeHandles.length; i++) {
    results.push(await scanSinglePlugin(app, safeHandles[i]));
    if (i + 1 < safeHandles.length) {
      await yieldToEventLoop();
    }
  }
  return results;
}
async function fetchSortedPluginHandles(app, { refresh = false } = {}) {
  assertApp(app);
  if (refresh) {
    await refreshNotesList(app);
  }
  const pluginNotes = await fetchPluginNotes(app);
  return sortNotesByName(pluginNotes).map((noteHandle) => ({
    uuid: noteHandle.uuid,
    name: noteHandle.name || "Untitled Note"
  }));
}
async function scanAllPlugins(app, { refresh = false } = {}) {
  assertApp(app);
  const sortedNotes = await fetchSortedPluginHandles(app, { refresh });
  const scanned = [];
  try {
    for (let i = 0; i < sortedNotes.length; i++) {
      setPluginStatus(app, `Scanning plugins (${i + 1}/${sortedNotes.length})...`);
      scanned.push(await scanSinglePlugin(app, sortedNotes[i]));
      await yieldToEventLoop();
    }
  } finally {
    setPluginStatus(app, "");
  }
  return scanned;
}
async function resolveCanonicalListNoteUuid(app) {
  if (typeof app.findNote !== "function") return "";
  try {
    const handle = await app.findNote({ name: APL_NOTE_NAME, tags: APL_TAGS });
    return handle?.uuid || "";
  } catch (err) {
    console.warn("[ActivePluginInfo] Could not resolve list note by name/tag:", err);
    return "";
  }
}
async function getOrCreateListNoteUuid(app) {
  assertApp(app);
  try {
    const existingUUID = app.settings?.[APL_SETTING_KEY];
    if (existingUUID) {
      if (typeof app.findNote !== "function") {
        return existingUUID;
      }
      const existingHandle = await app.findNote({ uuid: existingUUID });
      if (existingHandle?.uuid) return existingHandle.uuid;
      const recovered = await resolveCanonicalListNoteUuid(app);
      if (recovered) {
        await app.setSetting(APL_SETTING_KEY, recovered);
        return recovered;
      }
    } else {
      const recovered = await resolveCanonicalListNoteUuid(app);
      if (recovered) {
        await app.setSetting(APL_SETTING_KEY, recovered);
        return recovered;
      }
    }
    if (typeof app.createNote !== "function") {
      throw new Error("createNote API is unavailable.");
    }
    const newUUID = await app.createNote(APL_NOTE_NAME, APL_TAGS);
    if (!newUUID) {
      throw new Error("createNote did not return a valid UUID.");
    }
    const resolvedUUID = await resolveCanonicalListNoteUuid(app) || newUUID;
    await app.setSetting(APL_SETTING_KEY, resolvedUUID);
    return resolvedUUID;
  } catch (err) {
    throw wrapError("Failed to get or create Active_Plugin_Info note", err);
  }
}
async function pruneOldReports(app, keepUUID) {
  if (typeof app.filterNotes !== "function" || typeof app.deleteNote !== "function") {
    return;
  }
  try {
    const notes = await app.filterNotes({ tag: APL_TAGS[0] });
    const timestamped = (Array.isArray(notes) ? notes : []).filter(
      (note) => typeof note?.name === "string" && note.name.startsWith(`${REPORT_FILENAME_PREFIX}_`) && note.uuid !== keepUUID
    ).sort((a, b) => b.name.localeCompare(a.name));
    const keep = Math.max(0, REPORT_RETENTION_LIMIT - 1);
    const excess = timestamped.slice(keep);
    for (const note of excess) {
      try {
        await app.deleteNote({ uuid: note.uuid });
      } catch (err) {
        console.warn(`[ActivePluginInfo] Could not prune old report ${note?.name}:`, err);
      }
    }
  } catch (err) {
    console.warn("[ActivePluginInfo] Report pruning skipped:", err);
  }
}
async function createReportNotes(app, plugins) {
  assertApp(app);
  if (!Array.isArray(plugins)) {
    throw new TypeError("Scanned plugins array is required to build report notes.");
  }
  try {
    const now = /* @__PURE__ */ new Date();
    const listContent = buildActivePluginsListNote(plugins, now);
    const reportContent = buildDetailedPluginReport(plugins, now);
    const reportTitle = buildReportFilename(now);
    const listNoteUUID = await getOrCreateListNoteUuid(app);
    await app.replaceNoteContent({ uuid: listNoteUUID }, listContent);
    const reportNoteUUID = await app.createNote(reportTitle, APL_TAGS);
    await app.replaceNoteContent({ uuid: reportNoteUUID }, reportContent);
    await pruneOldReports(app, reportNoteUUID);
    return { listNoteUUID, reportNoteUUID, reportTitle };
  } catch (err) {
    throw wrapError("Failed to create report notes", err);
  }
}
async function navigateToNote(app, noteUUID) {
  assertApp(app);
  if (typeof noteUUID !== "string" || !noteUUID.trim()) {
    throw new TypeError("A valid note UUID is required to navigate.");
  }
  try {
    await app.navigate(`${AMPLENOTE_NOTES_URL}${noteUUID.trim()}`);
  } catch (err) {
    throw wrapError("Failed to navigate to note", err);
  }
}
async function openFullScreenViewer(app, initialArgs = {}) {
  assertApp(app);
  if (typeof app.openEmbed !== "function") {
    throw new Error("Full-screen embed API (app.openEmbed) is unavailable.");
  }
  try {
    await app.openEmbed({ view: "fullscreen", ...initialArgs });
  } catch (err) {
    throw wrapError("Failed to open Full Screen viewer", err);
  }
  if (app.context?.pluginUUID && typeof app.navigate === "function") {
    try {
      await app.navigate(`${EMBED_CONFIG.pluginUrlPrefix}${app.context.pluginUUID}`);
    } catch (err) {
      console.warn("[ActivePluginInfo] Full-screen navigation failed:", err);
    }
  }
}
async function openPeekViewer(app, initialArgs = {}) {
  assertApp(app);
  if (typeof app.openSidebarEmbed === "function") {
    let opened;
    try {
      opened = await app.openSidebarEmbed(
        { id: EMBED_CONFIG.id, aspectRatio: EMBED_CONFIG.aspectRatio },
        { view: "peek", ...initialArgs }
      );
    } catch (err) {
      console.warn("[ActivePluginInfo] Sidebar options signature failed; trying legacy signature:", err);
      opened = await app.openSidebarEmbed(EMBED_CONFIG.aspectRatio, { view: "peek", ...initialArgs });
    }
    if (opened !== false) {
      return true;
    }
  }
  await openFullScreenViewer(app, initialArgs);
  return false;
}
async function showAlert(app, message) {
  if (typeof app?.alert !== "function") return;
  try {
    await app.alert(String(message ?? ""));
  } catch (err) {
    console.warn("[ActivePluginInfo] Alert failed:", err);
  }
}

// anp-18-active-plugin-info/lib/embedHtml.js
function serializeInitialState(payload) {
  return JSON.stringify(payload).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}
function renderViewerHtml({
  defaultMode = "",
  renderTarget = "peekViewer",
  plugins = [],
  selectedUuid = "",
  refreshedAt = "",
  needsInitialScan = false
}) {
  const initialStateJson = serializeInitialState({
    defaultMode,
    renderTarget,
    plugins,
    selectedUuid,
    refreshedAt,
    needsInitialScan
  });
  return `<!DOCTYPE html>
<html lang="en" data-theme="dark-slate">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Active Plugin Info</title>
<style>
  :root {
    --api-bg: #0f172a;
    --api-surface: #1e293b;
    --api-card: #162033;
    --api-card-hover: #233046;
    --api-border: #334155;
    --api-text: #f8fafc;
    --api-muted: #94a3b8;
    --api-accent: #38bdf8;
    --api-accent-contrast: #0f172a;
    --api-accent-soft: rgba(56, 189, 248, 0.14);
    --api-success: #22c55e;
    --api-success-soft: rgba(34, 197, 94, 0.15);
    --api-warn: #f59e0b;
    --api-warn-soft: rgba(245, 158, 11, 0.15);
    --api-purple: #a78bfa;
    --api-purple-soft: rgba(167, 139, 250, 0.15);
    --api-danger: #f87171;
    --api-danger-soft: rgba(248, 113, 113, 0.14);
    --api-code-bg: rgba(148, 163, 184, 0.16);
    --api-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  }

  /* 4 Dark Themes */
  html[data-theme="dark-slate"] {
    color-scheme: dark;
    --api-bg: #0f172a;
    --api-surface: #1e293b;
    --api-card: #172136;
    --api-card-hover: #24324a;
    --api-border: #334155;
    --api-text: #f8fafc;
    --api-muted: #94a3b8;
    --api-accent: #38bdf8;
    --api-accent-contrast: #082f49;
    --api-accent-soft: rgba(56, 189, 248, 0.15);
    --api-success: #22c55e;
    --api-success-soft: rgba(34, 197, 94, 0.16);
    --api-warn: #fbbf24;
    --api-warn-soft: rgba(251, 191, 36, 0.16);
    --api-purple: #a78bfa;
    --api-purple-soft: rgba(167, 139, 250, 0.16);
    --api-code-bg: rgba(148, 163, 184, 0.16);
    --api-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
  }

  html[data-theme="dark-obsidian"] {
    color-scheme: dark;
    --api-bg: #09090b;
    --api-surface: #141419;
    --api-card: #1b1b22;
    --api-card-hover: #24242e;
    --api-border: #2e2e3a;
    --api-text: #fafafa;
    --api-muted: #a1a1aa;
    --api-accent: #a78bfa;
    --api-accent-contrast: #1e1b4b;
    --api-accent-soft: rgba(167, 139, 250, 0.16);
    --api-success: #34d399;
    --api-success-soft: rgba(52, 211, 153, 0.15);
    --api-warn: #fbbf24;
    --api-warn-soft: rgba(251, 191, 36, 0.15);
    --api-purple: #f472b6;
    --api-purple-soft: rgba(244, 114, 182, 0.15);
    --api-code-bg: rgba(255, 255, 255, 0.1);
    --api-shadow: 0 2px 10px rgba(0, 0, 0, 0.38);
  }

  html[data-theme="dark-nord"] {
    color-scheme: dark;
    --api-bg: #1b2028;
    --api-surface: #242a35;
    --api-card: #2a313e;
    --api-card-hover: #323b4a;
    --api-border: #3d4657;
    --api-text: #eceff4;
    --api-muted: #a8b4c7;
    --api-accent: #88c0d0;
    --api-accent-contrast: #1b2028;
    --api-accent-soft: rgba(136, 192, 208, 0.16);
    --api-success: #a3be8c;
    --api-success-soft: rgba(163, 190, 140, 0.16);
    --api-warn: #ebcb8b;
    --api-warn-soft: rgba(235, 203, 139, 0.16);
    --api-purple: #b48ead;
    --api-purple-soft: rgba(180, 142, 173, 0.18);
    --api-code-bg: rgba(216, 222, 233, 0.12);
    --api-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
  }

  html[data-theme="dark-emerald"] {
    color-scheme: dark;
    --api-bg: #071917;
    --api-surface: #0d2521;
    --api-card: #12302b;
    --api-card-hover: #183d37;
    --api-border: #204d45;
    --api-text: #ecfdf5;
    --api-muted: #99d5c5;
    --api-accent: #10b981;
    --api-accent-contrast: #022c22;
    --api-accent-soft: rgba(16, 185, 129, 0.18);
    --api-success: #4ade80;
    --api-success-soft: rgba(74, 222, 128, 0.16);
    --api-warn: #fbbf24;
    --api-warn-soft: rgba(251, 191, 36, 0.16);
    --api-purple: #38bdf8;
    --api-purple-soft: rgba(56, 189, 248, 0.16);
    --api-code-bg: rgba(167, 243, 208, 0.12);
    --api-shadow: 0 2px 10px rgba(0, 0, 0, 0.32);
  }

  /* 4 Light Themes */
  html[data-theme="light-paper"] {
    color-scheme: light;
    --api-bg: #f8fafc;
    --api-surface: #f1f5f9;
    --api-card: #ffffff;
    --api-card-hover: #f8fafc;
    --api-border: #cbd5e1;
    --api-text: #0f172a;
    --api-muted: #475569;
    --api-accent: #2563eb;
    --api-accent-contrast: #ffffff;
    --api-accent-soft: rgba(37, 99, 235, 0.1);
    --api-success: #15803d;
    --api-success-soft: rgba(21, 128, 61, 0.12);
    --api-warn: #b45309;
    --api-warn-soft: rgba(180, 83, 9, 0.12);
    --api-purple: #7c3aed;
    --api-purple-soft: rgba(124, 58, 237, 0.12);
    --api-danger: #dc2626;
    --api-danger-soft: rgba(220, 38, 38, 0.1);
    --api-code-bg: rgba(15, 23, 42, 0.07);
    --api-shadow: 0 1px 4px rgba(15, 23, 42, 0.06);
  }

  html[data-theme="light-solar"] {
    color-scheme: light;
    --api-bg: #fdf6e3;
    --api-surface: #f5ecd5;
    --api-card: #fffdf7;
    --api-card-hover: #faf3df;
    --api-border: #d9ceb2;
    --api-text: #1f2937;
    --api-muted: #5b6470;
    --api-accent: #0284c7;
    --api-accent-contrast: #ffffff;
    --api-accent-soft: rgba(2, 132, 199, 0.12);
    --api-success: #15803d;
    --api-success-soft: rgba(21, 128, 61, 0.12);
    --api-warn: #b45309;
    --api-warn-soft: rgba(180, 83, 9, 0.12);
    --api-purple: #9333ea;
    --api-purple-soft: rgba(147, 51, 234, 0.11);
    --api-danger: #dc2626;
    --api-danger-soft: rgba(220, 38, 38, 0.1);
    --api-code-bg: rgba(31, 41, 55, 0.08);
    --api-shadow: 0 1px 4px rgba(101, 83, 45, 0.08);
  }

  html[data-theme="light-indigo"] {
    color-scheme: light;
    --api-bg: #f5f3ff;
    --api-surface: #ede9fe;
    --api-card: #ffffff;
    --api-card-hover: #faf8ff;
    --api-border: #c4b5fd;
    --api-text: #1e1b4b;
    --api-muted: #4c1d95;
    --api-accent: #6d28d9;
    --api-accent-contrast: #ffffff;
    --api-accent-soft: rgba(109, 40, 217, 0.11);
    --api-success: #047857;
    --api-success-soft: rgba(4, 120, 87, 0.12);
    --api-warn: #b45309;
    --api-warn-soft: rgba(180, 83, 9, 0.12);
    --api-purple: #4338ca;
    --api-purple-soft: rgba(67, 56, 202, 0.12);
    --api-danger: #dc2626;
    --api-danger-soft: rgba(220, 38, 38, 0.1);
    --api-code-bg: rgba(30, 27, 75, 0.08);
    --api-shadow: 0 1px 5px rgba(76, 29, 149, 0.08);
  }

  html[data-theme="light-sage"] {
    color-scheme: light;
    --api-bg: #f2fbf7;
    --api-surface: #e3f5ec;
    --api-card: #ffffff;
    --api-card-hover: #f7fdf9;
    --api-border: #b7e4cc;
    --api-text: #064e3b;
    --api-muted: #276754;
    --api-accent: #0d9488;
    --api-accent-contrast: #ffffff;
    --api-accent-soft: rgba(13, 148, 136, 0.12);
    --api-success: #15803d;
    --api-success-soft: rgba(21, 128, 61, 0.12);
    --api-warn: #b45309;
    --api-warn-soft: rgba(180, 83, 9, 0.12);
    --api-purple: #0284c7;
    --api-purple-soft: rgba(2, 132, 199, 0.12);
    --api-danger: #dc2626;
    --api-danger-soft: rgba(220, 38, 38, 0.1);
    --api-code-bg: rgba(6, 78, 59, 0.08);
    --api-shadow: 0 1px 5px rgba(6, 78, 59, 0.07);
  }

  * {
    box-sizing: border-box;
    scrollbar-width: thin;
    scrollbar-color: var(--api-border) var(--api-bg);
  }

  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  ::-webkit-scrollbar-track {
    background: var(--api-bg);
  }

  ::-webkit-scrollbar-thumb {
    background: var(--api-border);
    border-radius: 999px;
    border: 2px solid var(--api-bg);
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--api-accent);
  }

  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    font-size: 13px;
    line-height: 1.5;
    background: var(--api-bg);
    color: var(--api-text);
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  /* Dedicated mouse-wheel and touch friendly scroll root inside sandboxed iframes */
  .app-scroll-root {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    overflow-anchor: none;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior-y: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--api-border) var(--api-bg);
  }

  .app-scroll-root::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }

  .app-scroll-root::-webkit-scrollbar-track {
    background: var(--api-bg);
  }

  .app-scroll-root::-webkit-scrollbar-thumb {
    background: var(--api-border);
    border-radius: 999px;
    border: 2px solid var(--api-bg);
  }

  .app-scroll-root::-webkit-scrollbar-thumb:hover {
    background: var(--api-accent);
  }

  .app-shell {
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 14px 14px 28px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--api-border);
  }

  .title-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .brand-icon {
    width: 26px;
    height: 26px;
    border-radius: 7px;
    background: var(--api-accent-soft);
    color: var(--api-accent);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .title {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 100%;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
    background: var(--api-accent-soft);
    color: var(--api-accent);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .pill.muted {
    background: var(--api-code-bg);
    color: var(--api-muted);
  }

  .pill.warn {
    background: var(--api-warn-soft);
    color: var(--api-warn);
  }

  .pill.success {
    background: var(--api-success-soft);
    color: var(--api-success);
  }

  .pill.purple {
    background: var(--api-purple-soft);
    color: var(--api-purple);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }

  button {
    appearance: none;
    border: 1px solid var(--api-border);
    background: var(--api-surface);
    color: var(--api-text);
    border-radius: 7px;
    height: 32px;
    padding: 0 10px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
    transition: border-color 0.16s ease, background-color 0.16s ease, transform 0.1s ease, opacity 0.16s ease;
  }

  #themeIcon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  button:hover:not(:disabled) {
    border-color: var(--api-accent);
    background: var(--api-accent-soft);
  }

  button:active:not(:disabled) {
    transform: scale(0.98);
  }

  button:focus-visible,
  select:focus-visible,
  input:focus-visible {
    outline: 2px solid var(--api-accent);
    outline-offset: 2px;
  }

  button.primary {
    background: var(--api-accent);
    border-color: var(--api-accent);
    color: var(--api-accent-contrast);
  }

  button.primary:hover:not(:disabled) {
    opacity: 0.92;
    background: var(--api-accent);
  }

  button.icon-btn {
    padding: 0;
    width: 32px;
    min-width: 32px;
    height: 32px;
    justify-content: center;
    flex-shrink: 0;
  }

  .entry-controls-btns button.icon-btn {
    width: 28px;
    min-width: 28px;
    height: 28px;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .loading-panel {
    display: none;
    padding: 12px;
    border-radius: 9px;
    border: 1px solid var(--api-accent);
    background: var(--api-accent-soft);
    flex-direction: column;
    gap: 8px;
    box-shadow: var(--api-shadow);
  }

  .loading-panel.visible { display: flex; }

  .loading-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .spinner {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 2px solid var(--api-border);
    border-top-color: var(--api-accent);
    flex-shrink: 0;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .loading-title {
    font-weight: 700;
    font-size: 12.5px;
  }

  .loading-sub {
    font-size: 12px;
    color: var(--api-muted);
  }

  .progress-track {
    width: 100%;
    height: 6px;
    border-radius: 999px;
    background: var(--api-code-bg);
    overflow: hidden;
  }

  .progress-fill {
    height: 100%;
    width: 0%;
    background: var(--api-accent);
    transition: width 0.2s ease;
  }

  .selector-panel {
    background: var(--api-surface);
    border: 1px solid var(--api-border);
    border-radius: 10px;
    padding: 11px 12px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-shadow: var(--api-shadow);
  }

  .selector-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--api-muted);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }

  .search-wrap {
    position: relative;
    display: none;
    align-items: center;
  }

  .search-wrap.open {
    display: flex;
  }

  button.filter-active {
    border-color: var(--api-accent);
    background: var(--api-accent-soft);
    color: var(--api-accent);
  }

  .search-icon {
    position: absolute;
    left: 10px;
    color: var(--api-muted);
    pointer-events: none;
    display: inline-flex;
  }

  .clear-filter-btn {
    position: absolute;
    right: 4px;
    width: 24px;
    height: 24px;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--api-muted);
    border-radius: 5px;
    display: none;
  }

  .clear-filter-btn.visible { display: inline-flex; }

  .selector-row {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }

  select, input[type="search"] {
    border: 1px solid var(--api-border);
    background: var(--api-card);
    color: var(--api-text);
    border-radius: 7px;
    font-family: inherit;
    font-size: 13px;
    transition: border-color 0.16s ease, background-color 0.16s ease;
  }

  select:hover:not(:disabled),
  input[type="search"]:hover {
    border-color: var(--api-accent);
  }

  select {
    flex: 1 1 200px;
    min-width: 0;
    max-width: 100%;
    height: 32px;
    padding: 0 10px;
    text-overflow: ellipsis;
    cursor: pointer;
  }

  input[type="search"] {
    width: 100%;
    height: 32px;
    font-size: 12.5px;
    padding: 0 32px 0 32px;
  }

  input[type="search"]::-webkit-search-cancel-button {
    -webkit-appearance: none;
  }

  .status-banner {
    display: none;
    padding: 9px 12px;
    border-radius: 8px;
    font-size: 12px;
    border: 1px solid var(--api-border);
    background: var(--api-surface);
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }

  .status-banner.visible { display: flex; }
  .status-banner.success {
    border-color: var(--api-success);
    background: var(--api-success-soft);
  }
  .status-banner.error {
    border-color: var(--api-danger);
    background: var(--api-danger-soft);
  }

  .summary-card {
    background: var(--api-card);
    border: 1px solid var(--api-border);
    border-radius: 10px;
    padding: 13px 14px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    box-shadow: var(--api-shadow);
  }

  .summary-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 8px;
    flex-wrap: wrap;
  }

  .plugin-name {
    margin: 0;
    font-size: 15.5px;
    font-weight: 700;
    letter-spacing: -0.01em;
    overflow-wrap: anywhere;
  }

  .plugin-desc {
    margin: 0;
    color: var(--api-muted);
    font-size: 12.5px;
    overflow-wrap: anywhere;
  }

  .meta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }

  .entry-controls {
    margin-top: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .entry-controls-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--api-muted);
  }

  .entry-controls-btns {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .entry-list {
    margin-top: 8px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .entry-card {
    background: var(--api-card);
    border: 1px solid var(--api-border);
    border-left: 4px solid var(--api-accent);
    border-radius: 9px;
    overflow: hidden;
    box-shadow: var(--api-shadow);
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }

  .entry-card.category-bg { border-left-color: var(--api-warn); }
  .entry-card.category-embed { border-left-color: var(--api-purple); }
  .entry-card.category-tasks { border-left-color: var(--api-success); }

  .entry-toggle {
    width: 100%;
    height: auto;
    min-height: 40px;
    border: none;
    border-radius: 0;
    background: transparent;
    padding: 10px 12px;
    text-align: left;
    white-space: normal;
    line-height: 1.35;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .entry-toggle:hover:not(:disabled) {
    background: var(--api-card-hover);
  }

  .entry-toggle:active:not(:disabled) {
    transform: none;
  }

  .entry-title-wrap {
    display: flex;
    align-items: center;
    gap: 7px;
    flex: 1 1 auto;
    flex-wrap: wrap;
    min-width: 0;
  }

  .chevron {
    color: var(--api-muted);
    width: 15px;
    height: 15px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: transform 0.18s ease;
  }

  .entry-card:not(.collapsed) .chevron {
    transform: rotate(90deg);
    color: var(--api-accent);
  }

  .entry-title {
    font-weight: 700;
    font-size: 13px;
    overflow-wrap: anywhere;
  }

  .entry-badges {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    max-width: 100%;
  }

  .entry-body {
    padding: 10px 13px 12px;
    border-top: 1px solid var(--api-border);
    display: flex;
    flex-direction: column;
    gap: 9px;
    background: var(--api-surface);
  }

  .entry-card.collapsed .entry-body {
    display: none;
  }

  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 11.5px;
    padding: 1px 6px;
    border-radius: 4px;
    background: var(--api-code-bg);
    overflow-wrap: anywhere;
    word-break: break-word;
  }

  .detail-block {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .detail-label {
    font-size: 10.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--api-muted);
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .detail-text {
    font-size: 12.5px;
    overflow-wrap: anywhere;
  }

  .cmd-list {
    margin: 3px 0 0;
    padding-left: 18px;
    display: flex;
    flex-direction: column;
    gap: 5px;
  }

  .cmd-item {
    font-size: 12.5px;
    overflow-wrap: anywhere;
  }

  .entry-footer {
    padding-top: 7px;
    border-top: 1px dashed var(--api-border);
    font-size: 11px;
    color: var(--api-muted);
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .empty-state {
    padding: 22px 16px;
    text-align: center;
    border: 1px dashed var(--api-border);
    border-radius: 9px;
    color: var(--api-muted);
    background: var(--api-surface);
  }

  @media (max-width: 560px) {
    .entry-toggle {
      flex-direction: column;
      align-items: stretch;
      gap: 6px;
    }
    .entry-title-wrap {
      align-items: flex-start;
    }
    .entry-title-wrap .chevron {
      margin-top: 2px;
    }
    .entry-badges {
      padding-left: 22px;
    }
    .summary-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }
    .summary-header .entry-badges {
      padding-left: 0;
    }
  }

  @media (max-width: 460px) {
    .app-shell { padding: 10px 10px 22px; }
    .theme-label, .open-note-label { display: none; }
    .selector-row { flex-wrap: nowrap; gap: 6px; }
    .selector-row select { flex: 1 1 0; min-width: 0; }
    #themeBtn, #openNoteBtn { width: 32px; min-width: 32px; padding: 0; }
    .toolbar button { padding: 0 8px; }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
</style>
</head>
<body>
  <div class="app-scroll-root" id="appScrollRoot">
  <div class="app-shell">
    <header class="header">
      <div class="title-group">
        <span class="brand-icon" aria-hidden="true">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4"></path><path d="M12 18v4"></path><path d="m4.93 4.93 2.83 2.83"></path><path d="m16.24 16.24 2.83 2.83"></path><path d="M2 12h4"></path><path d="M18 12h4"></path><path d="m4.93 19.07 2.83-2.83"></path><path d="m16.24 7.76 2.83-2.83"></path></svg>
        </span>
        <h1 class="title">Active Plugin Info</h1>
        <span class="pill" id="pluginCountBadge">Loading...</span>
        <span class="pill muted" id="refreshTimeBadge" style="display:none;"></span>
      </div>
      <div class="toolbar">
        <button id="themeBtn" type="button" title="Cycle theme (4 Dark / 4 Light)">
          <span id="themeIcon" aria-hidden="true"></span>
          <span class="theme-label" id="themeLabel">Theme</span>
        </button>
        <button id="refreshBtn" type="button" title="Re-fetch plugin list and scan all plugin code">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path></svg>
          <span id="refreshBtnText">Refresh All</span>
        </button>
        <button id="createReportsBtn" type="button" title="Create/update Active_Plugin_Info list and timestamped report notes">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
          <span id="createReportsText">Create Reports</span>
        </button>
        <button id="fullScreenBtn" type="button" class="primary" title="Expand viewer to Full Screen" style="display:none;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
          <span>Full Screen</span>
        </button>
      </div>
    </header>

    <div id="loadingPanel" class="loading-panel" role="status" aria-live="polite">
      <div class="loading-row">
        <div class="spinner" aria-hidden="true"></div>
        <div>
          <div class="loading-title" id="loadingTitle">Scanning installed plugins in the background...</div>
          <div class="loading-sub" id="loadingSub">This may take a couple of moments. Amplenote remains usable while plugins load.</div>
        </div>
      </div>
      <div class="progress-track">
        <div class="progress-fill" id="progressFill"></div>
      </div>
    </div>

    <div id="statusBanner" class="status-banner" role="status" aria-live="polite">
      <span id="statusText"></span>
      <button id="statusActionBtn" type="button" style="display:none;">Open Note</button>
    </div>

    <section class="selector-panel">
      <div class="selector-label">
        <span>Installed Plugins</span>
        <span id="filteredCountHint"></span>
      </div>
      <div class="selector-row">
        <select id="pluginSelect" aria-label="Select an installed plugin"></select>
        <button id="openNoteBtn" type="button" title="Open the selected plugin note" aria-label="Open selected plugin note">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
          <span class="open-note-label">Open Note</span>
        </button>
        <button id="toggleFilterBtn" type="button" class="icon-btn" title="Search / filter plugins" aria-label="Toggle plugin search" aria-expanded="false" aria-controls="filterBarWrap">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </button>
      </div>
      <div class="search-wrap" id="filterBarWrap">
        <span class="search-icon" aria-hidden="true">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        </span>
        <input type="search" id="pluginFilterInput" autocomplete="off" placeholder="Filter by plugin or hook (e.g. noteOption)..." />
        <button type="button" id="clearFilterBtn" class="clear-filter-btn" title="Clear filter" aria-label="Clear filter">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </section>

    <main id="contentArea"></main>
  </div>
  </div>

<script type="text/javascript">
(function () {
  var state = ${initialStateJson};
  var CATEGORIES = ${serializeInitialState(ENTRY_POINT_CATEGORIES)};
  var currentFilter = "";
  var pendingReportUuid = "";
  var expandedKeys = new Set();
  var scanInProgress = false;
  var scanRunId = 0;

  var THEMES = [
    { id: "dark-slate", name: "Midnight Slate", mode: "dark" },
    { id: "dark-obsidian", name: "Obsidian Carbon", mode: "dark" },
    { id: "dark-nord", name: "Nordic Dusk", mode: "dark" },
    { id: "dark-emerald", name: "Forest Terminal", mode: "dark" },
    { id: "light-paper", name: "Crisp Paper", mode: "light" },
    { id: "light-solar", name: "Warm Solarized", mode: "light" },
    { id: "light-indigo", name: "Soft Indigo", mode: "light" },
    { id: "light-sage", name: "Mint Studio", mode: "light" }
  ];
  var THEME_STORAGE_KEY = "anp18_viewer_theme";

  var SVG_NS = "http://www.w3.org/2000/svg";

  function createSvgIcon(shapes) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("width", "14");
    svg.setAttribute("height", "14");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    shapes.forEach(function (spec) {
      var node = document.createElementNS(SVG_NS, spec.tag);
      Object.keys(spec.attrs).forEach(function (attr) {
        node.setAttribute(attr, spec.attrs[attr]);
      });
      svg.appendChild(node);
    });
    return svg;
  }

  function createMoonIcon() {
    return createSvgIcon([
      { tag: "path", attrs: { d: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" } }
    ]);
  }

  function createSunIcon() {
    return createSvgIcon([
      { tag: "circle", attrs: { cx: "12", cy: "12", r: "5" } },
      { tag: "line", attrs: { x1: "12", y1: "1", x2: "12", y2: "3" } },
      { tag: "line", attrs: { x1: "12", y1: "21", x2: "12", y2: "23" } },
      { tag: "line", attrs: { x1: "4.22", y1: "4.22", x2: "5.64", y2: "5.64" } },
      { tag: "line", attrs: { x1: "18.36", y1: "18.36", x2: "19.78", y2: "19.78" } },
      { tag: "line", attrs: { x1: "1", y1: "12", x2: "3", y2: "12" } },
      { tag: "line", attrs: { x1: "21", y1: "12", x2: "23", y2: "12" } },
      { tag: "line", attrs: { x1: "4.22", y1: "19.78", x2: "5.64", y2: "18.36" } },
      { tag: "line", attrs: { x1: "18.36", y1: "5.64", x2: "19.78", y2: "4.22" } }
    ]);
  }

  function el(tag, opts, children) {
    var node = document.createElement(tag);
    if (opts) {
      if (opts.className) node.className = opts.className;
      if (opts.id) node.id = opts.id;
      if (opts.type) node.type = opts.type;
      if (opts.title) node.title = opts.title;
      if (opts.text != null) node.textContent = String(opts.text);
      if (opts.style) node.setAttribute("style", opts.style);
      if (opts.attrs) {
        Object.keys(opts.attrs).forEach(function (key) {
          node.setAttribute(key, opts.attrs[key]);
        });
      }
    }
    if (Array.isArray(children)) {
      children.forEach(function (child) {
        if (child != null && child !== false) {
          node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
        }
      });
    }
    return node;
  }

  var pluginCountBadge = document.getElementById("pluginCountBadge");
  var refreshTimeBadge = document.getElementById("refreshTimeBadge");
  var themeBtn = document.getElementById("themeBtn");
  var themeIcon = document.getElementById("themeIcon");
  var themeLabel = document.getElementById("themeLabel");
  var refreshBtn = document.getElementById("refreshBtn");
  var refreshBtnText = document.getElementById("refreshBtnText");
  var createReportsBtn = document.getElementById("createReportsBtn");
  var createReportsText = document.getElementById("createReportsText");
  var fullScreenBtn = document.getElementById("fullScreenBtn");
  var loadingPanel = document.getElementById("loadingPanel");
  var loadingTitle = document.getElementById("loadingTitle");
  var loadingSub = document.getElementById("loadingSub");
  var progressFill = document.getElementById("progressFill");
  var statusBanner = document.getElementById("statusBanner");
  var statusText = document.getElementById("statusText");
  var statusActionBtn = document.getElementById("statusActionBtn");
  var pluginFilterInput = document.getElementById("pluginFilterInput");
  var filterBarWrap = document.getElementById("filterBarWrap");
  var toggleFilterBtn = document.getElementById("toggleFilterBtn");
  var clearFilterBtn = document.getElementById("clearFilterBtn");
  var filteredCountHint = document.getElementById("filteredCountHint");
  var pluginSelect = document.getElementById("pluginSelect");
  var openNoteBtn = document.getElementById("openNoteBtn");
  var contentArea = document.getElementById("contentArea");

  if (state.renderTarget === "peekViewer") {
    fullScreenBtn.style.display = "inline-flex";
  }

  function getInitialThemeIndex() {
    try {
      var saved = window.localStorage && window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved) {
        var found = THEMES.findIndex(function (t) { return t.id === saved; });
        if (found >= 0) return found;
      }
    } catch (e) {}
    if (state.defaultMode === "light") return 4;
    if (state.defaultMode === "dark") return 0;
    var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? 0 : 4;
  }

  var currentThemeIdx = getInitialThemeIndex();

  function applyTheme(idx) {
    currentThemeIdx = ((idx % THEMES.length) + THEMES.length) % THEMES.length;
    var theme = THEMES[currentThemeIdx];
    document.documentElement.setAttribute("data-theme", theme.id);
    document.body.setAttribute("data-theme", theme.id);
    themeIcon.replaceChildren(theme.mode === "dark" ? createMoonIcon() : createSunIcon());
    themeLabel.textContent = theme.name;
    themeBtn.title = "Theme (" + (currentThemeIdx + 1) + "/" + THEMES.length + "): " + theme.name + " (" + theme.mode + ") \u2014 click to cycle";
    try {
      if (window.localStorage) window.localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    } catch (e) {}
  }

  applyTheme(currentThemeIdx);

  themeBtn.addEventListener("click", function () {
    applyTheme(currentThemeIdx + 1);
  });

  function formatTimeLabel(isoStr) {
    if (!isoStr) return "";
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return "";
    return "Updated " + d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  }

  function showStatus(kind, message, actionUuid) {
    statusBanner.className = "status-banner visible " + (kind || "");
    statusText.textContent = message;
    pendingReportUuid = actionUuid || "";
    statusActionBtn.style.display = pendingReportUuid ? "inline-flex" : "none";
  }

  function clearStatus() {
    statusBanner.className = "status-banner";
    pendingReportUuid = "";
  }

  function setLoadingUi(active, scannedCount, totalCount, currentName) {
    scanInProgress = active;
    refreshBtn.disabled = active;
    refreshBtnText.textContent = active ? "Scanning..." : "Refresh All";

    if (!active) {
      loadingPanel.className = "loading-panel";
      progressFill.style.width = "0%";
      return;
    }

    loadingPanel.className = "loading-panel visible";
    if (totalCount > 0) {
      var pct = Math.round((scannedCount / totalCount) * 100);
      progressFill.style.width = pct + "%";
      loadingTitle.textContent = "Scanning plugins in the background (" + scannedCount + " / " + totalCount + ")...";
      loadingSub.textContent = currentName
        ? "Inspecting " + currentName + " \u2014 this may take a couple of moments."
        : "This may take a couple of moments. Amplenote remains usable while plugins load.";
    } else {
      progressFill.style.width = "10%";
      loadingTitle.textContent = "Loading installed plugins in the background...";
      loadingSub.textContent = "This may take a couple of moments. Amplenote remains usable while plugins load.";
    }
  }

  function getFilteredPlugins() {
    var plugins = Array.isArray(state.plugins) ? state.plugins : [];
    var term = currentFilter.trim().toLowerCase();
    if (!term) return plugins;
    return plugins.filter(function (p) {
      if ((p.name || "").toLowerCase().indexOf(term) !== -1) return true;
      if ((p.metadata && p.metadata.description || "").toLowerCase().indexOf(term) !== -1) return true;
      return (p.entryPoints || []).some(function (ep) {
        if ((ep.key || "").toLowerCase().indexOf(term) !== -1) return true;
        if ((ep.label || "").toLowerCase().indexOf(term) !== -1) return true;
        return (ep.subOptions || []).some(function (sub) {
          return (sub.label || "").toLowerCase().indexOf(term) !== -1;
        });
      });
    });
  }

  function renderDropdown() {
    var allPlugins = Array.isArray(state.plugins) ? state.plugins : [];
    var filtered = getFilteredPlugins();

    if (scanInProgress && allPlugins.length === 0) {
      pluginCountBadge.textContent = "Scanning...";
    } else {
      pluginCountBadge.textContent = allPlugins.length + (allPlugins.length === 1 ? " plugin" : " plugins");
    }

    var timeLabel = formatTimeLabel(state.refreshedAt);
    refreshTimeBadge.textContent = timeLabel;
    refreshTimeBadge.style.display = timeLabel ? "inline-flex" : "none";

    clearFilterBtn.className = currentFilter ? "clear-filter-btn visible" : "clear-filter-btn";
    toggleFilterBtn.className = currentFilter.trim() ? "icon-btn filter-active" : "icon-btn";
    filteredCountHint.textContent = currentFilter.trim()
      ? filtered.length + " of " + allPlugins.length + " shown"
      : "";

    pluginSelect.replaceChildren();
    if (filtered.length === 0) {
      var emptyOpt = document.createElement("option");
      emptyOpt.value = "";
      emptyOpt.textContent = scanInProgress
        ? "Loading installed plugins..."
        : (allPlugins.length === 0 ? "No installed plugins found" : "No plugins match filter");
      pluginSelect.appendChild(emptyOpt);
      pluginSelect.disabled = true;
      openNoteBtn.disabled = true;
      return;
    }

    pluginSelect.disabled = false;
    var hasSelected = filtered.some(function (p) { return p.uuid === state.selectedUuid; });
    if (!hasSelected) {
      state.selectedUuid = filtered[0].uuid;
    }

    filtered.forEach(function (plugin) {
      var opt = document.createElement("option");
      opt.value = plugin.uuid;
      if (plugin.scanned === false) {
        opt.textContent = plugin.name + " (scanning...)";
      } else {
        var count = (plugin.entryPoints || []).length;
        opt.textContent = plugin.name + " (" + count + (count === 1 ? " entry point)" : " entry points)");
      }
      if (plugin.uuid === state.selectedUuid) opt.selected = true;
      pluginSelect.appendChild(opt);
    });

    openNoteBtn.disabled = !state.selectedUuid;
  }

  function buildSubOptionsBlock(entry, pluginName) {
    if (entry.subOptions && entry.subOptions.length > 0) {
      var listItems = entry.subOptions.map(function (sub) {
        var children = [];
        if (entry.key === "insertText") {
          children.push(el("code", { text: "{" + (sub.customLabel || sub.label) + "}" }));
        } else {
          children.push(el("strong", { text: sub.label }));
        }
        if (sub.customLabel) {
          children.push(" \u2014 label/keyword: ", el("code", { text: sub.customLabel }));
        }
        if (sub.hasCheck) {
          children.push(sub.customLabel ? " " : " \u2014 ", el("span", { className: "pill warn", text: "conditional check()" }));
        }
        return el("li", { className: "cmd-item" }, children);
      });
      return el("div", { className: "detail-block" }, [
        el("span", { className: "detail-label", text: "Commands / Labels Found in Code" }),
        el("ul", { className: "cmd-list" }, listItems)
      ]);
    }

    var textNodes = [];
    if (entry.customLabel) {
      var formattedLabel = entry.key === "insertText" ? "{" + entry.customLabel + "}" : entry.customLabel;
      textNodes.push("Uses custom label/keyword: ", el("code", { text: formattedLabel }));
    } else if (entry.category === CATEGORIES.USER_INVOKED_MENU || entry.category === CATEGORIES.TEXT_INSERTION) {
      var fallback = entry.key === "insertText" ? "{" + pluginName + "}" : pluginName;
      textNodes.push("Shown under plugin name: ", el("code", { text: fallback }));
    }
    if (entry.hasCheck) {
      if (textNodes.length > 0) textNodes.push(" \xB7 ");
      textNodes.push(el("span", { className: "pill warn", text: "conditional check()" }));
    }
    if (textNodes.length === 0) return null;
    return el("div", { className: "detail-block" }, [
      el("span", { className: "detail-label", text: "How It Appears" }),
      el("div", { className: "detail-text" }, textNodes)
    ]);
  }

  function getCategoryClassAndPill(category) {
    if (category === CATEGORIES.BACKGROUND || category === CATEGORIES.PLUGIN_COMMUNICATION || category === CATEGORIES.SETTINGS) {
      return { cardClass: "category-bg", pillClass: "warn" };
    }
    if (category === CATEGORIES.EMBEDS) {
      return { cardClass: "category-embed", pillClass: "purple" };
    }
    if (category === CATEGORIES.TASKS) {
      return { cardClass: "category-tasks", pillClass: "success" };
    }
    return { cardClass: "", pillClass: "" };
  }

  function renderSelectedPlugin() {
    var filtered = getFilteredPlugins();
    var plugin = filtered.find(function (p) { return p.uuid === state.selectedUuid; });

    if (!plugin) {
      contentArea.replaceChildren(
        el("div", {
          className: "empty-state",
          text: scanInProgress
            ? "Scanning installed plugins in the background. Please wait a moment..."
            : "Select an installed plugin from the dropdown above to inspect all of its Amplenote entry points."
        })
      );
      return;
    }

    if (plugin.scanned === false) {
      contentArea.replaceChildren(
        el("section", { className: "summary-card" }, [
          el("div", { className: "summary-header" }, [
            el("h2", { className: "plugin-name", text: plugin.name }),
            el("span", { className: "pill muted", text: "Scanning..." })
          ]),
          el("p", {
            className: "plugin-desc",
            text: "Reading this plugin note in the background. Entry points will appear shortly."
          })
        ])
      );
      return;
    }

    var meta = plugin.metadata || {};
    var entryPoints = plugin.entryPoints || [];

    var settingsRow = null;
    if (meta.settings && meta.settings.length > 0) {
      var settingNodes = [el("span", { className: "detail-label", text: "Settings:" })];
      meta.settings.forEach(function (settingName) {
        settingNodes.push(el("code", { text: settingName }));
      });
      settingsRow = el("div", { className: "meta-row" }, settingNodes);
    }

    var interactiveCount = entryPoints.filter(function (ep) {
      return ep.category === CATEGORIES.USER_INVOKED_MENU || ep.category === CATEGORIES.TEXT_INSERTION;
    }).length;
    var autoCount = entryPoints.length - interactiveCount;

    var summaryCard = el("section", { className: "summary-card" }, [
      el("div", { className: "summary-header" }, [
        el("h2", { className: "plugin-name", text: plugin.name }),
        el("div", { className: "entry-badges" }, [
          el("span", {
            className: "pill " + (entryPoints.length > 0 ? "success" : "muted"),
            text: entryPoints.length + (entryPoints.length === 1 ? " Entry Point" : " Entry Points")
          }),
          interactiveCount > 0 ? el("span", { className: "pill", text: interactiveCount + " interactive" }) : null,
          autoCount > 0 ? el("span", { className: "pill warn", text: autoCount + " background/UI" }) : null
        ])
      ]),
      meta.description ? el("p", { className: "plugin-desc", text: meta.description }) : null,
      settingsRow
    ]);

    if (entryPoints.length === 0) {
      contentArea.replaceChildren(
        summaryCard,
        el("div", {
          className: "empty-state",
          style: "margin-top:10px;",
          text: "No standard Amplenote plugin entry points were detected in this note's code block. It may be a library/helper note or use a custom wrapper."
        })
      );
      return;
    }

    var controlsBar = el("div", { className: "entry-controls" }, [
      el("span", { className: "entry-controls-label", text: "Entry Points (" + entryPoints.length + ")" }),
      el("div", { className: "entry-controls-btns" }, [
        el("button", {
          type: "button",
          className: "icon-btn",
          id: "collapseAllBtn",
          title: "Collapse all cards",
          attrs: { "aria-label": "Collapse all" }
        }, [
          createSvgIcon([
            { tag: "polyline", attrs: { points: "17 11 12 6 7 11" } },
            { tag: "polyline", attrs: { points: "17 18 12 13 7 18" } }
          ])
        ]),
        el("button", {
          type: "button",
          className: "icon-btn",
          id: "expandAllBtn",
          title: "Expand all cards",
          attrs: { "aria-label": "Expand all" }
        }, [
          createSvgIcon([
            { tag: "polyline", attrs: { points: "7 13 12 18 17 13" } },
            { tag: "polyline", attrs: { points: "7 6 12 11 17 6" } }
          ])
        ])
      ])
    ]);

    var cards = entryPoints.map(function (entry) {
      var catStyle = getCategoryClassAndPill(entry.category);
      var isExpanded = expandedKeys.has(entry.key);
      var cmdPill = entry.subOptions && entry.subOptions.length > 0
        ? el("span", {
            className: "pill muted",
            text: entry.subOptions.length + (entry.subOptions.length === 1 ? " cmd" : " cmds")
          })
        : null;

      return el("article", {
        className: ("entry-card " + catStyle.cardClass + " " + (isExpanded ? "" : "collapsed")).trim(),
        attrs: { "data-entry-key": entry.key }
      }, [
        el("button", {
          type: "button",
          className: "entry-toggle",
          attrs: { "aria-expanded": isExpanded ? "true" : "false" }
        }, [
          el("div", { className: "entry-title-wrap" }, [
            el("span", { className: "chevron" }, [
              createSvgIcon([{ tag: "polyline", attrs: { points: "9 18 15 12 9 6" } }])
            ]),
            el("span", { className: "entry-title", text: entry.label }),
            el("code", { text: entry.key })
          ]),
          el("div", { className: "entry-badges" }, [
            cmdPill,
            el("span", {
              className: ("pill " + catStyle.pillClass).trim(),
              text: entry.category
            })
          ])
        ]),
        el("div", { className: "entry-body" }, [
          el("div", { className: "detail-block" }, [
            el("span", { className: "detail-label", text: "Where to Find It" }),
            el("div", { className: "detail-text", text: entry.where })
          ]),
          el("div", { className: "detail-block" }, [
            el("span", { className: "detail-label", text: "Step-by-Step Walkthrough" }),
            el("div", { className: "detail-text", text: entry.walkthrough })
          ]),
          buildSubOptionsBlock(entry, plugin.name),
          el("div", { className: "entry-footer" }, [
            el("span", null, [
              el("strong", { text: "Signature: " }),
              el("code", { text: entry.signature })
            ]),
            el("span", { text: entry.checkNote })
          ])
        ])
      ]);
    });

    contentArea.replaceChildren(
      summaryCard,
      controlsBar,
      el("div", { className: "entry-list" }, cards)
    );
  }

  function setCardExpanded(card, expanded) {
    if (!card) return;
    card.classList.toggle("collapsed", !expanded);
    var toggle = card.querySelector(".entry-toggle");
    if (toggle) toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
  }

  contentArea.addEventListener("click", function (e) {
    var target = e.target;
    if (!target || !target.closest) return;

    if (target.closest("#collapseAllBtn")) {
      expandedKeys.clear();
      Array.prototype.forEach.call(contentArea.querySelectorAll(".entry-card"), function (card) {
        setCardExpanded(card, false);
      });
      return;
    }

    if (target.closest("#expandAllBtn")) {
      var activePlugin = getFilteredPlugins().find(function (p) { return p.uuid === state.selectedUuid; });
      if (activePlugin && Array.isArray(activePlugin.entryPoints)) {
        activePlugin.entryPoints.forEach(function (ep) { expandedKeys.add(ep.key); });
      }
      Array.prototype.forEach.call(contentArea.querySelectorAll(".entry-card"), function (card) {
        setCardExpanded(card, true);
      });
      return;
    }

    var toggleBtn = target.closest(".entry-toggle");
    if (toggleBtn) {
      var card = toggleBtn.closest(".entry-card");
      var key = card && card.getAttribute("data-entry-key");
      if (!key) return;
      var willExpand = !expandedKeys.has(key);
      if (willExpand) {
        expandedKeys.add(key);
      } else {
        expandedKeys.delete(key);
      }
      // Update only this card so scroll position and focus are preserved.
      setCardExpanded(card, willExpand);
    }
  });

  function renderAll() {
    renderDropdown();
    renderSelectedPlugin();
  }

  function mergeScannedBatch(scannedItems) {
    var byUuid = new Map();
    scannedItems.forEach(function (item) { byUuid.set(item.uuid, item); });
    state.plugins = (state.plugins || []).map(function (existing) {
      return byUuid.get(existing.uuid) || existing;
    });
  }

  function startBackgroundScan(forceRefresh) {
    if (!window.callAmplenotePlugin) return;
    var myRunId = ++scanRunId;
    clearStatus();
    setLoadingUi(true, 0, (state.plugins || []).length, "");

    window.callAmplenotePlugin("beginScan", {
      refresh: Boolean(forceRefresh),
      selectedUuid: state.selectedUuid
    })
      .then(function (initRes) {
        if (myRunId !== scanRunId) return;
        var list = (initRes && Array.isArray(initRes.plugins)) ? initRes.plugins : [];
        state.plugins = list.map(function (item) {
          return {
            uuid: item.uuid,
            name: item.name,
            metadata: item.metadata || {},
            entryPoints: item.entryPoints || [],
            scanned: Boolean(item.scanned)
          };
        });
        if (initRes && initRes.selectedUuid) {
          state.selectedUuid = initRes.selectedUuid;
        }
        renderAll();

        var total = state.plugins.length;
        if (total === 0) {
          state.refreshedAt = new Date().toISOString();
          setLoadingUi(false, 0, 0, "");
          renderAll();
          return;
        }

        function processNextBatch() {
          if (myRunId !== scanRunId) return;
          var remaining = state.plugins.filter(function (p) { return p.scanned === false; });
          var scannedCount = total - remaining.length;

          if (remaining.length === 0) {
            window.callAmplenotePlugin("finishScan")
              .then(function (doneRes) {
                if (myRunId !== scanRunId) return;
                state.refreshedAt = (doneRes && doneRes.refreshedAt) || new Date().toISOString();
                setLoadingUi(false, total, total, "");
                renderAll();
                if (forceRefresh) {
                  showStatus("success", "Refreshed " + total + " installed plugins.");
                }
              })
              .catch(function () {
                if (myRunId !== scanRunId) return;
                state.refreshedAt = new Date().toISOString();
                setLoadingUi(false, total, total, "");
                renderAll();
              });
            return;
          }

          var selectedPending = remaining.find(function (p) { return p.uuid === state.selectedUuid; });
          var batch = [];
          if (selectedPending) {
            batch.push(selectedPending);
            remaining.forEach(function (p) {
              if (batch.length < 3 && p.uuid !== selectedPending.uuid) {
                batch.push(p);
              }
            });
          } else {
            batch = remaining.slice(0, 3);
          }

          setLoadingUi(true, scannedCount, total, batch[0] ? batch[0].name : "");

          window.callAmplenotePlugin("scanBatch", batch.map(function (p) { return p.uuid; }))
            .then(function (batchRes) {
              if (myRunId !== scanRunId) return;
              if (batchRes && Array.isArray(batchRes.plugins)) {
                mergeScannedBatch(batchRes.plugins);
                renderAll();
              }
              setTimeout(processNextBatch, 20);
            })
            .catch(function (err) {
              if (myRunId !== scanRunId) return;
              setLoadingUi(false, scannedCount, total, "");
              showStatus("error", "Background scan stopped: " + (err && err.message ? err.message : err));
            });
        }

        setTimeout(processNextBatch, 20);
      })
      .catch(function (err) {
        if (myRunId !== scanRunId) return;
        setLoadingUi(false, 0, 0, "");
        showStatus("error", "Failed to load plugins: " + (err && err.message ? err.message : err));
      });
  }

  function setFilterBarOpen(open) {
    filterBarWrap.className = open ? "search-wrap open" : "search-wrap";
    toggleFilterBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      pluginFilterInput.focus();
    }
  }

  toggleFilterBtn.addEventListener("click", function () {
    var isOpen = filterBarWrap.classList.contains("open");
    setFilterBarOpen(!isOpen);
  });

  pluginFilterInput.addEventListener("input", function (e) {
    currentFilter = e.target.value || "";
    expandedKeys.clear();
    renderAll();
  });

  pluginFilterInput.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (currentFilter) {
        currentFilter = "";
        pluginFilterInput.value = "";
        expandedKeys.clear();
        renderAll();
      }
      setFilterBarOpen(false);
    }
  });

  clearFilterBtn.addEventListener("click", function () {
    currentFilter = "";
    pluginFilterInput.value = "";
    expandedKeys.clear();
    renderAll();
    pluginFilterInput.focus();
  });

  pluginSelect.addEventListener("change", function (e) {
    state.selectedUuid = e.target.value;
    expandedKeys.clear();
    openNoteBtn.disabled = !state.selectedUuid;
    renderSelectedPlugin();
    if (window.callAmplenotePlugin && state.selectedUuid) {
      window.callAmplenotePlugin("selectPlugin", state.selectedUuid).catch(function () {});
    }
  });

  openNoteBtn.addEventListener("click", function () {
    if (!state.selectedUuid || !window.callAmplenotePlugin) return;
    window.callAmplenotePlugin("navigateToNote", state.selectedUuid).catch(function (err) {
      showStatus("error", "Could not open plugin note: " + (err && err.message ? err.message : err));
    });
  });

  refreshBtn.addEventListener("click", function () {
    startBackgroundScan(true);
  });

  createReportsBtn.addEventListener("click", function () {
    if (!window.callAmplenotePlugin) return;
    clearStatus();
    createReportsBtn.disabled = true;
    createReportsText.textContent = "Creating...";
    showStatus("", "Scanning plugins and creating report notes \u2014 this may take a couple of moments...");
    window.callAmplenotePlugin("createReports")
      .then(function (res) {
        if (res && res.plugins) {
          state.plugins = res.plugins;
          state.refreshedAt = res.refreshedAt || state.refreshedAt;
          renderAll();
        }
        showStatus(
          "success",
          "Updated Active_Plugin_Info and created " + (res && res.reportTitle ? res.reportTitle : "report note") + ".",
          res && res.reportNoteUUID ? res.reportNoteUUID : ""
        );
      })
      .catch(function (err) {
        showStatus("error", "Could not create notes: " + (err && err.message ? err.message : err));
      })
      .finally(function () {
        createReportsBtn.disabled = false;
        createReportsText.textContent = "Create Reports";
      });
  });

  statusActionBtn.addEventListener("click", function () {
    if (!pendingReportUuid || !window.callAmplenotePlugin) return;
    window.callAmplenotePlugin("navigateToNote", pendingReportUuid).catch(function (err) {
      showStatus("error", "Navigation failed: " + (err && err.message ? err.message : err));
    });
  });

  fullScreenBtn.addEventListener("click", function () {
    if (!window.callAmplenotePlugin) return;
    window.callAmplenotePlugin("openFullScreen", state.selectedUuid).catch(function (err) {
      showStatus("error", "Could not open Full Screen: " + (err && err.message ? err.message : err));
    });
  });

  try {
    renderAll();
    if (state.needsInitialScan) {
      startBackgroundScan(false);
    }
  } catch (err) {
    showStatus("error", "Viewer initialization error: " + (err && err.message ? err.message : err));
  }
})();
</script>
</body>
</html>`;
}

// anp-18-active-plugin-info/active-plugin-info.js
var cachedPlugins = null;
var lastRefreshedAt = "";
var selectedPluginUUID = "";
var EMPTY_CACHE_TTL_MS = 60 * 1e3;
var lastEmptyScanAt = 0;
function createPluginRecord(handle = {}, overrides = {}) {
  return {
    uuid: typeof handle.uuid === "string" ? handle.uuid : "",
    name: handle.name || "Untitled Note",
    metadata: { name: "", icon: "", description: "", instructions: "", settings: [] },
    entryPoints: [],
    scanned: false,
    ...overrides
  };
}
function allPluginsScanned(list) {
  if (!Array.isArray(list)) return false;
  if (list.length === 0) {
    return Date.now() - lastEmptyScanAt < EMPTY_CACHE_TTL_MS;
  }
  return list.every((item) => item.scanned !== false);
}
async function runWithAlert(app, failurePrefix, actionFn) {
  try {
    return await actionFn();
  } catch (err) {
    console.error(`[ActivePluginInfo] ${failurePrefix}:`, err);
    await showAlert(app, `${failurePrefix}: ${err?.message || err}`);
    return null;
  }
}
var active_plugin_info_default = {
  appOption: {
    "Inspect Plugins (Peek Viewer)": (app) => runWithAlert(
      app,
      "Failed to open Peek Viewer",
      () => openPeekViewer(app, { selectedUuid: selectedPluginUUID })
    ),
    "Inspect Plugins (Full Screen)": (app) => runWithAlert(
      app,
      "Failed to open Full Screen viewer",
      () => openFullScreenViewer(app, { selectedUuid: selectedPluginUUID })
    ),
    "Create Active Plugin Info Reports": (app) => runWithAlert(app, "Failed to create report notes", async () => {
      setPluginStatus(app, "Scanning installed plugins (this may take a couple of moments)...");
      try {
        cachedPlugins = await scanAllPlugins(app, { refresh: true });
        lastEmptyScanAt = cachedPlugins.length === 0 ? Date.now() : 0;
        lastRefreshedAt = (/* @__PURE__ */ new Date()).toISOString();
        const { reportNoteUUID } = await createReportNotes(app, cachedPlugins);
        await navigateToNote(app, reportNoteUUID);
      } finally {
        setPluginStatus(app, "");
      }
    })
  },
  noteOption: {
    "Inspect Plugin Entry Points": {
      async check(app, noteUUID) {
        try {
          return await isPluginNote(app, noteUUID);
        } catch (err) {
          console.warn("[ActivePluginInfo] noteOption.check failed:", err);
          return false;
        }
      },
      run(app, noteUUID) {
        selectedPluginUUID = noteUUID;
        return runWithAlert(
          app,
          "Failed to open Peek Viewer",
          () => openPeekViewer(app, { selectedUuid: noteUUID })
        );
      }
    }
  },
  /**
   * Render the interactive HTML dashboard inside Peek Viewer or Full Screen mode.
   * @param {object} app - Amplenote plugin app API object.
   * @param {...object} args - Optional launch context arguments (`selectedUuid`, `view`).
   * @returns {Promise<string>} Standalone HTML document for the embed iframe.
   */
  async renderEmbed(app, ...args) {
    const requestedUuid = args?.[0]?.selectedUuid;
    if (requestedUuid) {
      selectedPluginUUID = requestedUuid;
    }
    const fallbackTarget = args?.[0]?.view === "fullscreen" ? "section" : "peekViewer";
    const renderTarget = app?.context?.renderEmbedTarget || fallbackTarget;
    const defaultMode = app?.context?.lightDarkMode || "";
    const needsInitialScan = !allPluginsScanned(cachedPlugins);
    return renderViewerHtml({
      defaultMode,
      renderTarget,
      plugins: Array.isArray(cachedPlugins) ? cachedPlugins : [],
      selectedUuid: selectedPluginUUID,
      refreshedAt: lastRefreshedAt,
      needsInitialScan
    });
  },
  /**
   * Handle RPC bridge actions dispatched from the embedded HTML viewer UI.
   * @param {object} app - Amplenote plugin app API object.
   * @param {string} action - Bridge action name (`selectPlugin`, `beginScan`, `scanBatch`, `finishScan`, `createReports`, `navigateToNote`, `openFullScreen`).
   * @param {*} payload - Action-specific arguments from the embed client.
   * @returns {Promise<object>} JSON-serializable response payload for the embed client.
   */
  async onEmbedCall(app, action, payload) {
    if (action === "selectPlugin") {
      selectedPluginUUID = typeof payload === "string" ? payload : "";
      return { ok: true };
    }
    if (action === "beginScan") {
      const refresh = Boolean(payload?.refresh);
      if (typeof payload?.selectedUuid === "string" && payload.selectedUuid) {
        selectedPluginUUID = payload.selectedUuid;
      }
      const handles = await fetchSortedPluginHandles(app, { refresh });
      cachedPlugins = handles.map((h) => createPluginRecord(h));
      lastEmptyScanAt = cachedPlugins.length === 0 ? Date.now() : 0;
      return { plugins: cachedPlugins, selectedUuid: selectedPluginUUID };
    }
    if (action === "scanBatch") {
      const uuids = Array.isArray(payload) ? payload : [];
      const handleMap = new Map((cachedPlugins || []).map((p) => [p.uuid, p]));
      const targets = uuids.map((uuid) => handleMap.get(uuid) || createPluginRecord({ uuid }));
      setPluginStatus(app, `Scanning ${targets.length} plugin(s) in background...`);
      try {
        const scanned = await scanPluginBatch(app, targets);
        const scannedMap = new Map(scanned.map((item) => [item.uuid, item]));
        if (Array.isArray(cachedPlugins)) {
          cachedPlugins = cachedPlugins.map((item) => scannedMap.get(item.uuid) || item);
        }
        return { plugins: scanned };
      } finally {
        setPluginStatus(app, "");
      }
    }
    if (action === "finishScan") {
      lastRefreshedAt = (/* @__PURE__ */ new Date()).toISOString();
      setPluginStatus(app, "");
      return { refreshedAt: lastRefreshedAt };
    }
    if (action === "createReports") {
      setPluginStatus(app, "Scanning plugins and building report notes...");
      try {
        if (!allPluginsScanned(cachedPlugins)) {
          cachedPlugins = await scanAllPlugins(app, { refresh: true });
          lastEmptyScanAt = cachedPlugins.length === 0 ? Date.now() : 0;
        }
        lastRefreshedAt = (/* @__PURE__ */ new Date()).toISOString();
        const reportResult = await createReportNotes(app, cachedPlugins);
        return {
          ok: true,
          plugins: cachedPlugins,
          refreshedAt: lastRefreshedAt,
          ...reportResult
        };
      } finally {
        setPluginStatus(app, "");
      }
    }
    if (action === "navigateToNote") {
      if (typeof payload !== "string" || !payload.trim()) {
        throw new TypeError("A valid note UUID is required to navigate.");
      }
      await navigateToNote(app, payload);
      return { ok: true };
    }
    if (action === "openFullScreen") {
      if (typeof payload === "string" && payload) {
        selectedPluginUUID = payload;
      }
      await openFullScreenViewer(app, { selectedUuid: selectedPluginUUID });
      return { ok: true };
    }
    throw new Error(`Unsupported embed action: ${String(action ?? "")}`);
  }
};


return active_plugin_info_default;
})()