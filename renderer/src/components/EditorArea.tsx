import { useEffect, useRef, useCallback, useMemo } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Typography from "@tiptap/extension-typography";
import CharacterCount from "@tiptap/extension-character-count";
import TextAlign from "@tiptap/extension-text-align";
import { CommandPalette } from "./CommandPalette";
import { ShortcutsPanel } from "./ShortcutsPanel";
import { useStore } from "../lib/store";
import {
  FileEdit, Bold, Italic, Strikethrough, Underline as UnderlineIcon,
  Heading1, Heading2, Heading3,
  List, ListOrdered, ListTodo, Quote, Code, Code2,
  Link as LinkIcon, Highlighter, Minus,
  AlignLeft, AlignCenter, AlignRight,
  RotateCcw, RotateCw,
  Maximize, Type as TypeIcon, FileDown, Command, Keyboard, PanelRightOpen,
} from "lucide-react";

export function EditorArea() {
  const activeSheetId = useStore((s) => s.activeSheetId);
  const sheet = useStore((s) => s.sheets.find((sh) => sh.id === activeSheetId));
  const activeGroupId = useStore((s) => s.activeGroupId);
  const createSheet = useStore((s) => s.createSheet);
  const typewriterMode = useStore((s) => s.typewriterMode);
  const focusMode = useStore((s) => s.focusMode);
  const toggleTypewriterMode = useStore((s) => s.toggleTypewriterMode);
  const toggleFocusMode = useStore((s) => s.toggleFocusMode);
  const toggleExportPanel = useStore((s) => s.toggleExportPanel);
  const toggleCommandPalette = useStore((s) => s.toggleCommandPalette);
  const toggleShortcuts = useStore((s) => s.toggleShortcuts);
  const toggleOutline = useStore((s) => s.toggleOutline);
  const outlineOpen = useStore((s) => s.outlineOpen);
  const commandPaletteOpen = useStore((s) => s.commandPaletteOpen);
  const shortcutsOpen = useStore((s) => s.shortcutsOpen);

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Placeholder.configure({
        placeholder: "Start writing…",
      }),
      Highlight.configure({ multicolor: false }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: "editor-link" },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Typography, // Smart quotes, dashes etc.
      CharacterCount,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: sheet?.content || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert sm:prose-base lg:prose-lg xl:prose-xl mx-auto focus:outline-none max-w-none w-full min-h-[500px]",
      },
    },
    onUpdate: ({ editor }) => {
      if (!sheet) return;

      const html = editor.getHTML();
      const text = editor.getText();
      const title = text.split("\n")[0]?.substring(0, 50) || "Untitled";
      const preview =
        text.split("\n").slice(1).join(" ").substring(0, 100) ||
        "No content yet...";

      // Update UI immediately
      useStore.setState((state) => ({
        sheets: state.sheets.map((s) =>
          s.id === sheet.id ? { ...s, content: html, title, preview } : s
        ),
      }));

      // Debounce disk save
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        if (typeof window !== "undefined" && window.electronAPI) {
          window.electronAPI.saveSheet(sheet.id, html, title, preview);
        }
      }, 500);
    },
  });

  // Sync editor content when switching sheets
  useEffect(() => {
    if (editor && sheet && editor.getHTML() !== sheet.content) {
      editor.commands.setContent(sheet.content, false);
    }
  }, [activeSheetId, sheet, editor]);

  // ── Link insertion helper ──
  const setLink = useCallback(() => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL:", previousUrl || "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    }
  }, [editor]);

  // ── Global keyboard shortcuts ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === "p") {
        e.preventDefault();
        toggleCommandPalette();
      }
      if (mod && e.shiftKey && e.key === "f") {
        e.preventDefault();
        toggleFocusMode();
      }
      if (mod && e.shiftKey && e.key === "t") {
        e.preventDefault();
        toggleTypewriterMode();
      }
      if (mod && e.shiftKey && e.key === "e") {
        e.preventDefault();
        toggleExportPanel();
      }
      if (mod && e.shiftKey && e.key === "o") {
        e.preventDefault();
        toggleOutline();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [toggleCommandPalette, toggleFocusMode, toggleTypewriterMode, toggleExportPanel, toggleOutline]);

  // ── Character/word counts ──
  const charCount = editor?.storage.characterCount.characters() ?? 0;
  const wordCount = editor?.storage.characterCount.words() ?? 0;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  // ── Document headings for outline ──
  const headings = useMemo(() => {
    if (!editor) return [];
    const items: { level: number; text: string; pos: number }[] = [];
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === "heading") {
        items.push({
          level: node.attrs.level,
          text: node.textContent,
          pos,
        });
      }
    });
    return items;
  }, [editor, sheet?.content]);

  // ── Empty state ──
  if (!sheet) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center bg-card text-muted-foreground">
        <FileEdit className="w-12 h-12 mb-4 opacity-20" />
        <p className="text-sm">No sheet selected</p>
        <button
          onClick={() => activeGroupId && createSheet(activeGroupId)}
          disabled={!activeGroupId}
          className="mt-4 px-4 py-2 border border-border rounded-md text-sm hover:bg-accent disabled:opacity-50 transition-colors"
        >
          New Sheet
        </button>
      </main>
    );
  }

  // ── Toolbar Button ──
  const TB = ({
    onClick,
    isActive,
    icon: Icon,
    title,
    className: extraCls,
  }: {
    onClick: () => void;
    isActive?: boolean;
    icon: any;
    title: string;
    className?: string;
  }) => (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded-md transition-colors ${
        isActive
          ? "bg-primary/15 text-foreground"
          : "text-muted-foreground hover:bg-accent hover:text-foreground"
      } ${extraCls ?? ""}`}
    >
      <Icon className="w-4 h-4" />
    </button>
  );

  const Divider = () => <div className="w-px h-5 bg-border mx-1" />;

  return (
    <main className="flex-1 min-w-0 flex flex-col bg-card overflow-hidden relative">
      {/* ═══ Formatting Toolbar ═══ */}
      {editor && (
        <div className="shrink-0 flex flex-wrap items-center justify-center gap-0.5 p-2 bg-background/80 backdrop-blur-md border-b border-border shadow-sm mx-6 mt-3 rounded-xl border z-10 relative">
          {/* Text formatting */}
          <TB onClick={() => editor.chain().focus().toggleBold().run()} isActive={editor.isActive("bold")} icon={Bold} title="Bold (⌘B)" />
          <TB onClick={() => editor.chain().focus().toggleItalic().run()} isActive={editor.isActive("italic")} icon={Italic} title="Italic (⌘I)" />
          <TB onClick={() => editor.chain().focus().toggleUnderline().run()} isActive={editor.isActive("underline")} icon={UnderlineIcon} title="Underline (⌘U)" />
          <TB onClick={() => editor.chain().focus().toggleStrike().run()} isActive={editor.isActive("strike")} icon={Strikethrough} title="Strikethrough" />
          <TB onClick={() => editor.chain().focus().toggleHighlight().run()} isActive={editor.isActive("highlight")} icon={Highlighter} title="Highlight" />

          <Divider />

          {/* Headings */}
          <TB onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} isActive={editor.isActive("heading", { level: 1 })} icon={Heading1} title="Heading 1 (⌘⌥1)" />
          <TB onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} isActive={editor.isActive("heading", { level: 2 })} icon={Heading2} title="Heading 2 (⌘⌥2)" />
          <TB onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} isActive={editor.isActive("heading", { level: 3 })} icon={Heading3} title="Heading 3 (⌘⌥3)" />

          <Divider />

          {/* Lists & blocks */}
          <TB onClick={() => editor.chain().focus().toggleBulletList().run()} isActive={editor.isActive("bulletList")} icon={List} title="Bullet List" />
          <TB onClick={() => editor.chain().focus().toggleOrderedList().run()} isActive={editor.isActive("orderedList")} icon={ListOrdered} title="Ordered List" />
          <TB onClick={() => editor.chain().focus().toggleTaskList().run()} isActive={editor.isActive("taskList")} icon={ListTodo} title="Task List" />
          <TB onClick={() => editor.chain().focus().toggleBlockquote().run()} isActive={editor.isActive("blockquote")} icon={Quote} title="Blockquote" />
          <TB onClick={() => editor.chain().focus().toggleCode().run()} isActive={editor.isActive("code")} icon={Code} title="Inline Code" />
          <TB onClick={() => editor.chain().focus().toggleCodeBlock().run()} isActive={editor.isActive("codeBlock")} icon={Code2} title="Code Block" />

          <Divider />

          {/* Inline elements */}
          <TB onClick={setLink} isActive={editor.isActive("link")} icon={LinkIcon} title="Link (⌘K)" />
          <TB onClick={() => editor.chain().focus().setHorizontalRule().run()} isActive={false} icon={Minus} title="Horizontal Rule" />

          <Divider />

          {/* Alignment */}
          <TB onClick={() => editor.chain().focus().setTextAlign("left").run()} isActive={editor.isActive({ textAlign: "left" })} icon={AlignLeft} title="Align Left" />
          <TB onClick={() => editor.chain().focus().setTextAlign("center").run()} isActive={editor.isActive({ textAlign: "center" })} icon={AlignCenter} title="Align Center" />
          <TB onClick={() => editor.chain().focus().setTextAlign("right").run()} isActive={editor.isActive({ textAlign: "right" })} icon={AlignRight} title="Align Right" />

          <Divider />

          {/* Undo / Redo */}
          <TB onClick={() => editor.chain().focus().undo().run()} isActive={false} icon={RotateCcw} title="Undo (⌘Z)" />
          <TB onClick={() => editor.chain().focus().redo().run()} isActive={false} icon={RotateCw} title="Redo (⌘⇧Z)" />
        </div>
      )}


      {/* ═══ Editor Content ═══ */}
      <div className="flex flex-1 overflow-hidden">
        <div
          className={`flex-1 overflow-y-auto px-12 pb-16 ${
            typewriterMode ? "pt-[45vh] pb-[45vh]" : "pt-8"
          }`}
        >
          <div className="max-w-[700px] mx-auto">
            <EditorContent editor={editor} />
          </div>
        </div>

        {/* ═══ Document Outline Panel ═══ */}
        {outlineOpen && (
          <aside className="w-[200px] shrink-0 border-l border-border bg-background overflow-y-auto">
            <div className="flex items-center justify-between px-3 h-[40px] border-b border-border">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                Outline
              </span>
              <button
                onClick={toggleOutline}
                className="p-1 rounded-md text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              >
                <PanelRightOpen className="w-3.5 h-3.5" />
              </button>
            </div>
            <nav className="py-2">
              {headings.length === 0 && (
                <p className="px-3 py-4 text-xs text-muted-foreground text-center">
                  No headings found
                </p>
              )}
              {headings.map((h, i) => (
                <button
                  key={i}
                  onClick={() => {
                    editor?.commands.focus();
                    const pos = h.pos;
                    editor?.commands.setTextSelection(pos);
                    // Scroll editor to heading position
                    const element = editor?.view.domAtPos(pos);
                    if (element?.node) {
                      (element.node as HTMLElement).scrollIntoView?.({
                        behavior: "smooth",
                        block: "center",
                      });
                    }
                  }}
                  className="block w-full text-left px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors truncate"
                  style={{ paddingLeft: `${8 + (h.level - 1) * 12}px` }}
                >
                  <span className={h.level === 1 ? "font-semibold text-foreground/90" : ""}>
                    {h.text || "Heading…"}
                  </span>
                </button>
              ))}
            </nav>
          </aside>
        )}
      </div>

      {/* ═══ Status Bar ═══ */}
      <div className="shrink-0 flex items-center h-[30px] px-4 border-t border-border bg-background/80 backdrop-blur-sm text-[11px] text-muted-foreground gap-4">
        <span>{wordCount} words</span>
        <span>{charCount} chars</span>
        <span>{readingTime} min read</span>

        {typewriterMode && (
          <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-semibold">
            ⌨ Typewriter
          </span>
        )}
        {focusMode && (
          <span className="px-1.5 py-0.5 rounded bg-primary/10 text-primary text-[10px] font-semibold">
            ◎ Focus
          </span>
        )}

        <div className="flex-1" />

        {/* Right-side action buttons */}
        <button
          onClick={toggleTypewriterMode}
          className={`p-1 rounded transition-colors ${typewriterMode ? "text-primary" : "hover:text-foreground"}`}
          title="Typewriter Mode (⌘⇧T)"
        >
          <TypeIcon className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleOutline}
          className={`p-1 rounded transition-colors ${outlineOpen ? "text-primary" : "hover:text-foreground"}`}
          title="Document Outline (⌘⇧O)"
        >
          <PanelRightOpen className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleFocusMode}
          className={`p-1 rounded transition-colors ${focusMode ? "text-primary" : "hover:text-foreground"}`}
          title="Focus Mode (⌘⇧F)"
        >
          <Maximize className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleCommandPalette}
          className="p-1 rounded hover:text-foreground transition-colors"
          title="Command Palette (⌘P)"
        >
          <Command className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleShortcuts}
          className="p-1 rounded hover:text-foreground transition-colors"
          title="Shortcuts"
        >
          <Keyboard className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={toggleExportPanel}
          className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-primary text-primary-foreground text-[10px] font-semibold hover:opacity-90 transition-opacity"
          title="Export (⌘⇧E)"
        >
          <FileDown className="w-3 h-3" />
          Export
        </button>
      </div>

      {/* ═══ Overlays (rendered inside EditorArea for editor access) ═══ */}
      {commandPaletteOpen && <CommandPalette editor={editor} />}
      {shortcutsOpen && <ShortcutsPanel />}
    </main>
  );
}
