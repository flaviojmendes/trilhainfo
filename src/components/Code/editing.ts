export interface Edit {
  /** Range of the current text to replace. */
  from: number;
  to: number;
  text: string;
  /** Selection after the replacement. */
  start: number;
  end: number;
}

export const indentUnit = (language: string) => (language === 'python' ? '    ' : '  ');

const lineStart = (value: string, position: number) => value.lastIndexOf('\n', position - 1) + 1;

/** Tab: inserts one unit at the cursor, or indents every selected line. */
export function indent(value: string, start: number, end: number, unit: string): Edit {
  if (!value.slice(start, end).includes('\n'))
    return {
      from: start,
      to: end,
      text: unit,
      start: start + unit.length,
      end: start + unit.length,
    };
  const from = lineStart(value, start);
  const lines = value.slice(from, end).split('\n');
  const text = lines.map((line) => (line ? unit + line : line)).join('\n');
  return {
    from,
    to: end,
    text,
    start: start + (lines[0] ? unit.length : 0),
    end: from + text.length,
  };
}

/** Shift+Tab: removes up to one unit from the start of every selected line. */
export function outdent(value: string, start: number, end: number, unit: string): Edit {
  const from = lineStart(value, start);
  const lines = value.slice(from, end).split('\n');
  const removed = lines.map((line, index) => {
    // The slice may stop before the text of the last line, so its indent is read from the value.
    const available = index === lines.length - 1 && lines.length === 1 ? value.slice(from) : line;
    return Math.min(unit.length, /^ */.exec(available)?.[0].length || 0);
  });
  if (lines.length === 1) {
    const size = removed[0];
    const to = Math.max(end, from + size);
    return {
      from,
      to,
      text: value.slice(from + size, to),
      start: Math.max(from, start - size),
      end: Math.max(from, end - size),
    };
  }
  const text = lines.map((line, index) => line.slice(removed[index])).join('\n');
  return {
    from,
    to: end,
    text,
    start: Math.max(from, start - removed[0]),
    end: from + text.length,
  };
}

/** Enter: keeps the indentation of the line and opens one more level after a block starts. */
export function newLine(value: string, start: number, end: number, language: string): Edit {
  const before = value.slice(lineStart(value, start), start);
  const current = /^ */.exec(before)?.[0] || '';
  const opens = language === 'python' ? /[:([{]\s*$/.test(before) : /[([{]\s*$/.test(before);
  const inner = opens ? current + indentUnit(language) : current;
  const closes = opens && /^[)\]}]/.test(value.slice(end));
  const text = `\n${inner}${closes ? `\n${current}` : ''}`;
  const cursor = start + 1 + inner.length;
  return { from: start, to: end, text, start: cursor, end: cursor };
}
