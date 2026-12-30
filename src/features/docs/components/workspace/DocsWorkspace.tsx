"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { FileCode2, FileText, Palette, X } from "lucide-react";
import { useDocumentStore } from "../../store/document-store";
import { DocThemeProvider, useDocTheme } from "../../themes/theme-provider";
import { EditorToolbar, EditorStats } from "../editor/EditorToolbar";
import { MarkdownEditor } from "../editor/MarkdownEditor";
import { DocumentPreview } from "../preview/DocumentPreview";
import { DesignInspector } from "../inspector/DesignInspector";
import { WorkspaceToolbar } from "./WorkspaceToolbar";
import { buildPageCss, exportPdf, PRINT_HINT } from "../../export/pdf";
import type { EditorCommands } from "../codemirror_editor";
import type { ExportKind, PanelTab } from "../../types/document";

const TAB_META: Record<PanelTab, { label: string; icon: typeof FileCode2 }> = {
  editor: { label: "Editor", icon: FileCode2 },
  preview: { label: "Preview", icon: FileText },
  design: { label: "Design", icon: Palette },
};

function WorkspaceInner() {
  const hydrate = useDocumentStore((s) => s.hydrate);
  const doc = useDocumentStore((s) => s.document);
  const preferences = useDocumentStore((s) => s.preferences);
  const notice = useDocumentStore((s) => s.notice);
  const notify = useDocumentStore((s) => s.notify);
  const inspectorDrawerOpen = useDocumentStore((s) => s.inspectorDrawerOpen);
  const shortcutsOpen = useDocumentStore((s) => s.shortcutsOpen);
  const setInspectorDrawerOpen = useDocumentStore(
    (s) => s.setInspectorDrawerOpen,
  );
  const setShortcutsOpen = useDocumentStore((s) => s.setShortcutsOpen);
  const setTabOrder = useDocumentStore((s) => s.setTabOrder);
  const setPanelSizes = useDocumentStore((s) => s.setPanelSizes);
  const setInspectorCollapsed = useDocumentStore(
    (s) => s.setInspectorCollapsed,
  );
  const setActiveMobileTab = useDocumentStore((s) => s.setActiveMobileTab);
  const importMarkdown = useDocumentStore((s) => s.importMarkdown);
  const saveNow = useDocumentStore((s) => s.saveNow);
  const setContent = useDocumentStore((s) => s.setContent);

  const { tokens, cssVariables, scopedCss } = useDocTheme();
  const commandsRef = useRef<EditorCommands | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const [draggedTab, setDraggedTab] = useState<PanelTab | null>(null);
  const [pageCount, setPageCount] = useState(1);
  const [dragOverFile, setDragOverFile] = useState(false);
  // Start with the desktop layout for SSR/hydration parity, then adapt on mount.
  const [viewportWidth, setViewportWidth] = useState<number>(1280);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const isMobile = viewportWidth < 680;
  const isTablet = viewportWidth >= 680 && viewportWidth < 1024;

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => notify(null), 3600);
    return () => clearTimeout(timer);
  }, [notice, notify]);

  // Keep dynamic @page rules synchronized with document tokens for browser printing.
  useEffect(() => {
    const styleId = "make2pdf-live-page-rules";
    let style = document.getElementById(styleId) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = styleId;
      document.head.appendChild(style);
    }
    style.textContent = buildPageCss(doc.pageSize, tokens);
  }, [doc.pageSize, tokens]);

  const handleExport = useCallback(
    async (kind: ExportKind) => {
      try {
        if (kind === "pdf") {
          exportPdf(doc.pageSize, tokens);
          notify(PRINT_HINT);
          return;
        }
        if (kind === "md") {
          const { exportMarkdownFile } = await import("../../export/docx");
          exportMarkdownFile(doc.name, doc.content);
          return;
        }
        const { exportDocx } = await import("../../export/docx");
        await exportDocx(doc.content, doc.name, tokens, doc.pageSize);
        notify("Word document exported.");
      } catch {
        notify("Export failed. Please try again.");
      }
    },
    [doc.content, doc.name, doc.pageSize, tokens, notify],
  );

  // Global keyboard shortcuts.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      const target = e.target as HTMLElement | null;
      const inEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void saveNow();
      } else if (mod && e.key.toLowerCase() === "p") {
        e.preventDefault();
        void handleExport("pdf");
      } else if (mod && e.key.toLowerCase() === "f") {
        e.preventDefault();
        commandsRef.current?.find();
      } else if (mod && e.key.toLowerCase() === "z" && !inEditable) {
        e.preventDefault();
        if (e.shiftKey) commandsRef.current?.redo();
        else commandsRef.current?.undo();
      } else if (mod && e.key.toLowerCase() === "y" && !inEditable) {
        e.preventDefault();
        commandsRef.current?.redo();
      } else if (e.key === "Escape") {
        setInspectorDrawerOpen(false);
        setShortcutsOpen(false);
      }
    };
    const onUndo = () => commandsRef.current?.undo();
    const onRedo = () => commandsRef.current?.redo();
    const onFind = () => commandsRef.current?.find();
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("make2pdf:undo", onUndo);
    document.addEventListener("make2pdf:redo", onRedo);
    document.addEventListener("make2pdf:find", onFind);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("make2pdf:undo", onUndo);
      document.removeEventListener("make2pdf:redo", onRedo);
      document.removeEventListener("make2pdf:find", onFind);
    };
  }, [handleExport, saveNow, setInspectorDrawerOpen, setShortcutsOpen]);

  const importFile = useCallback(
    async (file?: File) => {
      if (!file) return;
      if (!/\.(md|markdown|txt)$/i.test(file.name)) {
        notify("Choose a .md or .markdown file.");
        return;
      }
      try {
        const text = await file.text();
        await importMarkdown(file.name, text);
      } catch {
        notify("Could not read this file.");
      }
    },
    [importMarkdown, notify],
  );

  const onDropFile = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOverFile(false);
    void importFile(e.dataTransfer.files[0]);
  };

  const onTabDrop = (target: PanelTab) => {
    if (!draggedTab || draggedTab === target) return;
    const next = preferences.tabOrder.filter((t) => t !== draggedTab);
    next.splice(next.indexOf(target), 0, draggedTab);
    setTabOrder(next);
    setDraggedTab(null);
  };

  const panelWidths = useMemo(() => {
    const inspector = Math.max(
      18,
      100 - preferences.editorWidth - preferences.previewWidth,
    );
    return {
      editor: preferences.editorWidth,
      preview: preferences.previewWidth,
      design: inspector,
    } satisfies Record<PanelTab, number>;
  }, [preferences.editorWidth, preferences.previewWidth]);

  // Desktop: three resizable panels. Tablet: editor + preview (design drawer).
  // Mobile: editor + preview stacked (never hidden), design drawer.
  const visibleTabs = isMobile
    ? preferences.tabOrder.filter((tab) => tab !== "design")
    : preferences.tabOrder.filter(
        (tab) =>
          (tab !== "design" || !preferences.inspectorCollapsed) &&
          !(isTablet && tab === "design"),
      );

  const visiblePanelWidth = visibleTabs.reduce(
    (total, tab) => total + panelWidths[tab],
    0,
  );
  const trackWidth = (tab: PanelTab) =>
    isTablet
      ? 100 / visibleTabs.length
      : (panelWidths[tab] / visiblePanelWidth) * 100;

  const gridColumns = isMobile
    ? "minmax(0, 1fr)"
    : visibleTabs
        .map(
          (tab) =>
              `calc((100% - ${visibleTabs.length - 1}px) * ${trackWidth(tab) / 100})`,
        )
        .join(" ");

  const startResize = (
    e: ReactPointerEvent<HTMLDivElement>,
    left: PanelTab,
    right: PanelTab,
  ) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.left = left;
    e.currentTarget.dataset.right = right;
    e.currentTarget.dataset.startX = String(e.clientX);
    e.currentTarget.dataset.startEditor = String(preferences.editorWidth);
    e.currentTarget.dataset.startPreview = String(preferences.previewWidth);
  };

  const moveResize = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (!el.hasPointerCapture(e.pointerId) || !gridRef.current) return;
    const left = el.dataset.left as PanelTab;
    const right = el.dataset.right as PanelTab;
    const deltaPercent =
      ((e.clientX - Number(el.dataset.startX)) / gridRef.current.clientWidth) *
      100;
    let editor = Number(el.dataset.startEditor);
    let preview = Number(el.dataset.startPreview);
    const adjust = (tab: PanelTab, delta: number) => {
      if (tab === "editor") editor += delta;
      if (tab === "preview") preview += delta;
    };
    adjust(left, deltaPercent);
    adjust(right, -deltaPercent);
    const inspector = 100 - editor - preview;
    const MIN = 18;
    if (editor < MIN || preview < MIN || inspector < MIN) return;
    setPanelSizes(Math.round(editor * 10) / 10, Math.round(preview * 10) / 10);
  };

  const renderPanel = (tab: PanelTab) => {
    if (tab === "editor") {
      return (
        <section
          className="ide-panel ide-editor"
          aria-label="Markdown editor panel"
        >
          <EditorToolbar commandsRef={commandsRef} onImportClick={() => fileInputRef.current?.click()} />
          <div className="ide-editor-body">
            <MarkdownEditor
              value={doc.content}
              onChange={setContent}
              commandsRef={commandsRef}
            />
          </div>
          <EditorStats />
        </section>
      );
    }
    if (tab === "preview") {
      return (
        <section
          className="ide-panel ide-preview"
          aria-label="Document preview panel"
        >
          <div className="preview-bar">
            <span className="text-[11px] font-medium tracking-wide opacity-70">
              LIVE PREVIEW
            </span>
            <span className="preview-bar-meta">
              {doc.pageSize} · {pageCount} {pageCount === 1 ? "page" : "pages"}
            </span>
          </div>
          <div className="preview-scroll">
            <DocumentPreview
              content={doc.content}
              cssVariables={cssVariables}
              scopedCss={scopedCss}
              pageSize={doc.pageSize}
              onPageCountChange={setPageCount}
            />
          </div>
        </section>
      );
    }
    return <DesignInspector onExport={() => void handleExport("pdf")} />;
  };

  return (
    <div
      className="studio-shell"
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes("Files")) {
          e.preventDefault();
          setDragOverFile(true);
        }
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDragOverFile(false);
      }}
      onDrop={onDropFile}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".md,.markdown,.txt"
        hidden
        aria-label="Upload Markdown file"
        onChange={(e) => {
          void importFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <WorkspaceToolbar
        onImportClick={() => fileInputRef.current?.click()}
        onExport={(kind) => void handleExport(kind)}
        onToggleInspector={() => {
          if (isTablet || isMobile) {
            setActiveMobileTab("design");
            setInspectorDrawerOpen(!inspectorDrawerOpen);
          } else if (preferences.inspectorCollapsed) {
            setInspectorCollapsed(false);
          } else {
            setInspectorCollapsed(true);
          }
        }}
      />

      <nav className="panel-tabs" role="tablist" aria-label="Workspace panels">
        {preferences.tabOrder.map((tab, index) => {
          const Icon = TAB_META[tab].icon;
          const active = preferences.activeMobileTab === tab;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={active}
              draggable
              tabIndex={active ? 0 : -1}
              onDragStart={() => setDraggedTab(tab)}
              onDragEnd={() => setDraggedTab(null)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => onTabDrop(tab)}
              onClick={() => {

                if (tab !== "design") setActiveMobileTab(tab);
                if ((isTablet || isMobile) && tab === "design") {
                  setInspectorDrawerOpen(true);
                } else if (tab !== "design") {
                  setInspectorDrawerOpen(false);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  e.preventDefault();
                  const dir = e.key === "ArrowRight" ? 1 : -1;
                  const next =
                    preferences.tabOrder[
                      (index + dir + preferences.tabOrder.length) %
                        preferences.tabOrder.length
                    ];
                  if (next === "design") setInspectorDrawerOpen(true);
                  else {
                    setActiveMobileTab(next);
                    setInspectorDrawerOpen(false);
                  }
                  (
                    e.currentTarget.parentElement?.children[
                      preferences.tabOrder.indexOf(next)
                    ] as HTMLElement | undefined
                  )?.focus();
                }
              }}
              className={`panel-tab ${active ? "panel-tab-active" : ""} ${draggedTab === tab ? "is-dragging" : ""}`}
              title={`${TAB_META[tab].label} — drag to reorder`}
            >
              <Icon size={14} />
              <span>{TAB_META[tab].label}</span>
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-2 pr-2 text-[11px] opacity-60">
          <span className="hidden md:inline">Drag tabs to reorder</span>
          {preferences.inspectorCollapsed && (
            <button
              type="button"
              className="underline"
              onClick={() => setInspectorCollapsed(false)}
            >
              Restore inspector
            </button>
          )}
        </div>
      </nav>

      <div
        className="workspace-grid"
        ref={gridRef}
        style={{ gridTemplateColumns: gridColumns }}
      >
        {visibleTabs.map((tab, index) => (
          <div className="workspace-slot" key={tab}>
            <div
              className={`workspace-panel-mobile-toggle ${
                preferences.activeMobileTab === tab ? "is-active" : ""
              }`}
            >
              {renderPanel(tab)}
            </div>
            {!isMobile && !isTablet && index < visibleTabs.length - 1 && (
              <div
                className="resize-handle"
                role="separator"
                tabIndex={0}
                aria-orientation="vertical"
                aria-label={`Resize ${TAB_META[tab].label} and ${TAB_META[visibleTabs[index + 1]].label} panels`}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                  e.preventDefault();
                  const delta = e.key === "ArrowRight" ? 1 : -1;
                  const left = tab, right = visibleTabs[index + 1];
                  const editor = preferences.editorWidth + (left === "editor" ? delta : right === "editor" ? -delta : 0);
                  const preview = preferences.previewWidth + (left === "preview" ? delta : right === "preview" ? -delta : 0);
                  if (editor >= 18 && preview >= 18 && 100 - editor - preview >= 18) setPanelSizes(editor, preview);
                }}
                onPointerDown={(e) =>
                  startResize(e, tab, visibleTabs[index + 1])
                }
                onPointerMove={moveResize}
              >
                <span />
              </div>
            )}
          </div>
        ))}
      </div>

      {inspectorDrawerOpen && (
        <div
          className="inspector-overlay"
          onMouseDown={() => setInspectorDrawerOpen(false)}
        >
          <div
            className="inspector-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Design inspector"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex justify-end px-2 pt-2">
              <button
                type="button"
                aria-label="Close design inspector"
                onClick={() => setInspectorDrawerOpen(false)}
                className="inspector-icon-btn"
              >
                <X size={16} />
              </button>
            </div>
            <DesignInspector onExport={() => void handleExport("pdf")} />
          </div>
        </div>
      )}

      {shortcutsOpen && (
        <div
          className="inspector-overlay items-center justify-center"
          onMouseDown={() => setShortcutsOpen(false)}
        >
          <div
            className="shortcuts-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Keyboard shortcuts"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Keyboard shortcuts</h2>
              <button
                type="button"
                aria-label="Close shortcuts"
                onClick={() => setShortcutsOpen(false)}
                className="inspector-icon-btn"
              >
                <X size={16} />
              </button>
            </div>
            <dl className="shortcuts-list">
              {[
                ["Save locally", "Ctrl / Cmd + S"],
                ["Undo", "Ctrl / Cmd + Z"],
                ["Redo", "Ctrl / Cmd + Shift + Z"],
                ["Find in document", "Ctrl / Cmd + F"],
                ["Print / Export PDF", "Ctrl / Cmd + P"],
              ].map(([label, keys]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    <kbd>{keys}</kbd>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {dragOverFile && (
        <div className="drop-overlay">
          <div className="drop-card">
            <FileText size={28} />
            <p className="text-sm font-medium">
              Drop a Markdown file to import
            </p>
            <p className="text-xs opacity-70">
              .md or .markdown · stays on your device
            </p>
          </div>
        </div>
      )}

      {notice && (
        <div className="studio-toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}

export function DocsWorkspace() {
  return (
    <DocThemeProvider>
      <WorkspaceInner />
    </DocThemeProvider>
  );
}
