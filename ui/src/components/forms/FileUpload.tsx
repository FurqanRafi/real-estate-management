'use client';

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from 'react';
import { cn } from '../../utils/cn';
import { formatFileSize } from '../../utils/formatters';
import { Badge } from '../data-display/Badge';
import { Spinner } from '../feedback/Spinner';
import {
  AlertCircleIcon,
  CheckCircleIcon,
  DownloadIcon,
  FileTextIcon,
  RefreshIcon,
  ReplaceIcon,
  TrashIcon,
  UploadCloudIcon,
} from '../icons/Icons';

export type UploadedFileStatus = 'idle' | 'uploading' | 'uploaded' | 'error';

export interface UploadedFileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  /** Original browser File instance when newly selected */
  file?: File;
  /** Remote URL or object preview URL */
  url?: string;
  status?: UploadedFileStatus;
  /** Upload progress percentage (0 - 100) */
  progress?: number;
  errorMessage?: string;
}

export interface FileRejection {
  file: File;
  reason: 'file-too-large' | 'file-invalid-type' | 'too-many-files';
  message: string;
}

export interface FileListProps {
  files: readonly UploadedFileItem[];
  onRemove?: (id: string) => void;
  onReplace?: (item: UploadedFileItem) => void;
  onRetry?: (item: UploadedFileItem) => void;
  onPreview?: (item: UploadedFileItem) => void;
  layout?: 'list' | 'grid';
  disabled?: boolean;
  className?: string;
}

function getFileExtension(name: string): string {
  const idx = name.lastIndexOf('.');
  if (idx <= 0 || idx === name.length - 1) return 'FILE';
  return name.slice(idx + 1).toUpperCase().slice(0, 5);
}

function isImageFile(item: UploadedFileItem): boolean {
  if (item.type.startsWith('image/')) return true;
  return /\.(png|jpe?g|gif|webp|svg|avif)$/i.test(item.name);
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept || !accept.trim()) return true;
  const patterns = accept
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  if (patterns.length === 0) return true;

  const mime = file.type.toLowerCase();
  const name = file.name.toLowerCase();

  return patterns.some((pattern) => {
    if (pattern.startsWith('.')) {
      return name.endsWith(pattern);
    }
    if (pattern.endsWith('/*')) {
      return mime.startsWith(pattern.slice(0, -1));
    }
    return mime === pattern;
  });
}

