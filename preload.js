const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('raceReady', {
  // Window controls
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close:    () => ipcRenderer.send('window-close'),

  // Navigation
  openExternal: (url) => ipcRenderer.send('open-external', url),

  // Download folder
  getDownloadDir:      () => ipcRenderer.invoke('get-download-dir'),
  openDownloadsFolder: () => ipcRenderer.send('open-downloads-folder'),
  getDownloadedFiles:  () => ipcRenderer.invoke('get-downloaded-files'),

  // Launch an already-downloaded installer
  launchFile: (filePath) => ipcRenderer.send('launch-file', filePath),

  // Install pipeline
  downloadAndInstall: (software) => ipcRenderer.invoke('download-and-install', software),
  cancelDownload:     (id)       => ipcRenderer.send('cancel-download', id),
  onInstallProgress:  (callback) => {
    ipcRenderer.on('install-progress', (event, data) => callback(data))
  },

  // Utilities
  chooseDirectory: () => ipcRenderer.invoke('choose-directory'),
})
