import { useStore } from "../lib/store";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

function GroupStackIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="3.5" width="8.5" height="10" rx="1.2" fill="currentColor" opacity="0.2" />
      <rect x="2.5" y="2.5" width="8.5" height="10" rx="1.2" fill="currentColor" opacity="0.45" />
      <rect x="1" y="1.5" width="8.5" height="10" rx="1.5" fill="currentColor" />
      <rect x="2.8" y="4.2" width="5" height="0.8" rx="0.4" fill="white" opacity="0.65" />
      <rect x="2.8" y="6.2" width="5" height="0.8" rx="0.4" fill="white" opacity="0.65" />
      <rect x="2.8" y="8.2" width="3.2" height="0.8" rx="0.4" fill="white" opacity="0.65" />
    </svg>
  );
}

export function Sidebar() {
  const groups = useStore((s) => s.groups);
  const activeGroupId = useStore((s) => s.activeGroupId);
  const setActiveGroup = useStore((s) => s.setActiveGroup);
  const deleteGroup = useStore((s) => s.deleteGroup);
  const sheets = useStore((s) => s.sheets);

  const [isCreating, setIsCreating] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupIcon, setNewGroupIcon] = useState("📁");
  const [hoveredGroupId, setHoveredGroupId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleDeleteGroup = (id: string) => {
    setConfirmDeleteId(id);
  };

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGroupName.trim()) {
      useStore.getState().createGroup(newGroupName.trim(), newGroupIcon.trim());
      setIsCreating(false);
      setNewGroupName("");
      setNewGroupIcon("📁");
    }
  };

  return (
    <>
      <aside className="w-[200px] shrink-0 border-r border-border bg-sidebar flex flex-col">
        <div className="px-3 pt-3 pb-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Library
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 space-y-0.5">
          {groups.map((group) => {
            const count = sheets.filter((s) => s.groupId === group.id).length;
            const active = activeGroupId === group.id;
            const hovered = hoveredGroupId === group.id;

            return (
              <div
                key={group.id}
                className="relative flex items-center group/row"
                onMouseEnter={() => setHoveredGroupId(group.id)}
                onMouseLeave={() => setHoveredGroupId(null)}
              >
                <button
                  onClick={() => setActiveGroup(group.id)}
                  className={`flex items-center gap-2 flex-1 min-w-0 px-2 py-1.5 rounded-md text-xs transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground font-medium"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  }`}
                >
                  <GroupStackIcon />
                  <span className="flex-1 text-left truncate">{group.name}</span>
                  <span className={`text-[10px] rounded-full px-1.5 min-w-[18px] text-center leading-[18px] shrink-0 ${
                    hovered ? "opacity-0" : ""
                  } ${active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-sidebar-border text-muted-foreground"}`}>
                    {count}
                  </span>
                </button>
                {hovered && (
                  <button
                    onClick={() => handleDeleteGroup(group.id)}
                    className={`absolute right-1 flex items-center justify-center w-5 h-5 rounded transition-colors shrink-0 ${
                      active ? "text-primary-foreground/70 hover:text-primary-foreground" : "text-muted-foreground hover:text-destructive"
                    }`}
                    title="Delete group"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </nav>
        <div className="p-2 border-t border-sidebar-border">
          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-xs text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Group
          </button>
        </div>
      </aside>

      {/* Delete Group Confirmation */}
      {confirmDeleteId && (() => {
        const group = groups.find((g) => g.id === confirmDeleteId);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="bg-card w-[300px] rounded-xl border border-border shadow-lg p-4 animate-in zoom-in-95 fade-in duration-200">
              <h3 className="text-sm font-semibold mb-1">Delete "{group?.name}"?</h3>
              <p className="text-xs text-muted-foreground mb-4">
                This will permanently delete the group and all its sheets.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { deleteGroup(confirmDeleteId); setConfirmDeleteId(null); }}
                  className="px-3 py-1.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-md transition-opacity hover:opacity-90"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* New Group Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="bg-card w-[320px] rounded-xl border border-border shadow-lg p-4 animate-in zoom-in-95 fade-in duration-200">
            <h3 className="text-sm font-semibold mb-3">Create New Group</h3>
            <form onSubmit={handleCreateGroup} className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGroupIcon}
                  onChange={(e) => setNewGroupIcon(e.target.value)}
                  className="w-10 h-8 rounded-md border border-input bg-transparent px-2 text-center text-sm outline-none focus:ring-1 focus:ring-ring"
                  maxLength={2}
                  placeholder="📁"
                />
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="flex-1 h-8 rounded-md border border-input bg-transparent px-2.5 text-sm outline-none focus:ring-1 focus:ring-ring"
                  placeholder="Group Name"
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newGroupName.trim()}
                  className="px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md disabled:opacity-50 transition-opacity"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
