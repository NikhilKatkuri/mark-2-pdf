"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  drawSelection,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  redo,
  undo,
} from "@codemirror/commands";
import {
  highlightSelectionMatches,
  openSearchPanel,
  searchKeymap,
} from "@codemirror/search";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import {
  HighlightStyle,
  bracketMatching,
  foldGutter,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { cleanMarkdown } from "@/lib/cleaner";
import type { CleanOptions } from "@/types/workspace";

export interface EditorCommands {
  undo: () => void;
  redo: () => void;
  find: () => void;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  autoClean?: boolean;
  cleanOptions?: CleanOptions;
  commandsRef?: MutableRefObject<EditorCommands | null>;
}

const editorSyntax = HighlightStyle.define([
  { tag: tags.heading, color: "#a8c7fa", fontWeight: "600" },
  { tag: tags.heading1, color: "#c4e7ff", fontWeight: "700" },
  { tag: tags.heading2, color: "#a8c7fa", fontWeight: "700" },
  { tag: tags.strong, color: "#e3e3e3", fontWeight: "700" },
  { tag: tags.emphasis, color: "#d9d4ff", fontStyle: "italic" },
  { tag: tags.link, color: "#7fcfff", textDecoration: "underline" },
  { tag: tags.url, color: "#93e7eb" },
  { tag: tags.monospace, color: "#6dd58c" },
  { tag: tags.quote, color: "#a8a9ad", fontStyle: "italic" },
  { tag: tags.list, color: "#a8c7fa" },
  { tag: tags.processingInstruction, color: "#a8a9ad" },
  { tag: tags.strikethrough, textDecoration: "line-through" },
]);

const darkEditorTheme = EditorView.theme(
  {
    "&": { backgroundColor: "#1e1f20", color: "#e3e3e3", height: "100%" },
    ".cm-scroller": {
      fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace',
      lineHeight: "1.65",
      overflow: "auto",
    },
    ".cm-content": { padding: "16px 12px 48px 8px", caretColor: "#a8c7fa" },
    ".cm-gutters": {
      backgroundColor: "#1e1f20",
      color: "#727676",
      borderRight: "1px solid #333538",
    },
    ".cm-activeLine": { backgroundColor: "#2a2c2e" },
    ".cm-activeLineGutter": { backgroundColor: "#2a2c2e", color: "#c4c7c5" },
    ".cm-foldGutter .cm-gutterElement": { color: "#727676", padding: "0 4px" },
    ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
      backgroundColor: "#0b57d055",
    },
    ".cm-cursor": { borderLeftColor: "#a8c7fa" },
    ".cm-panels": {
      backgroundColor: "#262729",
      color: "#e3e3e3",
      borderBottom: "1px solid #3c4043",
    },
    ".cm-textfield, .cm-button": {
      backgroundColor: "#303030",
      color: "#e3e3e3",
      border: "1px solid #444746",
      borderRadius: "6px",
    },
    "&.cm-focused": { outline: "none" },
  },
  { dark: true },
);

export default function CodeMirrorEditor({
  value,
  onChange,
  autoClean = false,
  cleanOptions,
  commandsRef,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const pasteRef = useRef({ autoClean, cleanOptions });

  useEffect(() => {
    onChangeRef.current = onChange;
    pasteRef.current = { autoClean, cleanOptions };
  }, [onChange, autoClean, cleanOptions]);

  useEffect(() => {
    if (!host.current) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        foldGutter(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        drawSelection(),
        bracketMatching(),
        indentOnInput(),
        indentUnit.of("  "),
        highlightSelectionMatches(),
        keymap.of([
          ...defaultKeymap,
          ...historyKeymap,
          ...searchKeymap,
          indentWithTab,
        ]),
        markdown({ base: markdownLanguage, codeLanguages: languages }),
        syntaxHighlighting(editorSyntax),
        darkEditorTheme,
        EditorView.lineWrapping,
        EditorView.domEventHandlers({
          paste: (event, editor) => {
            const { autoClean: enabled, cleanOptions: options } =
              pasteRef.current;
            if (!enabled || !options) return false;
            const raw = event.clipboardData?.getData("text/plain");
            if (!raw) return false;
            const cleaned = cleanMarkdown(raw, options);
            if (cleaned === raw) return false;
            event.preventDefault();
            const { from, to } = editor.state.selection.main;
            editor.dispatch({
              changes: { from, to, insert: cleaned },
              selection: { anchor: from + cleaned.length },
            });
            return true;
          },
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged)
            onChangeRef.current(update.state.doc.toString());
        }),
      ],
    });

    const instance = new EditorView({ state, parent: host.current });
    view.current = instance;
    if (commandsRef) {
      commandsRef.current = {
        undo: () => {
          if (view.current) undo(view.current);
        },
        redo: () => {
          if (view.current) redo(view.current);
        },
        find: () => {
          if (view.current) openSearchPanel(view.current);
        },
      };
    }
    return () => {
      if (commandsRef) commandsRef.current = null;
      instance.destroy();
      view.current = null;
    };
    // The editor instance is created once; external value changes are synced below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const editor = view.current;
    if (!editor || editor.state.doc.toString() === value) return;
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: value },
    });
  }, [value]);

  return (
    <div
      ref={host}
      className="cm-editor-host"
      aria-label="Markdown source editor"
    />
  );
}
