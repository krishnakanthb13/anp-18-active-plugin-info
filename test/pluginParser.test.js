import { extractCodeBlocks, parsePluginMetadata, parsePluginNote } from "../lib/pluginParser.js";

describe("pluginParser.js", () => {
  describe("extractCodeBlocks — Happy Path & Edge Cases", () => {
    it("extracts multiple fenced code blocks", () => {
      const md = "Intro\n```js\nconst a = 1;\n```\nMiddle\n```javascript\nconst b = 2;\n```";
      expect(extractCodeBlocks(md)).toEqual(["const a = 1;\n", "const b = 2;\n"]);
    });

    it("returns empty array for null, undefined, or markdown without code blocks", () => {
      expect(extractCodeBlocks(null)).toEqual([]);
      expect(extractCodeBlocks(undefined)).toEqual([]);
      expect(extractCodeBlocks("Just text")).toEqual([]);
    });

    it("does not truncate when regex inside code block contains triple backticks", () => {
      const md = [
        "```js",
        "const re = /```/;",
        "export default { appOption(app) {} };",
        "```"
      ].join("\n");
      const blocks = extractCodeBlocks(md);
      expect(blocks).toHaveLength(1);
      expect(blocks[0]).toContain("export default { appOption(app) {} };");
    });
  });

  describe("parsePluginMetadata — Happy Path & Edge Cases", () => {
    it("parses name, icon, description, instructions, and multiple setting rows", () => {
      const md = [
        "| Key | Value |",
        "| --- | --- |",
        "| name | My Plugin |",
        "| icon | extension |",
        "| description | Helpful summary |",
        "| instructions | Detailed steps |",
        "| setting | API Key |",
        "| setting | Target Tag |"
      ].join("\n");

      expect(parsePluginMetadata(md)).toEqual({
        name: "My Plugin",
        icon: "extension",
        description: "Helpful summary",
        instructions: "Detailed steps",
        settings: ["API Key", "Target Tag"]
      });
    });

    it("returns empty defaults for non-string or empty markdown", () => {
      expect(parsePluginMetadata(null)).toEqual({
        name: "",
        icon: "",
        description: "",
        instructions: "",
        settings: []
      });
    });

    it("unescapes markdown bracket escapes in setting and description values", () => {
      const md = [
        "| setting | Active Plugins List Note UUID \\[Do not Edit!\\] |",
        "| description | Inspect \\[all\\] hooks |"
      ].join("\n");
      const meta = parsePluginMetadata(md);
      expect(meta.settings[0]).toBe("Active Plugins List Note UUID [Do not Edit!]");
      expect(meta.description).toBe("Inspect [all] hooks");
    });
  });

  describe("parsePluginNote — Happy Path", () => {
    it("extracts raw plugin object, named sub-options, check() flags, and custom keyword", () => {
      const md = [
        "| name | Sample |",
        "",
        "```js",
        "{",
        "  appOption: {",
        '    "Open Dashboard": async (app) => {},',
        '    "Conditional Action": {',
        "      check(app) { return true; },",
        "      run(app) {}",
        "    }",
        "  },",
        "  insertText: {",
        '    check(app) { return "kw"; },',
        '    run(app) { return "ok"; }',
        "  },",
        "  async onNoteCreated(app, noteHandle) {},",
        "  suggestScheduledTasks: { check() { return true; }, run() { return []; } }",
        "}",
        "```"
      ].join("\n");

      const { metadata, entryPoints } = parsePluginNote(md);
      expect(metadata.name).toBe("Sample");
      expect(entryPoints.map((e) => e.key)).toEqual([
        "appOption",
        "insertText",
        "suggestScheduledTasks",
        "onNoteCreated"
      ]);
      expect(entryPoints[0].subOptions).toEqual([
        { label: "Open Dashboard", hasCheck: false, customLabel: "" },
        { label: "Conditional Action", hasCheck: true, customLabel: "" }
      ]);
      expect(entryPoints[1].hasCheck).toBe(true);
      expect(entryPoints[1].customLabel).toBe("kw");
    });

    it("parses esbuild IIFE bundles while ignoring braces inside template literals and regexes", () => {
      const md = [
        "```js",
        "(() => {",
        "  const html = `<style>:root { color: red; }</style><script>const x = /\\{foo\\}/;</script>`;",
        "  function helper() { const obj = { notAPlugin: 1 }; return html + obj.notAPlugin; }",
        "  var sample_default = {",
        "    noteOption(app, uuid) {},",
        "    renderEmbed(app) { return helper(); }",
        "  };",
        "  return sample_default;",
        "})()",
        "```"
      ].join("\n");

      const { entryPoints } = parsePluginNote(md);
      expect(entryPoints.map((e) => e.key)).toEqual(["noteOption", "renderEmbed"]);
    });

    it("falls back to subsequent code block if the first block has no entry points", () => {
      const md = [
        "```md",
        "Usage example without hooks",
        "```",
        "```js",
        "{ validateSettings(app, s) { return null; } }",
        "```"
      ].join("\n");

      const { entryPoints } = parsePluginNote(md);
      expect(entryPoints.map((e) => e.key)).toEqual(["validateSettings"]);
    });
  });

  describe("parsePluginNote — Edge Cases & Fallback", () => {
    it("falls back to substring detection for non-standard wrapper code", () => {
      const md = "```js\nplugin.onNavigate = (app, url) => {};\n```";
      const { entryPoints } = parsePluginNote(md);
      expect(entryPoints.map((e) => e.key)).toEqual(["onNavigate"]);
    });

    it("M1: token-aware fallback ignores hook names mentioned only in strings/comments", () => {
      const md = [
        "```js",
        "// noteOption and appOption are documented elsewhere",
        'const help = "use renderEmbed for embeds";',
        "const tpl = `{ onNavigate }`;",
        "plugin.onPluginCall = (app) => {};",
        "```"
      ].join("\n");
      const { entryPoints } = parsePluginNote(md);
      expect(entryPoints.map((e) => e.key)).toEqual(["onPluginCall"]);
    });

    it("M1: fallback still detects assignment and method-call positions", () => {
      const md = [
        "```js",
        "definition.taskOption = function (app) {};",
        "definition.insertText(app);",
        "```"
      ].join("\n");
      const { entryPoints } = parsePluginNote(md);
      // Catalog order: taskOption precedes insertText.
      expect(entryPoints.map((e) => e.key)).toEqual(["taskOption", "insertText"]);
    });

    it("returns empty entryPoints when markdown has no code blocks or hooks", () => {
      expect(parsePluginNote("").entryPoints).toEqual([]);
      expect(parsePluginNote("```js\nconst x = 42;\n```").entryPoints).toEqual([]);
    });
  });

  describe("parsePluginMetadata — Regression L7", () => {
    it("handles escaped pipes and rows without a trailing pipe", () => {
      const md = [
        "| name | Pipey |",
        "| description | A \\| B value |",
        "| setting | Key \\| Value"
      ].join("\n");
      const meta = parsePluginMetadata(md);
      expect(meta.name).toBe("Pipey");
      expect(meta.description).toBe("A | B value");
      expect(meta.settings).toEqual(["Key | Value"]);
    });
  });

  describe("parsePluginNote — Regression L6/L8", () => {
    it("L6: ignores private helper props and primitive state as fake sub-commands", () => {
      const md = [
        "```js",
        "{",
        "  appOption: {",
        "    _counter: 0,",
        "    version: '1.0',",
        '    "Real Command": async (app) => {},',
        "  }",
        "}",
        "```"
      ].join("\n");
      const { entryPoints } = parsePluginNote(md);
      expect(entryPoints[0].subOptions).toEqual([
        { label: "Real Command", hasCheck: false, customLabel: "" }
      ]);
    });

    it("L8: recurses into nested sub-command groups with dotted labels", () => {
      const md = [
        "```js",
        "{",
        "  appOption: {",
        "    Group: {",
        '      "Nested Command": { check() { return true; }, run() {} },',
        "    },",
        "  }",
        "}",
        "```"
      ].join("\n");
      const { entryPoints } = parsePluginNote(md);
      expect(entryPoints[0].subOptions).toEqual([
        { label: "Group.Nested Command", hasCheck: true, customLabel: "" }
      ]);
    });
  });
});
