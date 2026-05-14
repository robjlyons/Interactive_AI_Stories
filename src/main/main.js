const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');

const store = new Store();

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(__dirname, '../../dist/index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('get-settings', () => {
  return store.get('settings', {});
});

ipcMain.handle('save-settings', (event, settings) => {
  store.set('settings', settings);
  return true;
});

ipcMain.handle('save-story', (event, { filename, content }) => {
  const userDataPath = app.getPath('userData');
  const storiesPath = path.join(userDataPath, 'stories');
  
  if (!fs.existsSync(storiesPath)) {
    fs.mkdirSync(storiesPath, { recursive: true });
  }
  
  const filePath = path.join(storiesPath, filename);
  fs.writeFileSync(filePath, JSON.stringify(content, null, 2));
  return filePath;
});

ipcMain.handle('load-stories', () => {
  const userDataPath = app.getPath('userData');
  const storiesPath = path.join(userDataPath, 'stories');
  
  if (!fs.existsSync(storiesPath)) {
    return [];
  }
  
  const files = fs.readdirSync(storiesPath);
  return files.filter(f => f.endsWith('.json')).map(f => {
    const content = fs.readFileSync(path.join(storiesPath, f), 'utf-8');
    return JSON.parse(content);
  });
});

ipcMain.handle('export-file', async (event, { filename, content, type }) => {
  const { filePath } = await dialog.showSaveDialog({
    defaultPath: filename,
    filters: [
      { name: type.toUpperCase(), extensions: [type] }
    ]
  });
  
  if (filePath) {
    if (type === 'pdf' || type === 'docx') {
        fs.writeFileSync(filePath, Buffer.from(content));
    } else {
        fs.writeFileSync(filePath, content);
    }
    return true;
  }
  return false;
});
