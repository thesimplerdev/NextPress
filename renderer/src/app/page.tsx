"use client";

import { useEffect } from "react";
import { useStore } from "../lib/store";
import { Sidebar } from "../components/Sidebar";
import { SheetList } from "../components/SheetList";
import { EditorArea } from "../components/EditorArea";
import { CommandPalette } from "../components/CommandPalette";
import { ExportPanel } from "../components/ExportPanel";
import { ShortcutsPanel } from "../components/ShortcutsPanel";
import { PanelLeft, ListTree } from "lucide-react";

export default function StudioPage() {
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const sheetListOpen = useStore((s) => s.sheetListOpen);
  const focusMode = useStore((s) => s.focusMode);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const toggleSheetList = useStore((s) => s.toggleSheetList);
  const toggleExportPanel = useStore((s) => s.toggleExportPanel);
  const isLoaded = useStore((s) => s.isLoaded);
  const loadInitialData = useStore((s) => s.loadInitialData);

  // Overlay states
  const exportPanelOpen = useStore((s) => s.exportPanelOpen);
  const shortcutsOpen = useStore((s) => s.shortcutsOpen);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.electronAPI) return;
    window.electronAPI.onMenuExport(() => toggleExportPanel());
    window.electronAPI.onMenuNewSheet(() => {
      const gId = useStore.getState().activeGroupId;
      if (gId) useStore.getState().createSheet(gId);
    });
  }, [toggleExportPanel]);

  if (!isLoaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-background text-muted-foreground text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center animate-pulse">
            <span className="text-sm font-bold text-primary">N</span>
          </div>
          <span>Loading library…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-background text-foreground select-none overflow-hidden font-sans">
      {/* ═══ Title Bar ═══ */}
      <header
        className="flex h-[48px] items-center border-b border-border bg-background/90 backdrop-blur-xl shrink-0"
        style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
      >
        {/* Traffic lights space (macOS) */}
        <div className="w-[76px] shrink-0" />

        {/* Center: app title */}
        <div className="flex-1 flex items-center justify-center">
          <span className="text-[12px] font-semibold text-muted-foreground/70 tracking-wide">
            NextPress Studio
          </span>
        </div>

        {/* Right: panel toggle buttons */}
        <div
          className="flex items-center gap-1.5 pr-4"
          style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}
        >
          <button
            onClick={toggleSidebar}
            className={`flex items-center justify-center w-7 h-7 rounded-md transition-colors ${
              sidebarOpen
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
            title="Library"
          >
            <PanelLeft className="w-[18px] h-[18px]" />
          </button>
          <button
            onClick={toggleSheetList}
            className={`flex items-center justify-center w-7 h-7 rounded-md transition-colors ${
              sheetListOpen
                ? "bg-accent text-foreground"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
            title="Sheet List"
          >
            <ListTree className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      {/* ═══ Main Workspace ═══ */}
      <div className="flex flex-1 overflow-hidden">
        {sidebarOpen && !focusMode && <Sidebar />}
        {sheetListOpen && !focusMode && <SheetList />}
        <EditorArea />
      </div>

      {/* ═══ Overlays ═══ */}
      {/* Note: CommandPalette is rendered inside EditorArea for editor access */}
      {exportPanelOpen && <ExportPanel />}
      {shortcutsOpen && <ShortcutsPanel />}
    </div>
  );
}
