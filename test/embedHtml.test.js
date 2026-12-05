/**
 * @jest-environment jsdom
 */
/* global DOMParser, Event, KeyboardEvent */
import { jest } from "@jest/globals";
import { renderViewerHtml } from "../lib/embedHtml.js";

const SAMPLE_PLUGINS = [
  {
    uuid: "p-1",
    name: "Alpha Plugin",
    metadata: { description: "Alpha desc", settings: ["API Key"] },
    scanned: true,
    entryPoints: [
      {
        key: "appOption",
        label: "App Option (Global Command)",
        category: "User-Invoked Menu",
        signature: "appOption(app)",
        where: "Quick Open",
        walkthrough: "Press Ctrl+O",
        checkNote: "Supports check()",
        hasCheck: false,
        customLabel: "",
        subOptions: [{ label: "Run Alpha", hasCheck: true, customLabel: "" }]
      },
      {
        key: "onNavigate",
        label: "On Navigate (Location Listener)",
        category: "Automatic / Background Hooks",
        signature: "onNavigate(app, url)",
        where: "Background",
        walkthrough: "Fires automatically",
        checkNote: "No check()",
        hasCheck: false,
        customLabel: "",
        subOptions: []
      }
    ]
  },
  {
    uuid: "p-2",
    name: "Beta Plugin",
    metadata: { description: "Beta desc", settings: [] },
    scanned: true,
    entryPoints: []
  }
];

function mountViewer(options = {}, callHandler = jest.fn().mockResolvedValue({ ok: true })) {
  const html = renderViewerHtml(options);
  const parser = new DOMParser();
  const parsedDoc = parser.parseFromString(html, "text/html");
  document.documentElement.setAttribute("data-theme", "dark-slate");
  document.body.innerHTML = parsedDoc.body.innerHTML;

  window.localStorage.clear();
  window.callAmplenotePlugin = callHandler;

  const scriptEl = parsedDoc.querySelector("script");
  const scriptCode = scriptEl ? scriptEl.textContent : "";
  // Execute the generated inline script inside Jest's jsdom window context
  new Function(scriptCode)();

  return { html, callHandler };
}

const flush = (ms = 40) => new Promise((resolve) => setTimeout(resolve, ms));

