const { app, BrowserWindow } = require('electron')
const path = require('node:path')

function createWindow() {
  const win = new BrowserWindow({ width: 1280, height: 820, minWidth: 360, minHeight: 600, autoHideMenuBar: true })
  win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}
app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => BrowserWindow.getAllWindows().length === 0 && createWindow())
})
app.on('window-all-closed', () => process.platform !== 'darwin' && app.quit())
