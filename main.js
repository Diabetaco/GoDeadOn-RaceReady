const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const https = require('https')
const http = require('http')
const { spawn } = require('child_process')
const os = require('os')

let mainWindow
const activeDownloads = new Map()

// Persistent download folder in the user's Documents
const DOWNLOAD_DIR = path.join(os.homedir(), 'Documents', 'RaceReady Downloads')
if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR, { recursive: true })

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 900,
    minHeight: 650,
    frame: false,
    backgroundColor: '#0d0d0d',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  })

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'))

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools()
  }
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  app.quit()
})

// ── Window controls ────────────────────────────────────────────────────────
ipcMain.on('window-minimize', () => mainWindow.minimize())
ipcMain.on('window-maximize', () => {
  if (mainWindow.isMaximized()) mainWindow.unmaximize()
  else mainWindow.maximize()
})
ipcMain.on('window-close', () => mainWindow.close())

// ── Open external URL in browser ───────────────────────────────────────────
ipcMain.on('open-external', (event, url) => {
  shell.openExternal(url)
})

// ── Return download folder path ────────────────────────────────────────────
ipcMain.handle('get-download-dir', () => DOWNLOAD_DIR)

// ── Open the download folder in Explorer ──────────────────────────────────
ipcMain.on('open-downloads-folder', () => {
  shell.openPath(DOWNLOAD_DIR)
})

// ── Launch an already-downloaded installer ────────────────────────────────
ipcMain.on('launch-file', (event, filePath) => {
  if (fs.existsSync(filePath)) {
    spawn(filePath, [], { detached: true, stdio: 'ignore' }).unref()
  }
})

// ── Check which catalog files are already downloaded ─────────────────────
ipcMain.handle('get-downloaded-files', () => {
  try {
    return fs.readdirSync(DOWNLOAD_DIR)
  } catch {
    return []
  }
})

// ── Download and install ───────────────────────────────────────────────────
ipcMain.handle('download-and-install', async (event, software) => {
  const filename = software.filename || `${software.id}-installer.exe`
  const destPath = path.join(DOWNLOAD_DIR, filename)

  return new Promise((resolve, reject) => {
    const sendProgress = (progress, status, filePath) => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('install-progress', {
          id: software.id,
          progress,
          status,
          filePath: filePath || null,
        })
      }
    }

    sendProgress(0, 'downloading')

    const downloadUrl = software.downloadUrl
    const protocol = downloadUrl.startsWith('https') ? https : http
    const file = fs.createWriteStream(destPath)

    const request = protocol.get(downloadUrl, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        file.close()
        fs.unlink(destPath, () => {})
        const redirected = { ...software, downloadUrl: response.headers.location }
        ipcMain.emit('download-and-install', event, redirected)
        resolve({ success: false, redirect: response.headers.location })
        return
      }

      if (response.statusCode !== 200) {
        file.close()
        fs.unlink(destPath, () => {})
        reject(new Error(`Download failed: HTTP ${response.statusCode}`))
        return
      }

      const totalSize = parseInt(response.headers['content-length'], 10)
      let downloaded = 0

      response.on('data', (chunk) => {
        downloaded += chunk.length
        if (totalSize) {
          sendProgress(Math.round((downloaded / totalSize) * 80), 'downloading')
        }
      })

      response.pipe(file)

      file.on('finish', () => {
        file.close(() => {
          sendProgress(80, 'installing')
          const silentArgs = software.silentArgs || []
          const installer = spawn(destPath, silentArgs, { detached: true })

          installer.on('close', (code) => {
            sendProgress(100, 'complete', destPath)
            resolve({ success: true, code, filePath: destPath })
          })

          installer.on('error', (err) => {
            sendProgress(0, 'error')
            reject(err)
          })
        })
      })
    })

    request.on('error', (err) => {
      file.close()
      fs.unlink(destPath, () => {})
      sendProgress(0, 'error')
      reject(err)
    })

    activeDownloads.set(software.id, request)
  })
})

// ── Cancel a download ──────────────────────────────────────────────────────
ipcMain.on('cancel-download', (event, id) => {
  const req = activeDownloads.get(id)
  if (req) {
    req.destroy()
    activeDownloads.delete(id)
  }
})

// ── Open save dialog ───────────────────────────────────────────────────────
ipcMain.handle('choose-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Choose Download Folder',
  })
  return result.filePaths[0] || null
})
