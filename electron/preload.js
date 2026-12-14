const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('charmyDesktop', {
  // Window management
  moveWindow: (deltaX, deltaY) => ipcRenderer.send('window-move', { deltaX, deltaY }),
  setPosition: (x, y) => ipcRenderer.send('window-set-position', { x, y }),
  setSize: (width, height) => ipcRenderer.send('window-set-size', { width, height }),
  snapTop: () => ipcRenderer.send('window-snap-top'),
  getPosition: () => ipcRenderer.invoke('window-get-position'),
  minimize: () => ipcRenderer.send('window-minimize'),
  close: () => ipcRenderer.send('window-close'),
  toggleAlwaysOnTop: () => ipcRenderer.invoke('window-toggle-always-on-top'),
  getAlwaysOnTop: () => ipcRenderer.invoke('window-get-always-on-top'),
  
  // Settings persistence
  saveSettings: (settings) => ipcRenderer.invoke('settings-save', settings),
  loadSettings: () => ipcRenderer.invoke('settings-load'),

  // Environment check
  isElectron: true,
});
