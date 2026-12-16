const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pawpal', {
  screen: () => ipcRenderer.sendSync('pet:get-screen'),
  move: (x, y) => ipcRenderer.send('pet:move', x, y),
  onPause: (callback) => ipcRenderer.on('pet:pause', (_event, paused) => callback(paused)),
  onScreenChanged: (callback) => ipcRenderer.on('pet:screen-changed', (_event, bounds) => callback(bounds)),
});
