'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, ImageIcon, Star, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Modal } from '../feedback/Modal';
import { FileUpload, type FileUploadProps, type UploadedFileItem } from '../forms/FileUpload';

export interface GalleryImage {
  src: string | File;
  alt: string;
}

function Photo({ src, alt, className }: GalleryImage & { className: string }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (typeof src === 'string' || !ref.current) return;
    const url = URL.createObjectURL(src);
    ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [src]);
  return (
    // Object URLs from local uploads are only available in this browser.
    // eslint-disable-next-line @next/next/no-img-element
    <img ref={ref} src={typeof src === 'string' ? src : undefined} alt={alt} className={className} />
  );
}

export interface ImageGalleryProps {
  images: readonly GalleryImage[];
  index?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
}

export function ImageGallery({ images, index, onIndexChange, className }: ImageGalleryProps) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  const active = Math.min(Math.max(0, index ?? selected), images.length - 1);
  const image = images[active];
  function change(i: number) {
    const next = (i + images.length) % images.length;
    setSelected(next);
    onIndexChange?.(next);
  }
  if (!image)
    return (
      <div
        className={cn(
          'ui-well grid min-h-44 place-content-center justify-items-center gap-2 rounded-xl text-sm text-ui-muted',
          className,
        )}
      >
        <ImageIcon size={22} />
        No images yet
      </div>
    );

  const arrows = images.length > 1 && (
    <>
      <button
        type="button"
        aria-label="Previous image"
        className="ui-trigger absolute top-1/2 left-3 -translate-y-1/2"
        onClick={() => change(active - 1)}
      >
        <ChevronLeft size={16} />
      </button>
      <button
        type="button"
        aria-label="Next image"
        className="ui-trigger absolute top-1/2 right-3 -translate-y-1/2"
        onClick={() => change(active + 1)}
      >
        <ChevronRight size={16} />
      </button>
    </>
  );
  return (
    <div className={cn('min-w-0 space-y-3', className)}>
      <div className="ui-well relative overflow-hidden rounded-xl">
        <Photo {...image} className="h-52 w-full object-contain" />
        <button
          type="button"
          aria-label="Enlarge image"
          className="ui-trigger absolute top-3 right-3"
          onClick={() => setOpen(true)}
        >
          <Expand size={15} />
        </button>
        {arrows}
      </div>
      <div className="flex gap-3 overflow-auto p-1">
        {images.map((photo, i) => (
          <button
            type="button"
            key={i}
            aria-label={'Show image ' + (i + 1)}
            aria-pressed={i === active}
            onClick={() => change(i)}
            className={cn(
              'shrink-0 overflow-hidden rounded-lg',
              i === active && 'ring-2 ring-ui-ring ring-offset-2',
            )}
          >
            <Photo {...photo} className="h-12 w-16 object-cover" />
          </button>
        ))}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} size="xl" title={image.alt || 'Image preview'}>
        <div className="relative">
          <Photo {...image} className="max-h-[65dvh] w-full object-contain" />
          {arrows}
        </div>
      </Modal>
    </div>
  );
}

export type ImageUploaderProps = Omit<
  FileUploadProps,
  'showFileList' | 'listLayout' | 'multiple' | 'accept'
>;

/** The first item in the ordered file list is the cover. */
export function ImageUploader({
  files,
  defaultFiles = [],
  onFilesChange,
  disabled,
  ...props
}: ImageUploaderProps) {
  const [local, setLocal] = useState<readonly UploadedFileItem[]>(defaultFiles);
  const current = files ?? local;
  function commit(next: UploadedFileItem[]) {
    setLocal(next);
    onFilesChange?.(next);
  }
  return (
    <div className="space-y-3">
      <FileUpload
        label="Images"
        description="Drop images here or browse files"
        {...props}
        accept="image/*"
        multiple
        files={current}
        disabled={disabled}
        showFileList={false}
        onFilesChange={commit}
      />
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-3">
        {current.map((file, i) => (
          <li key={file.id} className="ui-raised relative min-w-0 rounded-xl p-1">
            {(file.url || file.file) && (
              <Photo
                src={file.url ?? file.file!}
                alt={file.name}
                className="h-20 w-full rounded-lg object-cover"
              />
            )}
            <p className="truncate px-1 py-1 text-xs">{file.name}</p>
            <button
              type="button"
              className="absolute top-2 right-2 rounded-full bg-ui-card p-1"
              disabled={disabled}
              aria-label={'Remove ' + file.name}
              onClick={() => commit(current.filter((f) => f !== file))}
            >
              <X size={14} />
            </button>
            <button
              type="button"
              className="flex w-full items-center justify-center gap-1 p-1 text-xs text-ui-secondary-hover"
              disabled={disabled || i === 0}
              onClick={() => commit([file, ...current.filter((f) => f !== file)])}
            >
              <Star size={13} fill={i ? 'none' : 'currentColor'} />
              {i ? 'Set as cover' : 'Cover'}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
