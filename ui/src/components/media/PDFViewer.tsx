'use client';

import { useRef, useState } from 'react';
import { safeUrl } from '../../utils/safeUrl';
import { cn } from '../../utils/cn';
import { DownloadIcon, FileTextIcon } from '../icons/Icons';

export interface PDFViewerProps {
  /** Direct PDF URL or Blob URL */
  src: string;
  title?: string;
  initialPage?: number;
  height?: number;
  showToolbar?: boolean;
  className?: string;
}

export function PDFViewer({
  src,
  title = 'Property Agreement.pdf',
  initialPage = 1,
  height = 520,
  showToolbar = true,
  className,
}: PDFViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(initialPage);
  const [zoom, setZoom] = useState(100);

  const href = safeUrl(src, 'pdf');
  const iframeSrc = href ? `${href.split('#')[0]}#page=${page}&zoom=${zoom}&toolbar=0` : undefined;

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen();
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex flex-col overflow-hidden ui-raised min-w-0 rounded-2xl',
        className,
      )}
    >
      {showToolbar && (
        <div className="bg-ui-primary-gradient flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-ui-primary-foreground">
          <div className="flex min-w-0 items-center gap-2">
            <FileTextIcon className="h-4 w-4 shrink-0 text-ui-secondary-hover" />
            <span className="truncate text-sm font-medium">{title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2 py-1">
              <span className="opacity-80">Page</span>
              <input
                type="number"
                min={1}
                value={page}
                onChange={(e) => setPage(Math.max(1, Number(e.target.value) || 1))}
                aria-label="Page number"
                className="w-12 rounded bg-white/15 px-1.5 py-0.5 text-center font-mono text-xs text-white focus:outline-none"
              />
            </label>

            <div className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-1.5 py-1">
              <button
                type="button"
                aria-label="Zoom out PDF"
                onClick={() => setZoom((z) => Math.max(50, z - 25))}
                className="px-1 font-bold hover:text-ui-secondary-hover cursor-pointer"
              >
                −
              </button>
              <span className="min-w-10 text-center font-mono">{zoom}%</span>
              <button
                type="button"
                aria-label="Zoom in PDF"
                onClick={() => setZoom((z) => Math.min(200, z + 25))}
                className="px-1 font-bold hover:text-ui-secondary-hover cursor-pointer"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={toggleFullscreen}
              className="rounded-lg bg-white/10 px-2.5 py-1 font-medium hover:bg-white/20 cursor-pointer"
            >
              Fullscreen
            </button>

            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg bg-white/10 px-2.5 py-1 font-medium hover:bg-white/20"
            >
              Open
            </a>

            <a
              href={href}
              download={title}
              aria-label="Download PDF"
              className="inline-flex items-center gap-1 rounded-lg bg-ui-secondary px-2.5 py-1 font-medium text-ui-secondary-foreground hover:bg-ui-secondary-hover"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              Save
            </a>
          </div>
        </div>
      )}

      <div className="relative bg-ui-bg" style={{ height }}>
        <iframe
          key={iframeSrc}
          src={iframeSrc}
          title={title}
          className="h-full w-full border-0 bg-white"
        />
      </div>
    </div>
  );
}
