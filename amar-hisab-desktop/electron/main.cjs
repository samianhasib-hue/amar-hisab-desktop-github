const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const Database = require('better-sqlite3');
const ExcelJS = require('exceljs');

let db;

function openDatabase() {
  const dbPath = path.join(app.getPath('userData'), 'amar-hisab.sqlite');
  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS app_state (
      state_key TEXT PRIMARY KEY,
      state_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS app_meta (
      meta_key TEXT PRIMARY KEY,
      meta_value TEXT NOT NULL
    );
  `);
  db.prepare(`INSERT INTO app_meta(meta_key, meta_value) VALUES ('schema_version', '1')
    ON CONFLICT(meta_key) DO NOTHING`).run();
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 980,
    minHeight: 700,
    show: false,
    backgroundColor: '#f2f6f4',
    title: 'আমার হিসাব',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webviewTag: false
    }
  });

  win.once('ready-to-show', () => win.show());
  win.loadFile(path.join(__dirname, '..', 'app', 'index.html'));
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) event.preventDefault();
  });
}

ipcMain.on('db:get-state', (event, key) => {
  try {
    const row = db.prepare('SELECT state_json FROM app_state WHERE state_key = ?').get(String(key));
    event.returnValue = row ? row.state_json : null;
  } catch (error) {
    event.returnValue = null;
  }
});

ipcMain.on('db:set-state', (event, payload) => {
  try {
    const stmt = db.prepare(`INSERT INTO app_state(state_key, state_json, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(state_key) DO UPDATE SET state_json=excluded.state_json, updated_at=CURRENT_TIMESTAMP`);
    stmt.run(String(payload.key), String(payload.value));
    event.returnValue = true;
  } catch (error) {
    event.returnValue = false;
  }
});

ipcMain.handle('backup:save', async (_event, payload) => {
  const result = await dialog.showSaveDialog({
    title: 'হিসাবের ব্যাকআপ সংরক্ষণ করুন',
    defaultPath: payload.defaultPath || 'amar-hisab-backup.json',
    filters: [{ name: 'JSON Backup', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  fs.writeFileSync(result.filePath, payload.content, 'utf8');
  return { canceled: false, filePath: result.filePath };
});

ipcMain.handle('backup:open', async () => {
  const result = await dialog.showOpenDialog({
    title: 'ব্যাকআপ ফাইল নির্বাচন করুন',
    properties: ['openFile'],
    filters: [{ name: 'JSON Backup', extensions: ['json'] }]
  });
  if (result.canceled || !result.filePaths[0]) return { canceled: true };
  return { canceled: false, content: fs.readFileSync(result.filePaths[0], 'utf8'), filePath: result.filePaths[0] };
});

ipcMain.handle('import:read-xlsx', async (_event, arrayBuffer) => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Buffer.from(arrayBuffer));
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error('Excel ফাইলে কোনো worksheet পাওয়া যায়নি।');
  const headers = [];
  sheet.getRow(1).eachCell({ includeEmpty: true }, (cell, col) => {
    headers[col] = String(cell.text || cell.value || '').trim();
  });
  if (!headers.some(Boolean)) throw new Error('প্রথম সারিতে কলামের নাম থাকতে হবে।');
  const records = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const record = {};
    headers.forEach((header, col) => {
      if (!header) return;
      const cell = row.getCell(col);
      let value = cell.value;
      if (value && typeof value === 'object' && value.result !== undefined) value = value.result;
      if (value instanceof Date) value = value.toISOString();
      else if (value && typeof value === 'object' && value.text) value = value.text;
      record[header] = value == null ? '' : value;
    });
    if (Object.values(record).some(value => String(value).trim() !== '')) records.push(record);
  });
  return records;
});

app.whenReady().then(() => {
  openDatabase();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (db) db.close();
  if (process.platform !== 'darwin') app.quit();
});
