// Run with node --test tests/component-data.test.mjs on Node 22.18+.
import assert from 'node:assert/strict';
import test from 'node:test';
import { exportCsv, parseRecords } from '../ui/src/utils/records.ts';
import { safeUrl } from '../ui/src/utils/safeUrl.ts';

const keys = ['id', 'title', 'city', 'price'];
const listing = { id: 'A102', title: 'Garden, "Residence"\nTower A', city: 'Lahore', price: '18500000' };

test('CSV round trip preserves multiline titles, commas, quotes and reordered columns', () => {
  const rows = [listing, { ...listing, id: 'B203', title: 'Park view' }];
  assert.deepEqual(parseRecords('\uFEFF' + exportCsv([...keys].reverse(), rows), 'csv', keys), rows);
});

test('CSV validation rejects broken quoting, uneven rows, duplicate and unexpected headers', () => {
  for (const csv of [
    'id,title,city,price\nA102,"Garden residence,18500000',
    'id,title,city,price\nA102,Garden residence,18500000',
    'id,title,city,city\nA102,Garden residence,Lahore,Lahore',
    'id,title,city,price,extra\nA102,Garden residence,Lahore,18500000,a',
  ]) assert.throws(() => parseRecords(csv, 'csv', keys));
});

test('CSV export protects formula-like strings while retaining numeric cells', () => {
  const csv = exportCsv(['name', 'amount'], [{ name: ' =Budget', amount: -20 }]);
  assert.deepEqual(parseRecords(csv, 'csv', ['name', 'amount']), [{ name: "' =Budget", amount: '-20' }]);
});

test('JSON imports only flat records with the expected fields', () => {
  const json = JSON.stringify([{ ...listing, price: 18500000 }]);
  assert.deepEqual(parseRecords(json, 'json', keys), [listing]);
  for (const item of [null, 1, [], {}, { ...listing, price: {} }, { ...listing, extra: 1 }]) {
    assert.throws(() => parseRecords(JSON.stringify([item]), 'json', keys));
  }
  assert.throws(() => parseRecords('[]', 'json', keys));
});

test('URL handling retains relative paths, web links and PDF previews', () => {
  for (const url of ['/listings/1', '#details', 'https://example.org', 'mailto:agent@example.org']) {
    assert.equal(safeUrl(url), url);
  }
  assert.equal(safeUrl('file:///document', 'file'), undefined);
  assert.equal(safeUrl('data:text/plain,hello', 'pdf'), undefined);
  assert.equal(safeUrl('data:application/pdf;base64,JVBERg==', 'pdf'), 'data:application/pdf;base64,JVBERg==');
  assert.equal(safeUrl('mailto:agent@example.org', 'file'), undefined);
});
