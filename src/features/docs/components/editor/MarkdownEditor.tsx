'use client';

import dynamic from 'next/dynamic';
import type { MutableRefObject } from 'react';
import type { EditorCommands } from '../codemirror_editor';

// CodeMirror evaluates browser-only APIs at module load; never include it in SSR.
const CodeMirrorEditor = dynamic(() => import('../codemirror_editor'), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-full items-center justify-center bg-[#1e1f20] text-xs text-[#a8a9ad]"
      role="status"
    >
      Loading editor…
    </div>
  ),
});

interface Props {
  value: string;
  onChange: (value: string) => void;
  commandsRef?: MutableRefObject<EditorCommands | null>;
}

export function MarkdownEditor(props: Props) {
  return <CodeMirrorEditor {...props} />;
}
