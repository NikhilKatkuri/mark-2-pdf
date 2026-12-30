import type { Blockquote, Code, ListItem, Root, Table, TableRow } from 'mdast';
import type { Plugin } from 'unified';

// A file listing can have directory-only rows between the annotated files.
// Reject the whole block on an unfamiliar line so ordinary code stays intact.
function fileTable(block: Code): Table | undefined {
  if (block.lang && !/^(?:text|txt|plain|plaintext|tree|files)$/i.test(block.lang)) return;

  const rows: TableRow[] = [];
  let descriptions = 0;
  for (const line of block.value.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const prefix = line.match(/^[ \t│├└─]+/u)?.[0] ?? '';
    const entry = line.slice(prefix.length).trimEnd();
    const gap = entry.search(/ {2,}|\t/);
    const path = gap < 0 ? entry : entry.slice(0, gap);
    const description = gap < 0 ? '' : entry.slice(gap).trimStart();
    if (!/^[\p{L}\p{N}_.@+()\-/\\]+$/u.test(path) || !/[./\\]/.test(path)) return;
    if (description) descriptions++;
    rows.push({
      type: 'tableRow',
      children: [
        { type: 'tableCell', children: [{ type: 'inlineCode', value: prefix + path }] },
        { type: 'tableCell', children: [{ type: 'text', value: description }] },
      ],
    });
  }
  if (descriptions < 2) return;

  const header: TableRow = {
    type: 'tableRow',
    children: ['Path', 'Description'].map(value => ({
      type: 'tableCell', children: [{ type: 'text', value }],
    })),
  };
  return {
    type: 'table',
    data: { hProperties: { className: ['doc-file-table'] } },
    align: [null, null],
    children: [header, ...rows],
  };
}

/** Share the same table structure across preview, native printing and Word. */
export const remarkFileTables: Plugin<[], Root> = () => {
  function visit(parent: Root | Blockquote | ListItem) {
    parent.children.forEach((child, index) => {
      if (child.type === 'code') {
        parent.children[index] = fileTable(child) ?? child;
      } else if (child.type === 'blockquote') {
        visit(child);
      } else if (child.type === 'list') {
        child.children.forEach(visit);
      }
    });
  }
  return visit;
};
