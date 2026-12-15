/**
 * background.js — Manifest V3 service worker.
 *  1. Keeps the toolbar badge in sync with the active column count.
 *  2. Handles the Alt+Shift+Y shortcut (toggle custom columns).
 */
importScripts("storage.js"); // shares sanitize()/store with every other surface

const BADGE_COLOR = "#0B5FDB";

async function refreshBadge() {
  const s = await store.load();
  const show = s.enabled && s.useCustomColumns;
  const n = s.perPageColumns ? s.columnsHome : s.columns; // per-page mode has no single number: show Home
  await chrome.action.setBadgeText({ text: show ? String(n) : "" });
  await chrome.action.setBadgeBackgroundColor({ color: BADGE_COLOR });
  if (chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: "#FFFFFF" });
}

chrome.runtime.onInstalled.addListener(refreshBadge);
chrome.runtime.onStartup.addListener(refreshBadge);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes[SETTINGS_KEY]) refreshBadge();
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "toggle-custom-columns") return;
  const s = await store.load();
  // Turning columns on also un-pauses the extension, otherwise the shortcut would look like it did nothing.
  await store.patch(s.useCustomColumns && s.enabled ? { useCustomColumns: false } : { enabled: true, useCustomColumns: true });
});
