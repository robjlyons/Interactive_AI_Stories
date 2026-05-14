const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  saveStory: (data) => ipcRenderer.invoke('save-story', data),
  loadStories: () => ipcRenderer.invoke('load-stories'),
  exportFile: (data) => ipcRenderer.invoke('export-file', data),
});
