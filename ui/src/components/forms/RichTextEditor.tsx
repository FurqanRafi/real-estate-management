'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import DOMPurify from 'dompurify';
import { safeUrl } from '../../utils/safeUrl';
import { cn } from '../../utils/cn';

export interface RichTextEditorProps {
  value?: string;
  defaultValue?: string;
  onChange?: (html: string, plainText: string) => void;
  label?: string;
  placeholder?: string;
  error?: string;
  helperText?: string;
  minHeight?: number;
  maxLength?: number;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  className?: string;
  containerClassName?: string;
  id?: string;
}

interface ToolbarAction {
  id: string;
  label: string;
  title: string;
  command: string;
  value?: string;
}

const TOOLBAR_GROUPS: readonly (readonly ToolbarAction[])[] = [
  [
    { id: 'bold', label: 'B', title: 'Bold (Ctrl+B)', command: 'bold' },
    { id: 'italic', label: 'I', title: 'Italic (Ctrl+I)', command: 'italic' },
    { id: 'underline', label: 'U', title: 'Underline (Ctrl+U)', command: 'underline' },
    { id: 'strike', label: 'S', title: 'Strikethrough', command: 'strikeThrough' },
  ],
  [
    { id: 'h2', label: 'H2', title: 'Heading 2', command: 'formatBlock', value: 'H2' },
    { id: 'h3', label: 'H3', title: 'Heading 3', command: 'formatBlock', value: 'H3' },
    { id: 'p', label: '¶', title: 'Paragraph', command: 'formatBlock', value: 'P' },
  ],
  [
    { id: 'ul', label: '• List', title: 'Bulleted list', command: 'insertUnorderedList' },
    { id: 'ol', label: '1. List', title: 'Numbered list', command: 'insertOrderedList' },
    { id: 'quote', label: '❝', title: 'Blockquote', command: 'formatBlock', value: 'BLOCKQUOTE' },
  ],
  [
    { id: 'undo', label: '↶', title: 'Undo', command: 'undo' },
    { id: 'redo', label: '↷', title: 'Redo', command: 'redo' },
    { id: 'clear', label: 'Tx', title: 'Clear formatting', command: 'removeFormat' },
  ],
];

function cleanHtml(html: string) {
  const content = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p', 'div', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'span', 'a',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote', 'ol', 'ul', 'li', 'pre', 'code', 'sub', 'sup',
    ],
    ALLOWED_ATTR: ['href', 'title'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    RETURN_DOM_FRAGMENT: true,
  });
  const container = document.createElement('div');
  if (!content) return container;
  for (const link of content.querySelectorAll('a[href]')) {
    if (!safeUrl(link.getAttribute('href') ?? '')) link.removeAttribute('href');
  }
  container.append(content);
  return container;
}

