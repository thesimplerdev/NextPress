import { app, BrowserWindow, ipcMain, Menu } from 'electron'
import path from 'path'
import * as db from './db'

const isDev = process.env.ELECTRON_IS_DEV === '1'
let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 820,
    minHeight: 600,
    title: 'NextPress Studio',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 14, y: 14 },
    icon: path.join(__dirname, '../../assets/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    backgroundColor: '#09090b',
    show: false,
  })

  mainWindow.once('ready-to-show', () => mainWindow?.show())

  if (isDev) {
    mainWindow.loadURL('http://localhost:3000')
    // mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/out/index.html'))
  }

  buildMenu(mainWindow)
}

// ─── App lifecycle ──────────────────────────────────────────────────────────────

app.whenReady().then(() => {
  registerIpcHandlers()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// ─── Native Menu ────────────────────────────────────────────────────────────────

function buildMenu(win: BrowserWindow) {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: 'NextPress Studio',
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'services' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: 'File',
      submenu: [
        {
          label: 'New Sheet',
          accelerator: 'CmdOrCtrl+N',
          click: () => win.webContents.send('menu:newSheet'),
        },
        { type: 'separator' },
        {
          label: 'Export…',
          accelerator: 'CmdOrCtrl+Shift+E',
          click: () => win.webContents.send('menu:export'),
        },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { type: 'separator' },
        { role: 'front' },
      ],
    },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// ─── IPC Handlers ──────────────────────────────────────────────────────────────

function registerIpcHandlers() {
  // ── Window controls ──
  ipcMain.on('win:minimize', () => BrowserWindow.getFocusedWindow()?.minimize())
  ipcMain.on('win:maximize', () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) return
    win.isMaximized() ? win.unmaximize() : win.maximize()
  })
  ipcMain.on('win:close', () => BrowserWindow.getFocusedWindow()?.close())

  // ── Database operations ──
  ipcMain.handle('db:listGroups', async () => {
    return db.listGroups()
  })

  ipcMain.handle('db:createGroup', async (_e, name: string, icon: string | null) => {
    return db.createGroup(name, icon || '📁')
  })

  ipcMain.handle('db:listSheets', async (_e, groupId: string) => {
    return db.listSheets(groupId)
  })

  ipcMain.handle('db:createSheet', async (_e, groupId: string, title: string) => {
    return db.createSheet(groupId, title)
  })

  ipcMain.handle('db:saveSheet', async (_e, id: string, content: string, title?: string, preview?: string) => {
    return db.saveSheet(id, content, title, preview)
  })

  ipcMain.handle('db:readSheet', async (_e, id: string) => {
    return db.readSheet(id)
  })

  ipcMain.handle('db:deleteSheet', async (_e, id: string) => {
    return db.deleteSheet(id)
  })

  ipcMain.handle('db:deleteGroup', async (_e, id: string) => {
    return db.deleteGroup(id)
  })

  // ── File system operations (to be implemented) ──
  ipcMain.handle('fs:exportPDF', async (_e, html: string, outputPath: string) => {
    return { success: false, error: 'Not yet implemented' }
  })
}
