"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listGroups = listGroups;
exports.createGroup = createGroup;
exports.deleteGroup = deleteGroup;
exports.listSheets = listSheets;
exports.createSheet = createSheet;
exports.saveSheet = saveSheet;
exports.readSheet = readSheet;
exports.deleteSheet = deleteSheet;
const better_sqlite3_1 = __importDefault(require("better-sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const electron_1 = require("electron");
const userDataPath = electron_1.app.getPath('userData');
const dbPath = path_1.default.join(userDataPath, 'nextpress.db');
const notesDir = path_1.default.join(userDataPath, 'notes');
// Ensure notes directory exists
if (!fs_1.default.existsSync(notesDir)) {
    fs_1.default.mkdirSync(notesDir, { recursive: true });
}
const db = new better_sqlite3_1.default(dbPath);
db.pragma('journal_mode = WAL');
// ─── Schema Setup ─────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    created_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS sheets (
    id TEXT PRIMARY KEY,
    group_id TEXT NOT NULL,
    title TEXT NOT NULL,
    preview TEXT,
    filename TEXT NOT NULL,
    created_at INTEGER,
    updated_at INTEGER,
    FOREIGN KEY(group_id) REFERENCES groups(id) ON DELETE CASCADE
  );
`);
// ─── Helpers ──────────────────────────────────────────────────────────────────
function uid() {
    return Math.random().toString(36).slice(2, 9);
}
// ─── Groups Operations ────────────────────────────────────────────────────────
function listGroups() {
    const stmt = db.prepare('SELECT * FROM groups ORDER BY created_at ASC');
    return stmt.all();
}
function createGroup(name, icon) {
    const id = uid();
    const now = Date.now();
    const stmt = db.prepare('INSERT INTO groups (id, name, icon, created_at) VALUES (?, ?, ?, ?)');
    stmt.run(id, name, icon || '📁', now);
    return { id, name, icon: icon || '📁', created_at: now };
}
function deleteGroup(id) {
    // Delete files for all sheets in this group first
    const stmt = db.prepare('SELECT filename FROM sheets WHERE group_id = ?');
    const groupSheets = stmt.all(id);
    for (const sheet of groupSheets) {
        const filepath = path_1.default.join(notesDir, sheet.filename);
        if (fs_1.default.existsSync(filepath))
            fs_1.default.unlinkSync(filepath);
    }
    // Deleting the group cascades sheet rows in DB
    const delStmt = db.prepare('DELETE FROM groups WHERE id = ?');
    delStmt.run(id);
    return { success: true };
}
// ─── Sheets Operations ────────────────────────────────────────────────────────
function listSheets(groupId) {
    if (groupId) {
        const stmt = db.prepare('SELECT * FROM sheets WHERE group_id = ? ORDER BY updated_at DESC');
        return stmt.all(groupId);
    }
    const stmt = db.prepare('SELECT * FROM sheets ORDER BY updated_at DESC');
    return stmt.all();
}
function createSheet(groupId, title) {
    const id = uid();
    const now = Date.now();
    const filename = `${id}.md`;
    const filepath = path_1.default.join(notesDir, filename);
    fs_1.default.writeFileSync(filepath, '', 'utf-8');
    const stmt = db.prepare(`
    INSERT INTO sheets (id, group_id, title, preview, filename, created_at, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
    stmt.run(id, groupId, title || 'Untitled', 'No content yet...', filename, now, now);
    return { id, group_id: groupId, title: title || 'Untitled', preview: 'No content yet...', filename, created_at: now, updated_at: now };
}
function saveSheet(id, content, title, preview) {
    const stmt = db.prepare('SELECT filename FROM sheets WHERE id = ?');
    const sheet = stmt.get(id);
    if (!sheet)
        throw new Error('Sheet not found');
    const filepath = path_1.default.join(notesDir, sheet.filename);
    fs_1.default.writeFileSync(filepath, content, 'utf-8');
    const now = Date.now();
    if (title !== undefined && preview !== undefined) {
        const updateStmt = db.prepare('UPDATE sheets SET title = ?, preview = ?, updated_at = ? WHERE id = ?');
        updateStmt.run(title, preview, now, id);
    }
    else {
        const updateStmt = db.prepare('UPDATE sheets SET updated_at = ? WHERE id = ?');
        updateStmt.run(now, id);
    }
    return { success: true };
}
function readSheet(id) {
    const stmt = db.prepare('SELECT filename FROM sheets WHERE id = ?');
    const sheet = stmt.get(id);
    if (!sheet)
        return '';
    const filepath = path_1.default.join(notesDir, sheet.filename);
    if (!fs_1.default.existsSync(filepath))
        return '';
    return fs_1.default.readFileSync(filepath, 'utf-8');
}
function deleteSheet(id) {
    const stmt = db.prepare('SELECT filename FROM sheets WHERE id = ?');
    const sheet = stmt.get(id);
    if (sheet) {
        const filepath = path_1.default.join(notesDir, sheet.filename);
        if (fs_1.default.existsSync(filepath))
            fs_1.default.unlinkSync(filepath);
    }
    const delStmt = db.prepare('DELETE FROM sheets WHERE id = ?');
    delStmt.run(id);
    return { success: true };
}
//# sourceMappingURL=db.js.map