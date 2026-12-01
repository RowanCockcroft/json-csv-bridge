'use strict';
function csvCell(value) { if (value === null || value === undefined) return ''; if (typeof value === 'object') throw new Error('Nested objects are not supported'); const text = String(value); return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text; }
function jsonToCsv(records) {
  if (!Array.isArray(records)) throw new Error('Input must be an array');
  if (!records.length) return '';
  const keys = [...new Set(records.flatMap(row => { if (!row || Array.isArray(row) || typeof row !== 'object') throw new Error('Rows must be objects'); return Object.keys(row); }))];
  return [keys.map(csvCell).join(','), ...records.map(row => keys.map(key => csvCell(row[key])).join(','))].join('\n') + '\n';
}
function parseCsvLine(line) {
  const cells = []; let value = ''; let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') { if (quoted && line[i + 1] === '"') { value += '"'; i++; } else quoted = !quoted; }
    else if (c === ',' && !quoted) { cells.push(value); value = ''; }
    else value += c;
  }
  if (quoted) throw new Error('Unclosed CSV quote');
  cells.push(value); return cells;
}
function convertValue(value) { if (value === '') return null; if (/^-?(?:\d+\.?\d*|\.\d+)$/.test(value)) return Number(value); if (value === 'true') return true; if (value === 'false') return false; return value; }
function csvToJson(csv) {
  const lines = String(csv).replace(/\r/g, '').split('\n').filter(Boolean);
  if (!lines.length) return [];
  const headers = parseCsvLine(lines[0]);
  if (headers.some(x => !x) || new Set(headers).size !== headers.length) throw new Error('Invalid CSV headers');
  return lines.slice(1).map(line => { const cells = parseCsvLine(line); if (cells.length !== headers.length) throw new Error('Inconsistent CSV columns'); return Object.fromEntries(headers.map((key, i) => [key, convertValue(cells[i])])); });
}
if (require.main === module) {
  const fs = require('node:fs'); const [command, input, output] = process.argv.slice(2);
  try {
    if (!['to-csv', 'to-json'].includes(command) || !input || !output) throw new Error('Usage: node index.js <to-csv|to-json> <input> <output>');
    const result = command === 'to-csv' ? jsonToCsv(JSON.parse(fs.readFileSync(input, 'utf8'))) : JSON.stringify(csvToJson(fs.readFileSync(input, 'utf8')), null, 2) + '\n';
    fs.writeFileSync(output, result); console.log('Wrote ' + output);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { jsonToCsv, csvToJson };
