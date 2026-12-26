'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { exportCsv, parseRecords } from '../../utils/records';
import { cn } from '../../utils/cn';
import { Badge } from '../data-display/Badge';
import { Alert } from '../feedback/Alert';
import { Button } from '../primitives/Button';
import { DownloadIcon, UploadCloudIcon } from '../icons/Icons';

export interface ImportExportColumn {
  key: string;
  label: string;
}

export interface ImportExportProps<TRecord extends Record<string, unknown> = Record<string, string>> {
  entityName?: string;
  columns: readonly ImportExportColumn[];
  data?: readonly TRecord[];
  onImport?: (rows: Record<string, string>[]) => void | Promise<void>;
  onExport?: (format: 'csv' | 'json') => void;
  className?: string;
}

function triggerDownload(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function ImportExport<TRecord extends Record<string, unknown> = Record<string, string>>({
  entityName = 'Records',
  columns,
  data = [],
  onImport,
  onExport,
  className,
}: ImportExportProps<TRecord>) {
  const keys = columns.map((column) => column.key);
  const readId = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedRows, setParsedRows] = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  const handleExport = (format: 'csv' | 'json') => {
    if (onExport) {
      onExport(format);
      return;
    }

    const slug = entityName.toLowerCase().replace(/\s+/g, '-');
    if (format === 'json') {
      triggerDownload(JSON.stringify(data, keys, 2), `${slug}.json`, 'application/json');
      return;
    }

    triggerDownload(exportCsv(keys, data), `${slug}.csv`, 'text/csv;charset=utf-8;');
  };

  const handleTemplateDownload = () => {
    const slug = entityName.toLowerCase().replace(/\s+/g, '-');
    const headerLine = exportCsv(keys, []);
    triggerDownload(`${headerLine}\n`, `${slug}-template.csv`, 'text/csv;charset=utf-8;');
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || isImporting) return;

    const id = ++readId.current;
    setError(null);
    setParsedRows([]);
    setFileName(file.name);

    const format = file.name.split('.').pop()?.toLowerCase();
    if (!/\.(csv|json)$/i.test(file.name) || (format !== 'csv' && format !== 'json')) {
      setError('Choose a CSV or JSON file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Choose a file of 10 MB or less.');
      return;
    }
    try {
      const text = await file.text();
      if (readId.current === id) setParsedRows(parseRecords(text, format, keys));
    } catch (err) {
      if (readId.current !== id) return;
      setError(err instanceof Error && !(err instanceof SyntaxError)
        ? err.message : 'Could not parse file. Ensure valid CSV or JSON format.');
    }
  };

  const confirmImport = async () => {
    if (!onImport || isImporting || parsedRows.length === 0) return;
    setError(null);
    setIsImporting(true);
    try {
      await onImport(parsedRows);
      setParsedRows([]);
      setFileName(null);
    } catch {
      setError('Import failed. Review the records and try again.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className={cn('overflow-hidden ui-raised min-w-0 rounded-2xl', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ui-line px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-ui-text">Import &amp; Export {entityName}</h3>
          <p className="text-xs text-ui-muted">
            Export {data.length} record{data.length === 1 ? '' : 's'} or bulk import via CSV / JSON.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<DownloadIcon className="h-3.5 w-3.5" />}
            onClick={() => handleExport('csv')}
          >
            Export CSV
          </Button>
          <Button
            size="sm"
            variant="outline"
            leftIcon={<DownloadIcon className="h-3.5 w-3.5" />}
            onClick={() => handleExport('json')}
          >
            Export JSON
          </Button>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.json"
          disabled={isImporting}
          onChange={(e) => void handleFileChange(e)}
          className="sr-only"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-ui-line bg-ui-surface-subtle/60 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ui-primary/10 text-ui-primary">
              <UploadCloudIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-ui-text">
                {fileName ? `Selected: ${fileName}` : `Upload ${entityName} (.csv or .json)`}
              </p>
              <p className="text-xs text-ui-muted">
                Expected columns: {columns.map((c) => c.key).join(', ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" onClick={handleTemplateDownload}>
              CSV Template
            </Button>
            <Button size="sm" variant="secondary" disabled={isImporting} onClick={() => fileInputRef.current?.click()}>
              Choose File
            </Button>
          </div>
        </div>

        {error && <Alert variant="danger" title="Import Error" description={error} />}

        {parsedRows.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="success" dot>
                {parsedRows.length} row{parsedRows.length === 1 ? '' : 's'} ready to import
              </Badge>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={isImporting}
                  onClick={() => {
                    setError(null);
                    setParsedRows([]);
                    setFileName(null);
                  }}
                >
                  Clear
                </Button>
                {onImport && (
                  <Button size="sm" variant="primary" isLoading={isImporting} onClick={() => void confirmImport()}>
                    Confirm Import
                  </Button>
                )}
              </div>
            </div>

            <div className="max-h-48 overflow-auto rounded-lg border border-ui-line">
              <table className="w-full border-collapse text-xs">
                <thead className="bg-ui-surface-subtle text-left text-ui-muted">
                  <tr>
                    {columns.map((col) => (
                      <th key={col.key} className="border-b border-ui-line px-3 py-2 font-semibold">
                        {col.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ui-line">
                  {parsedRows.slice(0, 5).map((row, rIdx) => (
                    <tr key={rIdx}>
                      {columns.map((col) => (
                        <td key={col.key} className="px-3 py-1.5 text-ui-text">
                          {row[col.key] ?? '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
