'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { jsonToCsv, csvToJson } = require('./index');
test('round trips quote-containing rows', () => { const rows = [{ name: 'Ada "A"', age: 37, active: true }]; assert.deepEqual(csvToJson(jsonToCsv(rows).trimEnd()), rows); });
test('rejects inconsistent CSV rows', () => assert.throws(() => csvToJson('a,b\n1\n')));
test('rejects nested objects', () => assert.throws(() => jsonToCsv([{ a: { b: 1 } }])));