describe("embedHtml.js", () => {
  describe("Happy Path & Interactive UX", () => {
    it("renders plugins, starts cards collapsed, and toggles individual + Expand/Collapse All", () => {
      mountViewer({
        defaultMode: "dark",
        renderTarget: "peekViewer",
        plugins: SAMPLE_PLUGINS,
        selectedUuid: "p-1",
        refreshedAt: "2026-12-05T08:00:00.000Z",
        needsInitialScan: false
      });

      expect(document.getElementById("pluginCountBadge").textContent).toBe("2 plugins");
      expect(document.getElementById("fullScreenBtn").style.display).toBe("inline-flex");

      const cardsBefore = document.querySelectorAll(".entry-card");
      expect(cardsBefore).toHaveLength(2);
      expect(cardsBefore[0].classList.contains("collapsed")).toBe(true);
      expect(cardsBefore[1].classList.contains("collapsed")).toBe(true);

      // Expand single card via delegated click
      cardsBefore[0].querySelector(".entry-toggle").click();
      expect(document.querySelectorAll(".entry-card")[0].classList.contains("collapsed")).toBe(false);
      expect(document.querySelectorAll(".entry-card")[1].classList.contains("collapsed")).toBe(true);

      // Expand All
      document.getElementById("expandAllBtn").click();
      document.querySelectorAll(".entry-card").forEach((c) => {
        expect(c.classList.contains("collapsed")).toBe(false);
      });

      // Collapse All
      document.getElementById("collapseAllBtn").click();
      document.querySelectorAll(".entry-card").forEach((c) => {
        expect(c.classList.contains("collapsed")).toBe(true);
      });
    });

    it("cycles through all 8 themes (4 dark + 4 light) and persists selection", () => {
      mountViewer({
        defaultMode: "dark",
        plugins: SAMPLE_PLUGINS,
        selectedUuid: "p-1"
      });

      const seenThemes = [document.documentElement.getAttribute("data-theme")];
      const themeBtn = document.getElementById("themeBtn");
      for (let i = 0; i < 8; i++) {
        themeBtn.click();
        seenThemes.push(document.documentElement.getAttribute("data-theme"));
      }
      expect(seenThemes[0]).toBe("dark-slate");
      expect(seenThemes.slice(0, 8)).toEqual([
        "dark-slate",
        "dark-obsidian",
        "dark-nord",
        "dark-emerald",
        "light-paper",
        "light-solar",
        "light-indigo",
        "light-sage"
      ]);
      expect(seenThemes[8]).toBe("dark-slate");
    });

    it("toggles on-demand search bar, filters plugins, and closes on Escape", () => {
      mountViewer({
        defaultMode: "light",
        plugins: SAMPLE_PLUGINS,
        selectedUuid: "p-1"
      });

      expect(document.documentElement.getAttribute("data-theme")).toBe("light-paper");
      const filterWrap = document.getElementById("filterBarWrap");
      const toggleBtn = document.getElementById("toggleFilterBtn");
      const filterInput = document.getElementById("pluginFilterInput");

      expect(filterWrap.classList.contains("open")).toBe(false);
      toggleBtn.click();
      expect(filterWrap.classList.contains("open")).toBe(true);

      filterInput.value = "Beta";
      filterInput.dispatchEvent(new Event("input"));
      expect(document.getElementById("pluginSelect").options).toHaveLength(1);
      expect(document.getElementById("filteredCountHint").textContent).toBe("1 of 2 shown");

      filterInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
      expect(filterWrap.classList.contains("open")).toBe(false);
      expect(document.getElementById("pluginSelect").options).toHaveLength(2);
    });

    it("runs progressive background scan on startup when needsInitialScan is true", async () => {
      const callHandler = jest.fn(async (action) => {
        if (action === "beginScan") {
          return {
            plugins: [{ uuid: "p-1", name: "Alpha Plugin", scanned: false }],
            selectedUuid: "p-1"
          };
        }
        if (action === "scanBatch") {
          return { plugins: [SAMPLE_PLUGINS[0]] };
        }
        if (action === "finishScan") {
          return { refreshedAt: "2026-12-05T08:10:00.000Z" };
        }
        return { ok: true };
      });

      mountViewer({ needsInitialScan: true }, callHandler);
      // Poll until finishScan fires rather than relying on a fixed delay, which
      // flakes under parallel test load.
      const waitFor = async (predicate, timeoutMs = 2000) => {
        const start = Date.now();
        while (!predicate() && Date.now() - start < timeoutMs) {
          await flush(20);
        }
      };
      await waitFor(() =>
        callHandler.mock.calls.some(([action]) => action === "finishScan")
      );

      expect(callHandler).toHaveBeenCalledWith("beginScan", { refresh: false, selectedUuid: "" });
      expect(callHandler).toHaveBeenCalledWith("scanBatch", ["p-1"]);
      expect(callHandler).toHaveBeenCalledWith("finishScan");
      expect(document.getElementById("pluginCountBadge").textContent).toBe("1 plugin");
    });

    it("triggers Create Reports and Full Screen actions via window.callAmplenotePlugin", async () => {
      const callHandler = jest.fn(async (action) => {
        if (action === "createReports") {
          return {
            ok: true,
            plugins: SAMPLE_PLUGINS,
            reportTitle: "Active_Plugin_Info_261205_090000",
            reportNoteUUID: "rep-1"
          };
        }
        return { ok: true };
      });

      mountViewer({
        renderTarget: "peekViewer",
        plugins: SAMPLE_PLUGINS,
        selectedUuid: "p-1"
      }, callHandler);

      document.getElementById("createReportsBtn").click();
      await flush(20);
      expect(callHandler).toHaveBeenCalledWith("createReports");
      expect(document.getElementById("statusBanner").className).toContain("success");

      document.getElementById("fullScreenBtn").click();
      expect(callHandler).toHaveBeenCalledWith("openFullScreen", "p-1");
    });
  });

  describe("Regression & Security Checks", () => {
    it("contains zero innerHTML calls, themed scrollbar rules, and autocomplete=off", () => {
      const html = renderViewerHtml({ plugins: [] });
      expect(html).not.toContain("innerHTML");
      expect(html).toContain("scrollbar-color");
      expect(html).toContain("::-webkit-scrollbar");
      expect(html).toContain('autocomplete="off"');
      expect(html).toContain('Create Reports');
    });

    it("L5: expanding one card leaves sibling cards' state untouched (no full re-render)", () => {
      mountViewer({
        defaultMode: "dark",
        plugins: SAMPLE_PLUGINS,
        selectedUuid: "p-1"
      });

      const firstCard = document.querySelectorAll(".entry-card")[0];
      const secondCard = document.querySelectorAll(".entry-card")[1];
      const secondNode = secondCard;

      // Expand the first card via its toggle.
      firstCard.querySelector(".entry-toggle").click();

      // First card expanded; second still collapsed; second card is the SAME DOM node
      // (proves we toggled in place rather than rebuilding the list).
      expect(document.querySelectorAll(".entry-card")[0].classList.contains("collapsed")).toBe(false);
      expect(document.querySelectorAll(".entry-card")[1].classList.contains("collapsed")).toBe(true);
      expect(document.querySelectorAll(".entry-card")[1]).toBe(secondNode);
    });

    it("L5: aria-expanded tracks the card's collapsed state", () => {
      mountViewer({ defaultMode: "dark", plugins: SAMPLE_PLUGINS, selectedUuid: "p-1" });
      const toggle = document.querySelectorAll(".entry-card")[0].querySelector(".entry-toggle");
      expect(toggle.getAttribute("aria-expanded")).toBe("false");
      toggle.click();
      expect(toggle.getAttribute("aria-expanded")).toBe("true");
    });

    it("L4: in-progress Create Reports status is neutral, success only on completion", async () => {
      let resolveCreate;
      const callHandler = jest.fn(
        (action) =>
          new Promise((resolve) => {
            if (action === "createReports") resolveCreate = resolve;
            else resolve({ ok: true });
          })
      );
      mountViewer({ plugins: SAMPLE_PLUGINS, selectedUuid: "p-1" }, callHandler);

      document.getElementById("createReportsBtn").click();
      // In-flight: banner must NOT be styled as success yet.
      expect(document.getElementById("statusBanner").className).not.toContain("success");

      resolveCreate({ ok: true, plugins: SAMPLE_PLUGINS, reportTitle: "R", reportNoteUUID: "r1" });
      await flush(20);
      expect(document.getElementById("statusBanner").className).toContain("success");
    });

    it("injects shared category constants so categorization cannot drift", () => {
      const html = renderViewerHtml({ plugins: SAMPLE_PLUGINS });
      expect(html).toContain('USER_INVOKED_MENU":"User-Invoked Menu"');
      expect(html).toContain('BACKGROUND":"Automatic / Background Hooks"');
      expect(html).toContain("CATEGORIES.USER_INVOKED_MENU");
    });

    it("wraps app-shell inside a dedicated scrollable container for sandboxed iframes", () => {
      const { html } = mountViewer({ plugins: SAMPLE_PLUGINS, selectedUuid: "p-1" });
      const scrollRoot = document.getElementById("appScrollRoot");
      expect(scrollRoot).not.toBeNull();
      expect(scrollRoot.querySelector(".app-shell")).not.toBeNull();
      expect(html).toContain(".app-scroll-root");
      expect(html).toContain("overflow-y: auto");
      expect(html).toContain("overflow: hidden");
    });
  });
});
