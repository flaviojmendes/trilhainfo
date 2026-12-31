import { KeyboardEvent, useId, useRef } from 'react';
import { HighlightedCode } from '.';
import { Edit, indent, indentUnit, newLine, outdent } from './editing';

/**
 * A native textarea laid over the highlighted code. The browser keeps doing what it does well
 * (selection, undo, touch keyboards, screen readers); the layer below only adds color.
 */
export function CodeEditor({
  id,
  label,
  language,
  value,
  onChange,
  onRun,
  minRows = 6,
}: {
  id?: string;
  label: string;
  language: string;
  value: string;
  onChange: (value: string) => void;
  /** Ctrl+Enter or Cmd+Enter. */
  onRun?: () => void;
  minRows?: number;
}) {
  const fallbackId = useId();
  const fieldId = id || fallbackId;
  const leaving = useRef(false);
  const lines = value.split('\n').length;

  function apply(target: HTMLTextAreaElement, edit: Edit) {
    target.setSelectionRange(edit.from, edit.to);
    // insertText keeps the browser's undo history; the fallback covers engines without it.
    let inserted = false;
    try {
      inserted = edit.text
        ? !!document.execCommand?.('insertText', false, edit.text)
        : !!document.execCommand?.('delete');
    } catch {
      inserted = false;
    }
    if (!inserted) onChange(value.slice(0, edit.from) + edit.text + value.slice(edit.to));
    requestAnimationFrame(() => target.setSelectionRange(edit.start, edit.end));
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    const target = event.currentTarget;
    const { selectionStart: start, selectionEnd: end } = target;
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') {
      leaving.current = true;
      return;
    }
    if (event.key === 'Shift') return;
    const exit = leaving.current;
    leaving.current = false;
    if (event.key === 'Tab' && !exit && !event.ctrlKey && !event.altKey && !event.metaKey) {
      event.preventDefault();
      const edit = (event.shiftKey ? outdent : indent)(value, start, end, indentUnit(language));
      if (event.shiftKey && value.slice(edit.from, edit.to) === edit.text) return;
      apply(target, edit);
      return;
    }
    if (event.key !== 'Enter') return;
    if (event.ctrlKey || event.metaKey) {
      if (!onRun) return;
      event.preventDefault();
      onRun();
      return;
    }
    if (event.shiftKey || event.altKey) return;
    event.preventDefault();
    apply(target, newLine(value, start, end, language));
  }

  return (
    <div className="code-editor">
      <label className="sr-only" htmlFor={fieldId}>
        {label}
      </label>
      <div className="code-editor-numbers" aria-hidden="true">
        {Array.from({ length: Math.max(lines, minRows) }, (_, index) => (
          <span key={index} data-empty={index >= lines || undefined}>
            {index + 1}
          </span>
        ))}
      </div>
      <div className="code-editor-field">
        <pre aria-hidden="true">
          <HighlightedCode code={value} language={language} />
          {'\n'}
        </pre>
        <textarea
          id={fieldId}
          value={value}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => {
            leaving.current = false;
          }}
        />
      </div>
    </div>
  );
}
