const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'app', 'index.html'), 'utf8');

test('desktop app keeps the legacy finance modules', () => {
  for (const marker of ['function homeV()', 'function moneyV()', 'function expV()', 'function bktV()', 'function danV()', 'function histV()']) {
    assert.ok(html.includes(marker), `missing ${marker}`);
  }
});

test('desktop app includes calculator and safe import preview', () => {
  for (const marker of ['function calcEvaluate(', 'function aiHandleFile(', 'function aiApplyImport(', 'Import Preview', 'readXlsx']) {
    assert.ok(html.includes(marker), `missing ${marker}`);
  }
});

test('desktop shell uses isolated renderer and local database', () => {
  const main = fs.readFileSync(path.join(__dirname, '..', 'electron', 'main.cjs'), 'utf8');
  assert.match(main, /contextIsolation:\s*true/);
  assert.match(main, /nodeIntegration:\s*false/);
  assert.match(main, /better-sqlite3/);
  assert.match(main, /amar-hisab\.sqlite/);
});
