import { useStore } from "../lib/store";
import { X } from "lucide-react";

const SHORTCUT_GROUPS = [
  {
    title: "Formatting",
    shortcuts: [
      { label: "Bold", keys: "⌘ B" },
      { label: "Italic", keys: "⌘ I" },
      { label: "Underline", keys: "⌘ U" },
      { label: "Strikethrough", keys: "⌘ ⇧ X" },
      { label: "Inline Code", keys: "⌘ E" },
    ],
  },
  {
    title: "Headings",
    shortcuts: [
      { label: "Heading 1", keys: "⌘ ⌥ 1" },
      { label: "Heading 2", keys: "⌘ ⌥ 2" },
      { label: "Heading 3", keys: "⌘ ⌥ 3" },
    ],
  },
  {
    title: "General",
    shortcuts: [
      { label: "Command Palette", keys: "⌘ P" },
      { label: "Export", keys: "⌘ ⇧ E" },
      { label: "Focus Mode", keys: "⌘ ⇧ F" },
      { label: "Typewriter Mode", keys: "⌘ ⇧ T" },
      { label: "Document Outline", keys: "⌘ ⇧ O" },
      { label: "Undo", keys: "⌘ Z" },
      { label: "Redo", keys: "⌘ ⇧ Z" },
    ],
  },
];

export function ShortcutsPanel() {
  const toggleShortcuts = useStore((s) => s.toggleShortcuts);

  return (
    <div className="fixed bottom-12 right-4 z-40 w-[260px] bg-popover border border-border rounded-xl shadow-2xl animate-in slide-in-from-bottom-2 fade-in duration-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
        <span className="text-xs font-semibold text-foreground">
          Keyboard Shortcuts
        </span>
        <button
          onClick={toggleShortcuts}
          className="p-0.5 rounded text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="px-4 py-3 max-h-[50vh] overflow-y-auto space-y-3">
        {SHORTCUT_GROUPS.map((group) => (
          <div key={group.title}>
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 mb-1.5">
              {group.title}
            </h4>
            {group.shortcuts.map((sc) => (
              <div
                key={sc.label}
                className="flex items-center justify-between py-1"
              >
                <span className="text-xs text-foreground/80">{sc.label}</span>
                <kbd className="px-1.5 py-0.5 rounded bg-muted border border-border text-[10px] font-mono text-muted-foreground">
                  {sc.keys}
                </kbd>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
