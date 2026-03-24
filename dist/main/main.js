"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const db = __importStar(require("./db"));
const isDev = process.env.ELECTRON_IS_DEV === '1';
let mainWindow = null;
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 820,
        minHeight: 600,
        title: 'NextPress Studio',
        titleBarStyle: 'hiddenInset',
        trafficLightPosition: { x: 14, y: 14 },
        icon: path_1.default.join(__dirname, '../../assets/icon.png'),
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        backgroundColor: '#09090b',
        show: false,
    });
    mainWindow.once('ready-to-show', () => mainWindow?.show());
    if (isDev) {
        mainWindow.loadURL('http://localhost:3000');
        // mainWindow.webContents.openDevTools({ mode: 'detach' })
    }
    else {
        mainWindow.loadFile(path_1.default.join(__dirname, '../renderer/out/index.html'));
    }
    buildMenu(mainWindow);
}
// ─── App lifecycle ──────────────────────────────────────────────────────────────
electron_1.app.whenReady().then(() => {
    registerIpcHandlers();
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0)
            createWindow();
    });
});
// ─── Native Menu ────────────────────────────────────────────────────────────────
function buildMenu(win) {
    const template = [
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
    ];
    electron_1.Menu.setApplicationMenu(electron_1.Menu.buildFromTemplate(template));
}
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin')
        electron_1.app.quit();
});
// ─── IPC Handlers ──────────────────────────────────────────────────────────────
function registerIpcHandlers() {
    // ── Window controls ──
    electron_1.ipcMain.on('win:minimize', () => electron_1.BrowserWindow.getFocusedWindow()?.minimize());
    electron_1.ipcMain.on('win:maximize', () => {
        const win = electron_1.BrowserWindow.getFocusedWindow();
        if (!win)
            return;
        win.isMaximized() ? win.unmaximize() : win.maximize();
    });
    electron_1.ipcMain.on('win:close', () => electron_1.BrowserWindow.getFocusedWindow()?.close());
    // ── Database operations ──
    electron_1.ipcMain.handle('db:listGroups', async () => {
        return db.listGroups();
    });
    electron_1.ipcMain.handle('db:createGroup', async (_e, name, icon) => {
        return db.createGroup(name, icon || '📁');
    });
    electron_1.ipcMain.handle('db:listSheets', async (_e, groupId) => {
        return db.listSheets(groupId);
    });
    electron_1.ipcMain.handle('db:createSheet', async (_e, groupId, title) => {
        return db.createSheet(groupId, title);
    });
    electron_1.ipcMain.handle('db:saveSheet', async (_e, id, content, title, preview) => {
        return db.saveSheet(id, content, title, preview);
    });
    electron_1.ipcMain.handle('db:readSheet', async (_e, id) => {
        return db.readSheet(id);
    });
    electron_1.ipcMain.handle('db:deleteSheet', async (_e, id) => {
        return db.deleteSheet(id);
    });
    electron_1.ipcMain.handle('db:deleteGroup', async (_e, id) => {
        return db.deleteGroup(id);
    });
    // ── File system operations (to be implemented) ──
    electron_1.ipcMain.handle('fs:exportPDF', async (_e, html, outputPath) => {
        return { success: false, error: 'Not yet implemented' };
    });
}
//# sourceMappingURL=main.js.map