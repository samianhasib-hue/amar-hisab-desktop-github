const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', Object.freeze({
  appVersion: '1.0.0',
  loadState(key) {
    return ipcRenderer.sendSync('db:get-state', String(key));
  },
  saveState(key, value) {
    return ipcRenderer.sendSync('db:set-state', { key: String(key), value: String(value) });
  },
  saveBackup(payload) {
    return ipcRenderer.invoke('backup:save', payload);
  },
  openBackup() {
    return ipcRenderer.invoke('backup:open');
  },
  readXlsx(arrayBuffer) {
    return ipcRenderer.invoke('import:read-xlsx', arrayBuffer);
  }
}));
