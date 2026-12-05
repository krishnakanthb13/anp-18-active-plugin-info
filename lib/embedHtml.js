/**
 * Build the self-contained HTML/CSS/JS viewer rendered inside Amplenote's
 * Peek Viewer (`openSidebarEmbed`) or Full Screen (`openEmbed`) frame.
 * Pure function — communicates with host solely via `window.callAmplenotePlugin`.
 */

import { ENTRY_POINT_CATEGORIES } from "./constants.js";

function serializeInitialState(payload) {
  return JSON.stringify(payload)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Render the Active Plugin Info interactive viewer HTML.
 * @param {object} params
 * @param {string} [params.defaultMode]
 * @param {string} [params.renderTarget]
 * @param {Array<object>} [params.plugins]
 * @param {string} [params.selectedUuid]
 * @param {string} [params.refreshedAt]
 * @param {boolean} [params.needsInitialScan]
 * @returns {string}
 */
export function renderViewerHtml({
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
    themeBtn.title = "Theme (" + (currentThemeIdx + 1) + "/" + THEMES.length + "): " + theme.name + " (" + theme.mode + ") — click to cycle";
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
        ? "Inspecting " + currentName + " — this may take a couple of moments."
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
          children.push(" — label/keyword: ", el("code", { text: sub.customLabel }));
        }
        if (sub.hasCheck) {
          children.push(sub.customLabel ? " " : " — ", el("span", { className: "pill warn", text: "conditional check()" }));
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
      if (textNodes.length > 0) textNodes.push(" · ");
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
    showStatus("", "Scanning plugins and creating report notes — this may take a couple of moments...");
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
