import Papa from 'papaparse';

export function exportCsv(keys: string[], rows: readonly Record<string, unknown>[]) {
  return Papa.unparse([keys, ...rows.map((row) => keys.map((key) => row[key]))], {
    // Protect spreadsheet users even when whitespace precedes a formula.
    escapeFormulae: /^\s*[=+@\-\t\r\n]/,
  });
}

export function parseRecords(text: string, format: 'json' | 'csv', keys: string[]) {
  const expected = new Set(keys);
  const validateKeys = (fields: string[]) => {
    if (
      !fields.length || fields.length !== expected.size ||
      new Set(fields).size !== fields.length ||
      fields.some((key) => !key || !expected.has(key) || ['__proto__', 'constructor', 'prototype'].includes(key))
    ) {
      throw new Error('Use the expected columns exactly once each.');
    }
  };

  if (format === 'json') {
    const records: unknown = JSON.parse(text);
    if (!Array.isArray(records) || !records.length) {
      throw new Error('JSON must contain a non-empty array of records.');
    }
    return records.map((row) => {
      if (!row || typeof row !== 'object' || Array.isArray(row)) {
        throw new Error('Each JSON record must be an object.');
      }
      validateKeys(Object.keys(row));
      return Object.fromEntries(keys.map((key) => {
        const value = row[key];
        if (value !== null && typeof value === 'object') {
          throw new Error('Nested JSON values are not supported.');
        }
        return [key, String(value ?? '')] as const;
      }));
    });
  }

  const { data, errors } = Papa.parse<string[]>(text, { delimiter: ',', skipEmptyLines: 'greedy' });
  if (errors.length) throw new Error('Invalid CSV. Check the quotation marks and try again.');
  if (data.length < 2) throw new Error('No data rows found in CSV file.');
  const headers = data[0].map((key) => key.trim());
  validateKeys(headers);
  return data.slice(1).map((cells, index) => {
    if (cells.length !== headers.length) {
      throw new Error(`Record ${index + 1} has an incorrect number of fields.`);
    }
    return Object.fromEntries(headers.map((key, i) => [key, cells[i]]));
  });
}
