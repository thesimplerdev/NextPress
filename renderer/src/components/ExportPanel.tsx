import { useState } from "react";
import { useStore } from "../lib/store";
import { X, Check, FileDown } from "lucide-react";

const FORMATS = [
  { id: "md", label: "Markdown", ext: ".md", icon: "📄", desc: "Raw Markdown format" },
  { id: "pdf", label: "PDF", ext: ".pdf", icon: "📕", desc: "Professional print quality" },
  { id: "epub", label: "EPub", ext: ".epub", icon: "📚", desc: "Digital book format" },
  { id: "docx", label: "Word", ext: ".docx", icon: "📘", desc: "Microsoft Word compatible" },
  { id: "html", label: "Static Site", ext: ".html", icon: "🌐", desc: "Blog & documentation page" },
];

const OPTIONS = [
  { key: "toc", label: "Include table of contents" },
  { key: "meta", label: "Include metadata" },
  { key: "theme", label: "Apply theme styles" },
  { key: "images", label: "Include images" },
];

export function ExportPanel() {
  const toggleExportPanel = useStore((s) => s.toggleExportPanel);
  const sheet = useStore((s) => {
    const id = s.activeSheetId;
    return s.sheets.find((sh) => sh.id === id);
  });

  const [selectedFormat, setSelectedFormat] = useState("pdf");
  const [opts, setOpts] = useState<Record<string, boolean>>({
    toc: true,
    meta: true,
    theme: true,
    images: true,
  });
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (!sheet) return;
    setExporting(true);
    // TODO: Implement actual export via IPC
    // await window.electronAPI.export(sheet.id, selectedFormat, opts)
    setTimeout(() => {
      setExporting(false);
      toggleExportPanel();
    }, 1000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm animate-in fade-in duration-150"
      onClick={(e) => e.target === e.currentTarget && toggleExportPanel()}
    >
      <div className="w-[500px] max-h-[85vh] bg-popover border border-border rounded-xl shadow-2xl overflow-y-auto animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2 className="text-base font-semibold">Export</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              {sheet?.title || "Document"} — export in your preferred format
            </p>
          </div>
          <button
            onClick={toggleExportPanel}
            className="w-7 h-7 flex items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Format selection */}
        <div className="px-5 py-4 space-y-2">
          {FORMATS.map((fmt) => {
            const active = selectedFormat === fmt.id;
            return (
              <button
                key={fmt.id}
                onClick={() => setSelectedFormat(fmt.id)}
                className={`flex items-center gap-3 w-full p-3 rounded-lg border transition-all text-left ${
                  active
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground/30 hover:bg-accent/50"
                }`}
              >
                <span className="text-xl w-10 h-10 flex items-center justify-center bg-muted rounded-lg shrink-0">
                  {fmt.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold">
                    {fmt.label}
                    <span className="ml-1.5 text-xs font-mono text-muted-foreground font-normal">
                      {fmt.ext}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">{fmt.desc}</div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border"
                  }`}
                >
                  {active && <Check className="w-3 h-3" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Options */}
        <div className="px-5 py-3 border-t border-border">
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2.5">
            Options
          </h3>
          {OPTIONS.map((opt) => (
            <div
              key={opt.key}
              className="flex items-center justify-between py-2"
            >
              <span className="text-sm text-foreground/80">{opt.label}</span>
              <button
                onClick={() =>
                  setOpts((prev) => ({ ...prev, [opt.key]: !prev[opt.key] }))
                }
                className={`relative w-9 h-5 rounded-full transition-colors ${
                  opts[opt.key] ? "bg-primary" : "bg-muted border border-border"
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 rounded-full transition-all ${
                    opts[opt.key]
                      ? "left-[18px] bg-primary-foreground"
                      : "left-0.5 bg-muted-foreground/60"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2 px-5 py-4 border-t border-border">
          <button
            onClick={toggleExportPanel}
            className="flex-1 py-2.5 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity"
          >
            <FileDown className="w-4 h-4" />
            {exporting ? "Exporting…" : "Export"}
          </button>
        </div>
      </div>
    </div>
  );
}
