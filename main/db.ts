import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import { app } from 'electron'

const userDataPath = app.getPath('userData')
const dbPath = path.join(userDataPath, 'nextpress.db')
const notesDir = path.join(userDataPath, 'notes')

// Ensure notes directory exists
if (!fs.existsSync(notesDir)) {
  fs.mkdirSync(notesDir, { recursive: true })
}

const db = new Database(dbPath)
db.pragma('journal_mode = WAL')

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
`)

// ─── Helpers ──────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 9)
}

// ─── Groups Operations ────────────────────────────────────────────────────────

export function listGroups() {
  const stmt = db.prepare('SELECT * FROM groups ORDER BY created_at ASC')
  return stmt.all()
}

export function createGroup(name: string, icon: string) {
  const id = uid()
  const now = Date.now()
  const stmt = db.prepare('INSERT INTO groups (id, name, icon, created_at) VALUES (?, ?, ?, ?)')
  stmt.run(id, name, icon || '📁', now)
  return { id, name, icon: icon || '📁', created_at: now }
}

export function deleteGroup(id: string) {
  // Delete files for all sheets in this group first
  const stmt = db.prepare('SELECT filename FROM sheets WHERE group_id = ?')
  const groupSheets = stmt.all(id) as { filename: string }[]
  for (const sheet of groupSheets) {
    const filepath = path.join(notesDir, sheet.filename)
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath)
  }
  // Deleting the group cascades sheet rows in DB
  const delStmt = db.prepare('DELETE FROM groups WHERE id = ?')
  delStmt.run(id)
  return { success: true }
}

// ─── Sheets Operations ────────────────────────────────────────────────────────

export function listSheets(groupId?: string) {
  if (groupId) {
    const stmt = db.prepare('SELECT * FROM sheets WHERE group_id = ? ORDER BY updated_at DESC')
    return stmt.all(groupId)
  }
  const stmt = db.prepare('SELECT * FROM sheets ORDER BY updated_at DESC')
  return stmt.all()
}

export function createSheet(groupId: string, title: string) {
  const id = uid()
  const now = Date.now()
  const filename = `${id}.md`
  const filepath = path.join(notesDir, filename)
  fs.writeFileSync(filepath, '', 'utf-8')

  const stmt = db.prepare(`
    INSERT INTO sheets (id, group_id, title, preview, filename, created_at, updated_at) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  stmt.run(id, groupId, title || 'Untitled', 'No content yet...', filename, now, now)

  return { id, group_id: groupId, title: title || 'Untitled', preview: 'No content yet...', filename, created_at: now, updated_at: now }
}

export function saveSheet(id: string, content: string, title?: string, preview?: string) {
  const stmt = db.prepare('SELECT filename FROM sheets WHERE id = ?')
  const sheet = stmt.get(id) as { filename: string }
  if (!sheet) throw new Error('Sheet not found')

  const filepath = path.join(notesDir, sheet.filename)
  fs.writeFileSync(filepath, content, 'utf-8')

  const now = Date.now()
  
  if (title !== undefined && preview !== undefined) {
    const updateStmt = db.prepare('UPDATE sheets SET title = ?, preview = ?, updated_at = ? WHERE id = ?')
    updateStmt.run(title, preview, now, id)
  } else {
    const updateStmt = db.prepare('UPDATE sheets SET updated_at = ? WHERE id = ?')
    updateStmt.run(now, id)
  }

  return { success: true }
}

export function readSheet(id: string) {
  const stmt = db.prepare('SELECT filename FROM sheets WHERE id = ?')
  const sheet = stmt.get(id) as { filename: string } | undefined
  if (!sheet) return ''

  const filepath = path.join(notesDir, sheet.filename)
  if (!fs.existsSync(filepath)) return ''
  return fs.readFileSync(filepath, 'utf-8')
}

export function deleteSheet(id: string) {
  const stmt = db.prepare('SELECT filename FROM sheets WHERE id = ?')
  const sheet = stmt.get(id) as { filename: string } | undefined
  if (sheet) {
    const filepath = path.join(notesDir, sheet.filename)
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath)
  }
  
  const delStmt = db.prepare('DELETE FROM sheets WHERE id = ?')
  delStmt.run(id)
  return { success: true }
}
