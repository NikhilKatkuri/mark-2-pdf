import type { CleanOptions } from '@/types/workspace';

export const defaultClean: CleanOptions = {
  chatter: true,
  citations: true,
  headings: true,
  math: true,
};

// Protect fenced and inline code from prose transformations.
export function cleanMarkdown(
  input: string,
  options: CleanOptions = defaultClean
): string {
  const protectedParts: string[] = [];
  const protect = (s: string) => {
    const i = protectedParts.push(s) - 1;
    return '\uE000' + i + '\uE001';
  };
  let s = input.replace(
    /^([ \t]*)(\x60{3,}|~{3,})[^\n]*\n[\s\S]*?^\1\2[^\n]*(?:\n|$)|(`+)[^\n]*?\3/gm,
    protect
  );
  s = s.replace(/[\u200B-\u200D\uFEFF]/g, '');
  if (options.math) {
    s = s
      .replace(/\\\[([\s\S]*?)\\\]/g, (_, x: string) => '$$' + x.trim() + '$$')
      .replace(/\\\((.*?)\\\)/g, (_, x: string) => '$' + x + '$');
  }
  if (options.citations) s = s.replace(/【[^】\n]*】/g, '');
  if (options.chatter) {
    s = s
      .replace(
        /^\s*(?:Sure[!,]|Certainly[!,]|Of course[!,]|Absolutely[!,])[^\n]*(?:\n|$)/i,
        ''
      )
      .replace(
        /\n\s*(?:Let me know if you(?:'d| would| want| need)|If you(?:'d| would) like)[^\n]*\s*$/i,
        ''
      );
  }
  if (options.headings) {
    const levels = [...s.matchAll(/^ {0,3}(#{1,6})\s+/gm)].map(
      (m) => m[1].length
    );
    const shift = levels.length ? Math.min(...levels) - 1 : 0;
    if (shift > 0) {
      s = s.replace(
        /^( {0,3})(#{1,6})(\s+)/gm,
        (_, a: string, b: string, c: string) =>
          a + '#'.repeat(Math.max(1, b.length - shift)) + c
      );
    }
  }
  return s.replace(/\uE000(\d+)\uE001/g, (_, n: string) => protectedParts[Number(n)]);
}

/** Clean common AI artifacts and separate headings while leaving code fences intact. */
export function beautifyMarkdown(input: string): string {
  const lines = cleanMarkdown(input).replace(/\r\n/g, '\n').split('\n');
  const output: string[] = [];
  let fence = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length) fence = '';
      output.push(line);
      continue;
    }
    if (!fence && /^ {0,3}#{1,6}\s+/.test(line)) {
      if (output.length && output[output.length - 1].trim()) output.push('');
      output.push(line);
      if (i + 1 < lines.length && lines[i + 1].trim()) output.push('');
    } else output.push(line);
  }
  return output.join('\n');
}
