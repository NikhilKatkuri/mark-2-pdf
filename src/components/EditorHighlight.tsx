import React from 'react';
export function EditorHighlight({ source }: { source: string }) {
  return <>{source.split('\n').map((line, i) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]*\))/g);
    return <React.Fragment key={i}><span className={/^\s*#{1,6}\s/.test(line) ? 'syntax-heading' : /^\s*(`{3,}|~{3,})/.test(line) ? 'syntax-fence' : ''}>{parts.map((part, j) => <span key={j} className={j % 2 ? 'syntax-mark' : ''}>{part}</span>)}</span>{'\n'}</React.Fragment>;
  })}</>;
}