function FileThumbnail({ item }: { item: UploadedFileItem }) {
  const isImage = isImageFile(item);

  const objectUrl = useMemo(() => {
    if (!isImage || item.url || !item.file) return null;
    return URL.createObjectURL(item.file);
  }, [isImage, item.url, item.file]);

  useEffect(() => {
    if (!objectUrl) return;
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  const previewSrc = item.url ?? objectUrl;

  if (isImage && previewSrc) {
    return (
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-ui-line bg-ui-bg">
        <img
          src={previewSrc}
          alt={item.name}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const ext = getFileExtension(item.name);

  return (
    <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-lg border border-ui-primary/15 bg-ui-primary/8 text-ui-primary">
      <FileTextIcon className="h-4 w-4" />
      <span className="mt-0.5 text-[9px] font-bold leading-none tracking-tight">{ext}</span>
    </div>
  );
}

/**
 * Standalone uploaded file display list/grid — works both inside FileUpload
 * and independently to display existing attachments fetched from an API.
 */
export function FileList({
  files,
  onRemove,
  onReplace,
  onRetry,
  onPreview,
  layout = 'list',
  disabled = false,
  className,
}: FileListProps) {
  if (files.length === 0) return null;

  return (
    <ul
      aria-label="Uploaded files"
      className={cn(
        layout === 'grid'
          ? 'grid grid-cols-1 gap-2.5 sm:grid-cols-2'
          : 'flex flex-col gap-2',
        className,
      )}
    >
      {files.map((item) => {
        const status = item.status ?? 'uploaded';
        const progress = Math.max(0, Math.min(100, item.progress ?? (status === 'uploaded' ? 100 : 0)));

        return (
          <li
            key={item.id}
            className={cn(
              'group relative flex items-center gap-3 rounded-xl border bg-ui-card p-3 transition-colors',
              status === 'error'
                ? 'border-ui-danger-border bg-ui-danger-bg/40'
                : 'border-ui-line hover:border-ui-primary/35',
            )}
          >
            <FileThumbnail item={item} />

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {onPreview ? (
                  <button
                    type="button"
                    onClick={() => onPreview(item)}
                    className="truncate text-left text-sm font-medium text-ui-text hover:text-ui-primary hover:underline cursor-pointer"
                  >
                    {item.name}
                  </button>
                ) : item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate text-sm font-medium text-ui-text hover:text-ui-primary hover:underline"
                  >
                    {item.name}
                  </a>
                ) : (
                  <span className="truncate text-sm font-medium text-ui-text">{item.name}</span>
                )}
              </div>

              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-ui-muted">
                <span className="tabular-nums">{formatFileSize(item.size)}</span>
                {status === 'uploading' && (
                  <span className="inline-flex items-center gap-1 font-medium text-ui-primary">
                    <Spinner size="xs" tone="primary" />
                    <span className="tabular-nums">{progress}%</span>
                  </span>
                )}
                {status === 'uploaded' && (
                  <span className="inline-flex items-center gap-1 font-medium text-ui-success">
                    <CheckCircleIcon className="h-3.5 w-3.5" />
                    Uploaded
                  </span>
                )}
                {status === 'idle' && (
                  <Badge variant="outline" size="sm">Ready</Badge>
                )}
                {status === 'error' && (
                  <span className="inline-flex items-center gap-1 font-medium text-ui-danger">
                    <AlertCircleIcon className="h-3.5 w-3.5" />
                    {item.errorMessage ?? 'Upload failed'}
                  </span>
                )}
              </div>

              {status === 'uploading' && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-ui-line">
                  <div
                    className="h-full rounded-full bg-ui-secondary transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {status === 'error' && onRetry && !disabled && (
                <button
                  type="button"
                  onClick={() => onRetry(item)}
                  aria-label={`Retry uploading ${item.name}`}
                  className="rounded-lg p-1.5 text-ui-muted transition-colors hover:bg-ui-surface-subtle hover:text-ui-primary cursor-pointer"
                >
                  <RefreshIcon className="h-4 w-4" />
                </button>
              )}

              {onReplace && !disabled && (
                <button
                  type="button"
                  onClick={() => onReplace(item)}
                  title="Replace file"
                  aria-label={`Replace ${item.name}`}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-ui-muted transition-colors hover:bg-ui-primary/10 hover:text-ui-primary cursor-pointer"
                >
                  <ReplaceIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Replace</span>
                </button>
              )}

              {item.url && status === 'uploaded' && (
                <a
                  href={item.url}
                  download={item.name}
                  title="Download file"
                  aria-label={`Download ${item.name}`}
                  className="rounded-lg p-1.5 text-ui-muted transition-colors hover:bg-ui-surface-subtle hover:text-ui-primary"
                >
                  <DownloadIcon className="h-4 w-4" />
                </a>
              )}

              {onRemove && !disabled && (
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  title="Remove file"
                  aria-label={`Remove ${item.name}`}
                  className="rounded-lg p-1.5 text-ui-muted transition-colors hover:bg-ui-danger-bg hover:text-ui-danger cursor-pointer"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export interface FileUploadProps {
  /** Controlled uploaded file items */
  files?: readonly UploadedFileItem[];
  /** Initial files when uncontrolled */
  defaultFiles?: readonly UploadedFileItem[];
  /** Called whenever the file list changes (add or remove) */
  onFilesChange?: (files: UploadedFileItem[]) => void;
  /** Called specifically with newly accepted browser File objects (e.g. to trigger an API upload) */
  onUpload?: (acceptedFiles: UploadedFileItem[]) => void;
  /** Called when one or more files fail accept/size/maxFiles validation */
  onReject?: (rejections: FileRejection[]) => void;
  /** Called when a user replaces an existing file with a newly chosen file */
  onReplace?: (previousItem: UploadedFileItem, replacementItem: UploadedFileItem) => void;
  onRetry?: (item: UploadedFileItem) => void;
  onPreview?: (item: UploadedFileItem) => void;
  /** Allows replacing an already-uploaded file in-place (default: true) */
  replaceable?: boolean;
  label?: string;
  description?: string;
  helperText?: string;
  error?: string;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  /** Max file size in bytes (default: 10 MB) */
  maxSizeBytes?: number;
  variant?: 'dropzone' | 'compact';
  listLayout?: 'list' | 'grid';
  showFileList?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  containerClassName?: string;
  id?: string;
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  (
    {
      files: controlledFiles,
      defaultFiles = [],
      onFilesChange,
      onUpload,
      onReject,
      onReplace,
      onRetry,
      onPreview,
      replaceable = true,
      label,
      description,
      helperText,
      error,
      accept,
      multiple = true,
      maxFiles,
      maxSizeBytes = 10 * 1024 * 1024,
      variant = 'dropzone',
      listLayout = 'list',
      showFileList = true,
      disabled = false,
      required = false,
      className,
      containerClassName,
      id,
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const inputRef = useRef<HTMLInputElement | null>(null);
    const replaceInputRef = useRef<HTMLInputElement | null>(null);
    const replacingIdRef = useRef<string | null>(null);
    const idCounterRef = useRef(0);
    const [isDragging, setIsDragging] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [internalFiles, setInternalFiles] = useState<UploadedFileItem[]>(() => [...defaultFiles]);

    const currentFiles = controlledFiles ?? internalFiles;

    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (typeof forwardedRef === 'function') forwardedRef(node);
        else if (forwardedRef) forwardedRef.current = node;
      },
      [forwardedRef],
    );

    const commitFiles = useCallback(
      (next: UploadedFileItem[]) => {
        if (controlledFiles === undefined) {
          setInternalFiles(next);
        }
        onFilesChange?.(next);
      },
      [controlledFiles, onFilesChange],
    );

    const processIncomingFiles = useCallback(
      (incomingList: FileList | File[]) => {
        if (disabled) return;
        const incoming = Array.from(incomingList);
        if (incoming.length === 0) return;

        const accepted: UploadedFileItem[] = [];
        const rejections: FileRejection[] = [];
        const existingCount = multiple ? currentFiles.length : 0;

        for (const file of incoming) {
          if (!matchesAccept(file, accept)) {
            rejections.push({
              file,
              reason: 'file-invalid-type',
              message: `"${file.name}" is not an allowed file type (${accept}).`,
            });
            continue;
          }

          if (maxSizeBytes > 0 && file.size > maxSizeBytes) {
            rejections.push({
              file,
              reason: 'file-too-large',
              message: `"${file.name}" exceeds the ${formatFileSize(maxSizeBytes)} size limit.`,
            });
            continue;
          }

          if (maxFiles !== undefined && existingCount + accepted.length >= maxFiles) {
            rejections.push({
              file,
              reason: 'too-many-files',
              message: `Maximum of ${maxFiles} file${maxFiles === 1 ? '' : 's'} allowed.`,
            });
            continue;
          }

          idCounterRef.current += 1;
          accepted.push({
            id: `file-${Date.now()}-${idCounterRef.current}`,
            name: file.name,
            size: file.size,
            type: file.type,
            file,
            status: onUpload ? 'uploading' : 'uploaded',
            progress: onUpload ? 0 : 100,
          });
        }

        if (rejections.length > 0) {
          setValidationError(rejections[0].message);
          onReject?.(rejections);
        } else {
          setValidationError(null);
        }

        if (accepted.length > 0) {
          const next = multiple ? [...currentFiles, ...accepted] : [accepted[0]];
          commitFiles(next);
          onUpload?.(multiple ? accepted : [accepted[0]]);
        }
      },
      [accept, commitFiles, currentFiles, disabled, maxFiles, maxSizeBytes, multiple, onReject, onUpload],
    );

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) {
        processIncomingFiles(event.target.files);
      }
      event.target.value = '';
    };

    const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      if (!disabled) setIsDragging(true);
    };

    const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setIsDragging(false);
      }
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      if (event.dataTransfer.files) {
        processIncomingFiles(event.dataTransfer.files);
      }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        inputRef.current?.click();
      }
    };

    const handleRemove = (targetId: string) => {
      const next = currentFiles.filter((f) => f.id !== targetId);
      commitFiles(next);
      setValidationError(null);
    };

    const handleTriggerReplace = (item: UploadedFileItem) => {
      if (disabled) return;
      replacingIdRef.current = item.id;
      replaceInputRef.current?.click();
    };

    const handleReplaceInputChange = (event: ChangeEvent<HTMLInputElement>) => {
      const targetId = replacingIdRef.current;
      replacingIdRef.current = null;
      const newFile = event.target.files?.[0];
      event.target.value = '';

      if (!targetId || !newFile || disabled) return;

      const previousItem = currentFiles.find((f) => f.id === targetId);
      if (!previousItem) return;

      if (!matchesAccept(newFile, accept)) {
        const rejection: FileRejection = {
          file: newFile,
          reason: 'file-invalid-type',
          message: `"${newFile.name}" is not an allowed file type (${accept}).`,
        };
        setValidationError(rejection.message);
        onReject?.([rejection]);
        return;
      }

      if (maxSizeBytes > 0 && newFile.size > maxSizeBytes) {
        const rejection: FileRejection = {
          file: newFile,
          reason: 'file-too-large',
          message: `"${newFile.name}" exceeds the ${formatFileSize(maxSizeBytes)} size limit.`,
        };
        setValidationError(rejection.message);
        onReject?.([rejection]);
        return;
      }

      setValidationError(null);
      idCounterRef.current += 1;
      const replacement: UploadedFileItem = {
        id: `file-${Date.now()}-${idCounterRef.current}`,
        name: newFile.name,
        size: newFile.size,
        type: newFile.type,
        file: newFile,
        status: onUpload ? 'uploading' : 'uploaded',
        progress: onUpload ? 0 : 100,
      };

      const next = currentFiles.map((item) => (item.id === targetId ? replacement : item));
      commitFiles(next);
      onReplace?.(previousItem, replacement);
      onUpload?.([replacement]);
    };

    const displayedError = error ?? validationError ?? undefined;
    const constraintsHint = [
      accept ? `Accepted: ${accept}` : null,
      maxSizeBytes > 0 ? `Max ${formatFileSize(maxSizeBytes)}` : null,
      maxFiles ? `Up to ${maxFiles} file${maxFiles === 1 ? '' : 's'}` : null,
    ]
      .filter(Boolean)
      .join(' • ');

    return (
      <div className={cn('flex w-full flex-col gap-2.5', containerClassName)}>
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-ui-text">
            {label}
            {required && <span className="ml-0.5 text-ui-danger" aria-hidden="true">*</span>}
          </label>
        )}

        <input
          ref={setRefs}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={handleInputChange}
          className="sr-only"
        />

        {replaceable && (
          <input
            ref={replaceInputRef}
            type="file"
            accept={accept}
            disabled={disabled}
            onChange={handleReplaceInputChange}
            aria-hidden="true"
            tabIndex={-1}
            className="sr-only"
          />
        )}

        {variant === 'compact' ? (
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            aria-describedby={displayedError ? errorId : helperText ? helperId : undefined}
            onClick={() => !disabled && inputRef.current?.click()}
            onKeyDown={handleKeyDown}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'flex items-center justify-between gap-3 rounded-xl border border-dashed bg-ui-card px-4 py-3 transition-all',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring',
              disabled ? 'cursor-not-allowed bg-ui-bg opacity-60' : 'cursor-pointer',
              isDragging
                ? 'border-ui-secondary bg-ui-secondary/8'
                : displayedError
                  ? 'border-ui-danger bg-ui-danger-bg/30'
                  : 'border-ui-line hover:border-ui-primary/50 hover:bg-ui-surface-subtle',
              className,
            )}
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ui-primary/10 text-ui-primary">
                <UploadCloudIcon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ui-text">
                  {description ?? 'Drop files here or click to browse'}
                </p>
                {constraintsHint && (
                  <p className="truncate text-xs text-ui-muted">{constraintsHint}</p>
                )}
              </div>
            </div>

            <span className="shrink-0 rounded-lg bg-ui-primary-gradient px-3 py-1.5 text-xs font-medium text-ui-primary-foreground shadow-xs">
              Browse
            </span>
          </div>
        ) : (
          <div
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            aria-describedby={displayedError ? errorId : helperText ? helperId : undefined}
            onClick={() => !disabled && inputRef.current?.click()}
            onKeyDown={handleKeyDown}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-ui-card px-6 py-8 text-center transition-all',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring',
              disabled ? 'cursor-not-allowed bg-ui-bg opacity-60' : 'cursor-pointer',
              isDragging
                ? 'border-ui-secondary bg-ui-secondary/8 scale-[1.005]'
                : displayedError
                  ? 'border-ui-danger bg-ui-danger-bg/30'
                  : 'border-ui-line hover:border-ui-primary/50 hover:bg-ui-surface-subtle/70',
              className,
            )}
          >
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-full transition-colors',
                isDragging
                  ? 'bg-ui-secondary text-ui-secondary-foreground'
                  : 'bg-ui-primary/10 text-ui-primary',
              )}
            >
              <UploadCloudIcon className="h-6 w-6" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-ui-text">
                <span className="text-ui-secondary underline underline-offset-2">Click to upload</span>{' '}
                or drag and drop
              </p>
              <p className="text-xs text-ui-muted">
                {description ?? constraintsHint ?? 'Any file format supported'}
              </p>
            </div>
          </div>
        )}

        {displayedError ? (
          <p id={errorId} role="alert" className="text-xs font-medium text-ui-danger">
            {displayedError}
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-ui-muted">
            {helperText}
          </p>
        ) : null}

        {showFileList && currentFiles.length > 0 && (
          <FileList
            files={currentFiles}
            onRemove={handleRemove}
            onReplace={replaceable ? handleTriggerReplace : undefined}
            onRetry={onRetry}
            onPreview={onPreview}
            layout={listLayout}
            disabled={disabled}
          />
        )}
      </div>
    );
  },
);

FileUpload.displayName = 'FileUpload';
