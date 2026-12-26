/** Resolve relative paths against a fixed base so SSR and browsers agree. */
export function safeUrl(raw?: string, kind: 'link' | 'file' | 'pdf' = 'link') {
  const value = raw?.trim();
  if (!value) return;
  try {
    const url = new URL(value, 'https://example.invalid/');
    if (url.protocol === 'https:' || url.protocol === 'http:') return value;
    if (kind === 'link' && (url.protocol === 'tel:' || url.protocol === 'mailto:')) return value;
    if (kind !== 'link' && url.protocol === 'blob:' && url.origin !== 'null') return value;
    if (kind === 'pdf' && /^data:application\/pdf;base64,/i.test(value)) return value;
  } catch {
    return;
  }
}
