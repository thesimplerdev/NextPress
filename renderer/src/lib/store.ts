import { create } from 'zustand'

export interface Group {
  id: string
  name: string
  icon: string
  created_at?: number
}

export interface Sheet {
  id: string
  groupId: string
  title: string
  content: string
  preview: string
  created_at?: number
  updated_at: number
  filename?: string
}

interface AppState {
  // ── Data ──
  groups: Group[]
  sheets: Sheet[]
  activeGroupId: string | null
  activeSheetId: string | null

  // ── Panel Visibility ──
  sidebarOpen: boolean
  sheetListOpen: boolean
  outlineOpen: boolean
  isLoaded: boolean

  // ── Editor Modes ──
  focusMode: boolean
  typewriterMode: boolean

  // ── Overlays ──
  commandPaletteOpen: boolean
  exportPanelOpen: boolean
  shortcutsOpen: boolean

  // ── Actions ──
  loadInitialData: () => Promise<void>
  setActiveGroup: (id: string | null) => void
  setActiveSheet: (id: string | null) => Promise<void>
  createGroup: (name: string, icon: string) => Promise<void>
  deleteGroup: (id: string) => Promise<void>
  createSheet: (groupId: string) => Promise<void>
  updateSheet: (id: string, updates: Partial<Sheet>) => Promise<void>
  deleteSheet: (id: string) => Promise<void>

  // ── Toggles ──
  toggleSidebar: () => void
  toggleSheetList: () => void
  toggleOutline: () => void
  toggleFocusMode: () => void
  toggleTypewriterMode: () => void
  toggleCommandPalette: () => void
  toggleExportPanel: () => void
  toggleShortcuts: () => void
  closeAllOverlays: () => void
}

export const useStore = create<AppState>((set, get) => ({
  groups: [],
  sheets: [],
  activeGroupId: null,
  activeSheetId: null,
  sidebarOpen: true,
  sheetListOpen: true,
  outlineOpen: false,
  isLoaded: false,
  focusMode: false,
  typewriterMode: false,
  commandPaletteOpen: false,
  exportPanelOpen: false,
  shortcutsOpen: false,

  // ── Panel Toggles ──
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleSheetList: () => set((s) => ({ sheetListOpen: !s.sheetListOpen })),
  toggleOutline: () => set((s) => ({ outlineOpen: !s.outlineOpen })),

  // ── Editor Mode Toggles ──
  toggleFocusMode: () => set((s) => {
    const entering = !s.focusMode
    return {
      focusMode: entering,
      sidebarOpen: entering ? false : true,
      sheetListOpen: entering ? false : true,
      outlineOpen: false,
    }
  }),
  toggleTypewriterMode: () => set((s) => ({ typewriterMode: !s.typewriterMode })),

  // ── Overlay Toggles ──
  toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen })),
  toggleExportPanel: () => set((s) => ({ exportPanelOpen: !s.exportPanelOpen })),
  toggleShortcuts: () => set((s) => ({ shortcutsOpen: !s.shortcutsOpen })),
  closeAllOverlays: () => set({ commandPaletteOpen: false, exportPanelOpen: false, shortcutsOpen: false }),

  // ── Data Loaders ──
  loadInitialData: async () => {
    if (typeof window === 'undefined' || !window.electronAPI) {
      set({ isLoaded: true })
      return
    }
    const dbGroups = await window.electronAPI.listGroups()
    let initialGroupId = dbGroups.length > 0 ? dbGroups[0].id : null

    let dbSheets: any[] = []
    if (initialGroupId) {
      dbSheets = await window.electronAPI.listSheets(initialGroupId)
    }

    set({
      groups: dbGroups,
      sheets: dbSheets.map((s: any) => ({ ...s, groupId: s.group_id })),
      activeGroupId: initialGroupId,
      activeSheetId: dbSheets.length > 0 ? dbSheets[0].id : null,
      isLoaded: true,
    })

    if (dbSheets.length > 0) {
      await get().setActiveSheet(dbSheets[0].id)
    }
  },

  setActiveGroup: async (id) => {
    if (typeof window === 'undefined' || !window.electronAPI) return
    const dbSheets = await window.electronAPI.listSheets(id || undefined)
    const sheetsFormatted = dbSheets.map((s: any) => ({ ...s, groupId: s.group_id }))
    set({
      sheets: sheetsFormatted,
      activeGroupId: id,
      activeSheetId: dbSheets.length > 0 ? dbSheets[0].id : null,
    })
    if (dbSheets.length > 0) {
      await get().setActiveSheet(dbSheets[0].id)
    }
  },

  setActiveSheet: async (id) => {
    set({ activeSheetId: id })
    if (id && typeof window !== 'undefined' && window.electronAPI) {
      const content = await window.electronAPI.readSheet(id)
      set((state) => ({
        sheets: state.sheets.map((s) => (s.id === id ? { ...s, content } : s)),
      }))
    }
  },

  createGroup: async (name, icon) => {
    if (typeof window === 'undefined' || !window.electronAPI) return
    const newGroup = await window.electronAPI.createGroup(name, icon)
    set((state) => ({
      groups: [...state.groups, newGroup],
      activeGroupId: newGroup.id,
      sheets: [],
      activeSheetId: null,
    }))
  },

  deleteGroup: async (id) => {
    if (typeof window === 'undefined' || !window.electronAPI) return
    await window.electronAPI.deleteGroup(id)
    set((state) => {
      const remaining = state.groups.filter((g) => g.id !== id)
      const wasActive = state.activeGroupId === id
      return {
        groups: remaining,
        activeGroupId: wasActive ? (remaining[0]?.id || null) : state.activeGroupId,
        sheets: wasActive ? [] : state.sheets,
        activeSheetId: wasActive ? null : state.activeSheetId,
      }
    })
  },

  createSheet: async (groupId) => {
    if (typeof window === 'undefined' || !window.electronAPI) return
    const newSheet = await window.electronAPI.createSheet(groupId, 'Untitled')
    set((state) => ({
      sheets: [{ ...newSheet, groupId: newSheet.group_id, content: '' }, ...state.sheets],
      activeSheetId: newSheet.id,
    }))
  },

  updateSheet: async (id, updates) => {
    set((state) => ({
      sheets: state.sheets.map((s) =>
        s.id === id ? { ...s, ...updates, updated_at: Date.now() } : s
      ),
    }))

    if (typeof window !== 'undefined' && window.electronAPI) {
      await window.electronAPI.saveSheet(id, updates.content ?? '', updates.title, updates.preview)
    }
  },

  deleteSheet: async (id) => {
    if (typeof window === 'undefined' || !window.electronAPI) return
    await window.electronAPI.deleteSheet(id)
    set((state) => {
      const remaining = state.sheets.filter((s) => s.id !== id)
      return {
        sheets: remaining,
        activeSheetId: state.activeSheetId === id ? remaining[0]?.id || null : state.activeSheetId,
      }
    })
  },
}))
