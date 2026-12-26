'use client';

import { useEffect, useState } from 'react';

export function useObjectUrl(file?: Blob) {
  const [preview, setPreview] = useState<{ file: Blob; url: string }>();

  useEffect(() => {
    let active = true;
    const url = file && URL.createObjectURL(file);
    // Only publish a URL if this preview is still mounted after the commit.
    queueMicrotask(() => {
      if (active) setPreview(file && url ? { file, url } : undefined);
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);

  return file && preview?.file === file ? preview.url : undefined;
}
