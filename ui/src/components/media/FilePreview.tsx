'use client';

import { useState } from 'react';
import { safeUrl } from '../../utils/safeUrl';
import { useObjectUrl } from '../../hooks/useObjectUrl';
import { cn } from '../../utils/cn';
import { formatFileSize } from '../../utils/formatters';
import { Badge } from '../data-display/Badge';
import { Button } from '../primitives/Button';
import { DownloadIcon, FileTextIcon } from '../icons/Icons';

export interface FilePreviewProps {
  name: string;
  url?: string;
  file?: File;
  mimeType?: string;
  size?: number;
  textContent?: string;
  height?: number;
  className?: string;
}

function detectKind(name: string, mime?: string): 'image' | 'pdf' | 'video' | 'audio' | 'text' | 'other' {
  const m = (mime ?? '').toLowerCase();
  const n = name.toLowerCase();
  if (m.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg|avif)$/.test(n)) return 'image';
  if (m === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (m.startsWith('video/') || /\.(mp4|webm|ogg|mov)$/.test(n)) return 'video';
  if (m.startsWith('audio/') || /\.(mp3|wav|ogg|m4a)$/.test(n)) return 'audio';
  if (m.startsWith('text/') || /\.(txt|md|csv|json|ts|tsx|js|css|html)$/.test(n)) return 'text';
  return 'other';
}

export function FilePreview({
  name,
  url,
  file,
  mimeType,
  size,
  textContent,
  height = 380,
  className,
}: FilePreviewProps) {
  const [zoom, setZoom] = useState(100);

  const objectUrl = useObjectUrl(url ? undefined : file);
  const resolvedType = mimeType ?? file?.type;
  const resolvedSize = size ?? file?.size;
  const kind = detectKind(name, resolvedType);
  const resolvedUrl = safeUrl(url, kind === 'pdf' ? 'pdf' : 'file') ?? objectUrl;
  const canEmbedPdf = kind === 'pdf' && (!objectUrl || file?.type === 'application/pdf');

  return (
    <div className={cn('overflow-hidden ui-raised min-w-0 rounded-2xl', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ui-line bg-ui-surface-subtle px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <FileTextIcon className="h-4 w-4 shrink-0 text-ui-primary" />
          <span className="truncate text-sm font-semibold text-ui-text">{name}</span>
          {resolvedSize !== undefined && (
            <Badge variant="outline" size="sm">
              {formatFileSize(resolvedSize)}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {kind === 'image' && (
            <div className="inline-flex items-center gap-1 rounded-lg border border-ui-line bg-ui-card px-1.5 py-0.5 text-xs">
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => setZoom((z) => Math.max(50, z - 25))}
                className="px-1 font-semibold text-ui-muted hover:text-ui-text cursor-pointer"
              >
                −
              </button>
              <span className="min-w-10 text-center font-mono text-[11px]">{zoom}%</span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => setZoom((z) => Math.min(200, z + 25))}
                className="px-1 font-semibold text-ui-muted hover:text-ui-text cursor-pointer"
              >
                +
              </button>
            </div>
          )}

          {resolvedUrl && (
            <a
              href={resolvedUrl}
              download={name}
              className="inline-flex items-center gap-1.5 rounded-lg border border-ui-line bg-ui-card px-2.5 py-1 text-xs font-medium text-ui-text hover:border-ui-primary/40"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Download
            </a>
          )}
        </div>
      </div>

      <div
        className="flex items-center justify-center overflow-auto bg-ui-bg/60 p-4"
        style={{ height }}
      >
        {kind === 'image' && resolvedUrl ? (
          <img
            src={resolvedUrl}
            alt={name}
            style={{ transform: `scale(${zoom / 100})` }}
            className="max-h-full max-w-full rounded-lg object-contain shadow-sm transition-transform duration-150"
          />
        ) : canEmbedPdf && resolvedUrl ? (
          <iframe
            src={resolvedUrl}
            title={name}
            className="h-full w-full rounded-lg border border-ui-line bg-white"
          />
        ) : kind === 'video' && resolvedUrl ? (
          <video src={resolvedUrl} controls className="max-h-full max-w-full rounded-lg" />
        ) : kind === 'audio' && resolvedUrl ? (
          <audio src={resolvedUrl} controls className="w-full max-w-md" />
        ) : kind === 'text' && textContent !== undefined ? (
          <pre className="h-full w-full overflow-auto rounded-lg border border-ui-line bg-ui-card p-4 font-mono text-xs text-ui-text">
            {textContent}
          </pre>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ui-primary/10 text-ui-primary">
              <FileTextIcon className="h-7 w-7" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ui-text">{name}</p>
              <p className="mt-0.5 text-xs text-ui-muted">
                Inline preview is not available for this file format.
              </p>
            </div>
            {resolvedUrl && (
              <a href={resolvedUrl} download={name}>
                <Button size="sm" leftIcon={<DownloadIcon className="h-4 w-4" />}>
                  Download File
                </Button>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
