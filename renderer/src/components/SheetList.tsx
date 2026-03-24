import { useStore } from "../lib/store";
import { PlusSquare, Trash2 } from "lucide-react";
import { useState } from "react";

export function SheetList() {
  const activeGroupId = useStore((s) => s.activeGroupId);
  const activeGroup = useStore((s) => s.groups.find((g) => g.id === activeGroupId));
  const allSheets = useStore((s) => s.sheets);
  const sheets = allSheets.filter((sheet) => sheet.groupId === activeGroupId);
  const activeSheetId = useStore((s) => s.activeSheetId);
  const setActiveSheet = useStore((s) => s.setActiveSheet);
  const createSheet = useStore((s) => s.createSheet);
  const deleteSheet = useStore((s) => s.deleteSheet);
  const [hoveredSheetId, setHoveredSheetId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  if (!activeGroup) {
    return (
      <aside className="w-[260px] shrink-0 border-r border-border bg-card flex flex-col items-center justify-center text-muted-foreground text-xs">
        Select a group
      </aside>
    );
  }

  return (
    <aside className="w-[260px] shrink-0 border-r border-border bg-card flex flex-col">
      <div className="flex items-center justify-between px-3 h-[44px] shrink-0 border-b border-border">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground truncate">
          <span>{activeGroup.icon}</span>
          <span className="truncate">{activeGroup.name}</span>
        </div>
        <button
          onClick={() => createSheet(activeGroup.id)}
          className="flex items-center justify-center w-6 h-6 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors shrink-0"
          title="New sheet"
        >
          <PlusSquare className="w-4 h-4" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {sheets.length === 0 ? (
          <div className="p-6 text-center text-xs text-muted-foreground">
            No sheets yet. Create one!
          </div>
        ) : (
          <div className="py-1">
            {sheets.map((sheet) => {
              const active = activeSheetId === sheet.id;
              const hovered = hoveredSheetId === sheet.id;
              const date = new Date(sheet.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });

              return (
                <div
                  key={sheet.id}
                  onClick={() => setActiveSheet(sheet.id)}
                  onMouseEnter={() => setHoveredSheetId(sheet.id)}
                  onMouseLeave={() => setHoveredSheetId(null)}
                  className={`relative flex flex-col gap-1 px-3 py-2.5 cursor-pointer border-l-[3px] transition-colors border-b border-border/40 last:border-b-0 ${
                    active
                      ? "bg-accent border-l-primary"
                      : "border-l-transparent hover:bg-accent/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className={`text-xs font-semibold truncate ${active ? "text-foreground" : "text-foreground/90"}`}>
                      {sheet.title}
                    </span>
                    {hovered && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(sheet.id); }}
                        className="flex items-center justify-center w-4 h-4 rounded text-muted-foreground hover:text-destructive transition-colors shrink-0 mt-0.5"
                        title="Delete sheet"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-muted-foreground/80">
                    <span>{date}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                    {sheet.preview}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Sheet Confirmation */}
      {confirmDeleteId && (() => {
        const sheet = sheets.find((s) => s.id === confirmDeleteId);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="bg-card w-[300px] rounded-xl border border-border shadow-lg p-4 animate-in zoom-in-95 fade-in duration-200">
              <h3 className="text-sm font-semibold mb-1">Delete "{sheet?.title}"?</h3>
              <p className="text-xs text-muted-foreground mb-4">
                This sheet will be permanently deleted.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { deleteSheet(confirmDeleteId); setConfirmDeleteId(null); }}
                  className="px-3 py-1.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-md transition-opacity hover:opacity-90"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </aside>
  );
}
