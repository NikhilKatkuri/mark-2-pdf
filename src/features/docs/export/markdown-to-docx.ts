import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import {
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type {
  BlockContent,
  DefinitionContent,
  Heading,
  List,
  ListItem,
  Paragraph as MdastParagraph,
  PhrasingContent,
  Root,
  Table as MdastTable,
} from 'mdast';
import { safeHref } from '../utils/markdown';
import { remarkFileTables } from '../utils/file-tables';
import type { DocumentTokens, PageSize } from '../types/document';

type Child = BlockContent | DefinitionContent;

const HEADING_LEVELS: Record<number, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = {
  1: HeadingLevel.HEADING_1,
  2: HeadingLevel.HEADING_2,
  3: HeadingLevel.HEADING_3,
  4: HeadingLevel.HEADING_4,
  5: HeadingLevel.HEADING_5,
  6: HeadingLevel.HEADING_6,
};

const MM_TO_TWIPS = 56.6929;
const PX_TO_TWIPS = 15;

function hex(color: string): string {
  return color.replace('#', '').slice(0, 6).toUpperCase();
}

function halfPoints(pt: number): number {
  return Math.max(8, Math.round(pt * 2));
}

/** Parse Markdown into an mdast tree (pure, works in Node and browser). */
export function parseMarkdownAst(markdown: string): Root {
  const processor = unified().use(remarkParse).use(remarkGfm).use(remarkFileTables);
  return processor.runSync(processor.parse(markdown));
}

interface RunContext {
  bold?: boolean;
  italics?: boolean;
  strike?: boolean;
  code?: boolean;
  color?: string;
  size?: number;
}

function inlineRuns(
  nodes: PhrasingContent[],
  tokens: DocumentTokens,
  context: RunContext = {}
): Array<TextRun | ExternalHyperlink> {
  const result: Array<TextRun | ExternalHyperlink> = [];
  for (const node of nodes) {
    switch (node.type) {
      case 'text':
        result.push(
          new TextRun({
            text: node.value,
            bold: context.bold,
            italics: context.italics,
            strike: context.strike,
            font: context.code ? tokens.codeFontFamily : tokens.fontFamily,
            size: halfPoints(
              context.size ?? (context.code ? tokens.codeFontSize : tokens.fontSize)
            ),
            color: hex(context.color ?? tokens.text),
          })
        );
        break;
      case 'strong':
        result.push(...inlineRuns(node.children, tokens, { ...context, bold: true }));
        break;
      case 'emphasis':
        result.push(...inlineRuns(node.children, tokens, { ...context, italics: true }));
        break;
      case 'delete':
        result.push(...inlineRuns(node.children, tokens, { ...context, strike: true }));
        break;
      case 'inlineCode':
        result.push(
          new TextRun({
            text: node.value,
            font: tokens.codeFontFamily,
            size: halfPoints(tokens.codeFontSize),
            color: hex(tokens.codeText),
            shading: {
              type: ShadingType.CLEAR,
              fill: hex(tokens.codeBg),
              color: 'auto',
            },
          })
        );
        break;
      case 'link': {
        const href = safeHref(node.url);
        const children = inlineRuns(node.children, tokens, {
          ...context,
          color: tokens.link,
        });
        const runs = children.filter((c): c is TextRun => c instanceof TextRun);
        if (href !== '#' && runs.length) {
          result.push(new ExternalHyperlink({ link: href, children: runs }));
        } else {
          result.push(...children);
        }
        break;
      }
      case 'image': {
        const alt = node.alt || node.title || 'Image';
        result.push(
          new TextRun({
            text: `[Image: ${alt}${safeHref(node.url) !== '#' ? ` — ${node.url}` : ''}]`,
            italics: true,
            color: hex(tokens.muted),
            size: halfPoints(tokens.fontSize),
          })
        );
        break;
      }
      case 'break':
        result.push(new TextRun({ break: 1 }));
        break;
      case 'html':
        // Raw HTML is intentionally ignored for security.
        break;
      default:
        if ('children' in node && Array.isArray(node.children)) {
          result.push(
            ...inlineRuns(node.children as PhrasingContent[], tokens, context)
          );
        }
    }
  }
  return result;
}

function paragraphOptions(tokens: DocumentTokens) {
  return {
    spacing: {
      after: Math.round(tokens.paragraphSpacing * PX_TO_TWIPS),
      line: Math.round(tokens.lineHeight * 240),
      lineRule: 'auto' as const,
    },
  };
}

function headingFontSize(depth: number, tokens: DocumentTokens): number {
  return tokens.fontSize * tokens.headingScale ** (5 - depth);
}

function convertBlocks(
  children: Child[],
  tokens: DocumentTokens,
  listLevel = 0
): Array<Paragraph | Table> {
  const blocks: Array<Paragraph | Table> = [];

  for (const node of children) {
    switch (node.type) {
      case 'heading': {
        const heading = node as Heading;
        blocks.push(
          new Paragraph({
            heading: HEADING_LEVELS[heading.depth] ?? HeadingLevel.HEADING_6,
            spacing: {
              before: Math.round(tokens.headingSpacing * PX_TO_TWIPS),
              after: Math.round(tokens.paragraphSpacing * PX_TO_TWIPS),
              line: Math.round(tokens.lineHeight * 240),
              lineRule: 'auto',
            },
            children: inlineRuns(heading.children, tokens, {
              color: tokens.heading,
              bold: true,
              size: Math.min(30, headingFontSize(heading.depth, tokens)),
            }),
          })
        );
        break;
      }
      case 'paragraph': {
        const paragraph = node as MdastParagraph;
        blocks.push(
          new Paragraph({
            ...paragraphOptions(tokens),
            children: inlineRuns(paragraph.children, tokens),
          })
        );
        break;
      }
      case 'blockquote':
        for (const child of node.children as Child[]) {
          if (child.type === 'paragraph') {
            blocks.push(
              new Paragraph({
                ...paragraphOptions(tokens),
                indent: { left: Math.round(tokens.paragraphSpacing * PX_TO_TWIPS) },
                border: {
                  left: {
                    style: BorderStyle.SINGLE,
                    size: 12,
                    color: hex(tokens.quoteAccent),
                    space: 8,
                  },
                },
                children: inlineRuns((child as MdastParagraph).children, tokens),
              })
            );
          } else {
            blocks.push(...convertBlocks([child], tokens));
          }
        }
        break;
      case 'code':
        for (const line of node.value.split('\n')) {
          blocks.push(
            new Paragraph({
              spacing: { after: 0, line: 240, lineRule: 'auto' },
              shading: {
                type: ShadingType.CLEAR,
                fill: hex(tokens.codeBg),
                color: 'auto',
              },
              indent: { left: 120, right: 120 },
              children: [
                new TextRun({
                  text: line || ' ',
                  font: tokens.codeFontFamily,
                  size: halfPoints(tokens.codeFontSize),
                  color: hex(tokens.codeText),
                }),
              ],
            })
          );
        }
        break;
      case 'list': {
        const list = node as List;
        const indent = Math.round((listLevel + 1) * 360);
        let orderedIndex = list.start ?? 1;
        for (const item of list.children as ListItem[]) {
          const [first, ...rest] = item.children as Child[];
          const isTask = typeof item.checked === 'boolean';
          const marker = isTask
            ? item.checked
              ? '☑ '
              : '☐ '
            : list.ordered
              ? `${orderedIndex++}. `
              : '• ';

          if (first && first.type === 'paragraph') {
            blocks.push(
              new Paragraph({
                ...paragraphOptions(tokens),
                indent: { left: indent, hanging: 240 },
                children: [
                  new TextRun({
                    text: marker,
                    color: hex(tokens.accent),
                    font: tokens.fontFamily,
                    size: halfPoints(tokens.fontSize),
                  }),
                  ...inlineRuns((first as MdastParagraph).children, tokens),
                ],
              })
            );
          } else if (first) {
            blocks.push(
              ...convertBlocks([first], tokens, listLevel + 1)
            );
          }
          if (rest.length) {
            blocks.push(...convertBlocks(rest, tokens, listLevel + 1));
          }
        }
        break;
      }
      case 'table': {
        const table = node as MdastTable;
        const colCount = table.align?.length || 1;
        const rows = table.children.map((row, rowIndex) =>
          new TableRow({
            tableHeader: rowIndex === 0,
            children: row.children.map((cell) => {
              const children = inlineRuns(cell.children as PhrasingContent[], tokens, {
                color: rowIndex === 0 ? tokens.heading : tokens.text,
              });
              return new TableCell({
                shading:
                  rowIndex === 0
                    ? {
                        type: ShadingType.CLEAR,
                        fill: hex(tokens.tableHeaderBg),
                        color: 'auto',
                      }
                    : undefined,
                margins: {
                  top: Math.round(tokens.tableCellPadding * PX_TO_TWIPS),
                  bottom: Math.round(tokens.tableCellPadding * PX_TO_TWIPS),
                  left: Math.round(tokens.tableCellPadding * PX_TO_TWIPS),
                  right: Math.round(tokens.tableCellPadding * PX_TO_TWIPS),
                },
                children: [
                  new Paragraph({
                    spacing: { after: 0, line: 240, lineRule: 'auto' },
                    children: children.length
                      ? children
                      : [new TextRun({ text: '' })],
                  }),
                ],
              });
            }),
          })
        );
        if (rows.length) {
          const rule = { style: BorderStyle.SINGLE, size: 6, color: hex(tokens.muted) };
          blocks.push(
            new Table({
              borders: {
                top: rule, bottom: rule, left: rule, right: rule,
                insideHorizontal: rule, insideVertical: rule,
              },
              width: { size: 100, type: WidthType.PERCENTAGE },
              columnWidths: Array.from({ length: colCount }, () =>
                Math.floor(100 / colCount)
              ),
              rows,
            })
          );
        }
        break;
      }
      case 'thematicBreak':
        blocks.push(
          new Paragraph({
            spacing: { before: 120, after: 120 },
            border: {
              bottom: {
                style: BorderStyle.SINGLE,
                size: 4,
                color: hex(tokens.border),
                space: 1,
              },
            },
            children: [new TextRun({ text: '' })],
          })
        );
        break;
      case 'definition':
      case 'footnoteDefinition':
      case 'html':
        // Ignored intentionally (raw HTML is untrusted).
        break;
      default:
        break;
    }
  }
  return blocks;
}

/** Build a real editable Word document from Markdown and design tokens. */
export function buildDocument(
  markdown: string,
  tokens: DocumentTokens,
  pageSize: PageSize = 'A4'
): Document {
  const tree = parseMarkdownAst(markdown);
  const margin = Math.round(tokens.pagePadding * MM_TO_TWIPS);
  return new Document({
    creator: 'Make 2 PDF',
    title: 'Make 2 PDF Document',
    styles: {
      default: {
        document: {
          run: {
            font: tokens.fontFamily,
            size: halfPoints(tokens.fontSize),
            color: hex(tokens.text),
          },
          paragraph: paragraphOptions(tokens),
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size:
              pageSize === 'Letter'
                ? { width: 12240, height: 15840 }
                : { width: 11906, height: 16838 },
            margin: { top: margin, bottom: margin, left: margin, right: margin },
          },
        },
        children: convertBlocks(tree.children as Child[], tokens),
      },
    ],
  });
}

export async function buildDocxBuffer(
  markdown: string,
  tokens: DocumentTokens,
  pageSize: PageSize = 'A4'
): Promise<Buffer> {
  return Packer.toBuffer(buildDocument(markdown, tokens, pageSize));
}
