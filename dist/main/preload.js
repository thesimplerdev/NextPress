"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
/**
 * Preload script — exposes a safe API surface to the renderer process
 * via contextBridge. The renderer can access these via window.electronAPI.
 */
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    // ── Window controls ──────────────────────────────────────────────────────────
    minimize: () => electron_1.ipcRenderer.send('win:minimize'),
    maximize: () => electron_1.ipcRenderer.send('win:maximize'),
    close: () => electron_1.ipcRenderer.send('win:close'),
    // ── Database: Groups ─────────────────────────────────────────────────────────
    listGroups: () => electron_1.ipcRenderer.invoke('db:listGroups'),
    createGroup: (name, icon) => electron_1.ipcRenderer.invoke('db:createGroup', name, icon),
    deleteGroup: (id) => electron_1.ipcRenderer.invoke('db:deleteGroup', id),
    // ── Database: Sheets ─────────────────────────────────────────────────────────
    listSheets: (groupId) => electron_1.ipcRenderer.invoke('db:listSheets', groupId),
    createSheet: (groupId, title) => electron_1.ipcRenderer.invoke('db:createSheet', groupId, title),
    saveSheet: (id, content, title, preview) => electron_1.ipcRenderer.invoke('db:saveSheet', id, content, title, preview),
    readSheet: (id) => electron_1.ipcRenderer.invoke('db:readSheet', id),
    deleteSheet: (id) => electron_1.ipcRenderer.invoke('db:deleteSheet', id),
    // ── File system / Export ─────────────────────────────────────────────────────
    exportPDF: (html, outputPath) => electron_1.ipcRenderer.invoke('fs:exportPDF', html, outputPath),
    // ── Menu events ──────────────────────────────────────────────────────────────
    onMenuExport: (callback) => electron_1.ipcRenderer.on('menu:export', () => callback()),
    onMenuNewSheet: (callback) => electron_1.ipcRenderer.on('menu:newSheet', () => callback()),
});
//# sourceMappingURL=preload.js.map