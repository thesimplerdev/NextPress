import { contextBridge, ipcRenderer } from 'electron'

/**
 * Preload script — exposes a safe API surface to the renderer process
 * via contextBridge. The renderer can access these via window.electronAPI.
 */
contextBridge.exposeInMainWorld('electronAPI', {
  // ── Window controls ──────────────────────────────────────────────────────────
  minimize: () => ipcRenderer.send('win:minimize'),
  maximize: () => ipcRenderer.send('win:maximize'),
  close: () => ipcRenderer.send('win:close'),

  // ── Database: Groups ─────────────────────────────────────────────────────────
  listGroups: () => ipcRenderer.invoke('db:listGroups'),
  createGroup: (name: string, icon: string | null) =>
    ipcRenderer.invoke('db:createGroup', name, icon),
  deleteGroup: (id: string) => ipcRenderer.invoke('db:deleteGroup', id),

  // ── Database: Sheets ─────────────────────────────────────────────────────────
  listSheets: (groupId: string) => ipcRenderer.invoke('db:listSheets', groupId),
  createSheet: (groupId: string, title: string) =>
    ipcRenderer.invoke('db:createSheet', groupId, title),
  saveSheet: (id: string, content: string, title?: string, preview?: string) =>
    ipcRenderer.invoke('db:saveSheet', id, content, title, preview),
  readSheet: (id: string) => ipcRenderer.invoke('db:readSheet', id),
  deleteSheet: (id: string) => ipcRenderer.invoke('db:deleteSheet', id),

  // ── File system / Export ─────────────────────────────────────────────────────
  exportPDF: (html: string, outputPath: string) =>
    ipcRenderer.invoke('fs:exportPDF', html, outputPath),

  // ── Menu events ──────────────────────────────────────────────────────────────
  onMenuExport: (callback: () => void) =>
    ipcRenderer.on('menu:export', () => callback()),
  onMenuNewSheet: (callback: () => void) =>
    ipcRenderer.on('menu:newSheet', () => callback()),
})