export const RichTextEditor = forwardRef<HTMLDivElement, RichTextEditorProps>(
  (
    {
      value: controlledValue,
      defaultValue = '',
      onChange,
      label,
      placeholder = 'Write property listing overview, highlights, or broker remarks…',
      error,
      helperText,
      minHeight = 160,
      maxLength,
      disabled = false,
      readOnly = false,
      required = false,
      className,
      containerClassName,
      id,
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const editorId = id ?? generatedId;
    const errorId = `${editorId}-error`;
    const helperId = `${editorId}-helper`;

    const editorRef = useRef<HTMLDivElement | null>(null);
    const [plainText, setPlainText] = useState('');
    const initialized = useRef(false);
    const [isFocused, setIsFocused] = useState(false);

    const setRefs = useCallback(
      (node: HTMLDivElement | null) => {
        editorRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    useEffect(() => {
      const el = editorRef.current;
      if (!el || isFocused || (initialized.current && controlledValue === undefined)) return;
      const clean = cleanHtml(controlledValue ?? defaultValue);
      initialized.current = true;
      setPlainText(clean.textContent ?? '');
      if (el.innerHTML !== clean.innerHTML) el.replaceChildren(...Array.from(clean.childNodes));
    }, [controlledValue, defaultValue, isFocused]);

    const emitChange = () => {
      const el = editorRef.current;
      if (!el) return;
      const clean = cleanHtml(el.innerHTML);
      const html = clean.innerHTML;
      const text = clean.textContent ?? '';
      setPlainText(text);
      onChange?.(html === '<br>' ? '' : html, text);
    };

    const runCommand = (action: ToolbarAction) => {
      if (disabled || readOnly) return;
      editorRef.current?.focus();
      document.execCommand(action.command, false, action.value);
    };

    const insertLink = () => {
      if (disabled || readOnly) return;
      const url = safeUrl(window.prompt('Enter link URL (https://...)') ?? '');
      if (!url) return;
      editorRef.current?.focus();
      document.execCommand('createLink', false, url);
    };

    const wordCount = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
    const charCount = plainText.length;
    const isEmpty = charCount === 0;

    return (
      <div className={cn('flex w-full flex-col gap-1.5', containerClassName)}>
        {label && (
          <label htmlFor={editorId} className="text-sm font-medium text-ui-text">
            {label}
            {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
          </label>
        )}

        <div
          className={cn(
            'overflow-hidden rounded-xl border bg-ui-card transition-colors',
            isFocused && 'border-ui-primary ring-2 ring-ui-ring/35',
            error ? 'border-ui-danger' : 'border-ui-line',
            disabled && 'bg-ui-bg opacity-65',
            className,
          )}
        >
          {!readOnly && (
            <div
              role="toolbar"
              aria-label="Text formatting"
              className="flex flex-wrap items-center gap-1 border-b border-ui-line bg-ui-surface-subtle px-2.5 py-1.5"
            >
              {TOOLBAR_GROUPS.map((group, gIdx) => (
                <div key={gIdx} className="flex items-center gap-0.5">
                  {gIdx > 0 && <span className="mx-1 h-4 w-px bg-ui-line" aria-hidden="true" />}
                  {group.map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      disabled={disabled}
                      title={action.title}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => runCommand(action)}
                      className={cn(
                        'rounded-md px-2 py-1 text-xs font-semibold text-ui-text transition-colors hover:bg-ui-primary/10 hover:text-ui-primary disabled:opacity-40 cursor-pointer',
                        action.id === 'italic' && 'italic',
                        action.id === 'underline' && 'underline',
                        action.id === 'strike' && 'line-through',
                      )}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              ))}
              <span className="mx-1 h-4 w-px bg-ui-line" aria-hidden="true" />
              <button
                type="button"
                disabled={disabled}
                title="Insert link"
                onMouseDown={(e) => e.preventDefault()}
                onClick={insertLink}
                className="rounded-md px-2 py-1 text-xs font-semibold text-ui-text transition-colors hover:bg-ui-primary/10 hover:text-ui-primary disabled:opacity-40 cursor-pointer"
              >
                Link
              </button>
            </div>
          )}

          <div className="relative">
            {isEmpty && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-3 text-sm text-ui-muted/70"
              >
                {placeholder}
              </span>
            )}
            <div
              ref={setRefs}
              id={editorId}
              role="textbox"
              aria-multiline="true"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : helperText ? helperId : undefined}
              contentEditable={!disabled && !readOnly}
              suppressContentEditableWarning
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onInput={emitChange}
              onPaste={(event) => {
                if (disabled || readOnly) return;
                event.preventDefault();
                const html = event.clipboardData.getData('text/html');
                if (html) document.execCommand('insertHTML', false, cleanHtml(html).innerHTML);
                else document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
              }}
              onDrop={(event) => {
                event.preventDefault();
                if (disabled || readOnly) return;
                event.currentTarget.focus();
                document.execCommand('insertText', false, event.dataTransfer.getData('text/plain'));
              }}
              style={{ minHeight }}
              className={cn(
                'px-4 py-3 text-sm leading-relaxed text-ui-text focus:outline-none',
                '[&_h2]:text-lg [&_h2]:font-bold [&_h2]:my-1.5',
                '[&_h3]:text-base [&_h3]:font-semibold [&_h3]:my-1',
                '[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5',
                '[&_blockquote]:border-l-3 [&_blockquote]:border-ui-secondary [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-ui-muted',
                '[&_a]:text-ui-secondary [&_a]:underline',
              )}
            />
          </div>

          <div className="flex items-center justify-between border-t border-ui-line bg-ui-surface-subtle/60 px-3 py-1.5 text-[11px] text-ui-muted tabular-nums">
            <span>{wordCount} word{wordCount === 1 ? '' : 's'}</span>
            <span
              className={cn(
                maxLength !== undefined && charCount > maxLength && 'font-semibold text-ui-danger',
              )}
            >
              {maxLength !== undefined ? `${charCount}/${maxLength} chars` : `${charCount} chars`}
            </span>
          </div>
        </div>

        {error ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-ui-danger">
            {error}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-ui-muted">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  },
);

RichTextEditor.displayName = 'RichTextEditor';
