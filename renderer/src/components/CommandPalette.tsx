import { useState, useEffect, useRef } from "react";
import { useStore } from "../lib/store";
import {
  Search, Bold, Italic, Underline, Strikethrough, Highlighter,
  Heading1, Heading2, Heading3,
  List, ListOrdered, ListTodo, Quote, Code, Code2,
  Link, Minus, Maximize, Type as TypeIcon,
  FileDown, PanelLeft, ListTree, PanelRightOpen,
  FileText, Trash2, PlusSquare,
} from "lucide-react";

interface CmdItem {
  id: string;
  label: string;
  shortcut?: string;
  icon: any;
  section: string;
  action: () => void;
}

export function CommandPalette({ editor }: { editor: any }) {
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const toggleCommandPalette = useStore((s) => s.toggleCommandPalette);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const toggleSheetList = useStore((s) => s.toggleSheetList);
  const toggleOutline = useStore((s) => s.toggleOutline);
  const toggleFocusMode = useStore((s) => s.toggleFocusMode);
  const toggleTypewriterMode = useStore((s) => s.toggleTypewriterMode);
  const toggleExportPanel = useStore((s) => s.toggleExportPanel);
  const activeGroupId = useStore((s) => s.activeGroupId);
  const createSheet = useStore((s) => s.createSheet);

  const close = () => {
    setQuery("");
    setSelectedIdx(0);
    toggleCommandPalette();
  };

  const commands: CmdItem[] = [
    // ── Formatting ──
    { id: "bold", label: "Bold", shortcut: "⌘B", icon: Bold, section: "Formatting", action: () => editor?.chain().focus().toggleBold().run() },
    { id: "italic", label: "Italic", shortcut: "⌘I", icon: Italic, section: "Formatting", action: () => editor?.chain().focus().toggleItalic().run() },
    { id: "underline", label: "Underline", shortcut: "⌘U", icon: Underline, section: "Formatting", action: () => editor?.chain().focus().toggleUnderline().run() },
    { id: "strike", label: "Strikethrough", icon: Strikethrough, section: "Formatting", action: () => editor?.chain().focus().toggleStrike().run() },
    { id: "highlight", label: "Highlight", icon: Highlighter, section: "Formatting", action: () => editor?.chain().focus().toggleHighlight().run() },
    { id: "code", label: "Inline Code", shortcut: "⌘E", icon: Code, section: "Formatting", action: () => editor?.chain().focus().toggleCode().run() },

    // ── Block ──
    { id: "h1", label: "Heading 1", shortcut: "⌘⌥1", icon: Heading1, section: "Block", action: () => editor?.chain().focus().toggleHeading({ level: 1 }).run() },
    { id: "h2", label: "Heading 2", shortcut: "⌘⌥2", icon: Heading2, section: "Block", action: () => editor?.chain().focus().toggleHeading({ level: 2 }).run() },
    { id: "h3", label: "Heading 3", shortcut: "⌘⌥3", icon: Heading3, section: "Block", action: () => editor?.chain().focus().toggleHeading({ level: 3 }).run() },
    { id: "bullet", label: "Bullet List", icon: List, section: "Block", action: () => editor?.chain().focus().toggleBulletList().run() },
    { id: "ordered", label: "Ordered List", icon: ListOrdered, section: "Block", action: () => editor?.chain().focus().toggleOrderedList().run() },
    { id: "task", label: "Task List", icon: ListTodo, section: "Block", action: () => editor?.chain().focus().toggleTaskList().run() },
    { id: "quote", label: "Blockquote", icon: Quote, section: "Block", action: () => editor?.chain().focus().toggleBlockquote().run() },
    { id: "codeblock", label: "Code Block", icon: Code2, section: "Block", action: () => editor?.chain().focus().toggleCodeBlock().run() },
    { id: "hr", label: "Horizontal Rule", icon: Minus, section: "Block", action: () => editor?.chain().focus().setHorizontalRule().run() },

    // ── View ──
    { id: "sidebar", label: "Library Panel", shortcut: "⌘\\", icon: PanelLeft, section: "View", action: toggleSidebar },
    { id: "sheetlist", label: "Sheet List", icon: ListTree, section: "View", action: toggleSheetList },
    { id: "outline", label: "Document Outline", shortcut: "⌘⇧O", icon: PanelRightOpen, section: "View", action: toggleOutline },
    { id: "focus", label: "Focus Mode", shortcut: "⌘⇧F", icon: Maximize, section: "View", action: toggleFocusMode },
    { id: "typewriter", label: "Typewriter Mode", shortcut: "⌘⇧T", icon: TypeIcon, section: "View", action: toggleTypewriterMode },

    // ── Actions ──
    { id: "newsheet", label: "New Sheet", icon: PlusSquare, section: "Actions", action: () => activeGroupId && createSheet(activeGroupId) },
    { id: "export", label: "Export", shortcut: "⌘⇧E", icon: FileDown, section: "Actions", action: toggleExportPanel },
  ];

  const filtered = query
    ? commands.filter(
        (c) =>
          c.label.toLowerCase().includes(query.toLowerCase()) ||
          c.section.toLowerCase().includes(query.toLowerCase())
      )
    : commands;

  // Group by section
  const sections = filtered.reduce<Record<string, CmdItem[]>>((acc, cmd) => {
    if (!acc[cmd.section]) acc[cmd.section] = [];
    acc[cmd.section].push(cmd);
    return acc;
  }, {});

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  // Scroll selected item into view
  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${selectedIdx}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [selectedIdx]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[selectedIdx]) {
        filtered[selectedIdx].action();
        close();
      }
    } else if (e.key === "Escape") {
      close();
    }
  };

  let flatIdx = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[18vh] bg-background/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="w-[480px] max-h-[420px] bg-popover border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 slide-in-from-top-2 duration-200">
        {/* Search input */}
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search commands…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />
        </div>

        {/* Command list */}
        <div ref={listRef} className="flex-1 overflow-y-auto py-1.5">
          {filtered.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No results found
            </p>
          )}
          {Object.entries(sections).map(([section, items]) => (
            <div key={section}>
              <div className="px-4 pt-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">
                {section}
              </div>
              {items.map((cmd) => {
                const idx = filtered.indexOf(cmd);
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={cmd.id}
                    data-idx={idx}
                    onClick={() => {
                      cmd.action();
                      close();
                    }}
                    onMouseEnter={() => setSelectedIdx(idx)}
                    className={`flex items-center gap-3 w-full px-4 py-2 text-left transition-colors ${
                      isSelected ? "bg-accent text-accent-foreground" : "text-foreground/80"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 flex items-center justify-center rounded-md border shrink-0 ${
                        isSelected
                          ? "bg-primary/10 border-primary/20 text-primary"
                          : "bg-muted/50 border-border text-muted-foreground"
                      }`}
                    >
                      <cmd.icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="flex-1 text-sm">{cmd.label}</span>
                    {cmd.shortcut && (
                      <span className="text-[11px] text-muted-foreground font-mono">
                        {cmd.shortcut}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer hints */}
        <div className="flex items-center gap-3 px-4 py-2 border-t border-border text-[10px] text-muted-foreground">
          <span>
            <kbd className="px-1 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">↑↓</kbd> Navigate
          </span>
          <span>
            <kbd className="px-1 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">↵</kbd> Run
          </span>
          <span>
            <kbd className="px-1 py-0.5 rounded bg-muted border border-border font-mono text-[10px]">esc</kbd> Close
          </span>
        </div>
      </div>
    </div>
  );
}
