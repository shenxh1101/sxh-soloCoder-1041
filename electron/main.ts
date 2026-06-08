import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import * as path from 'path'
import * as fs from 'fs'

const isDev = process.env.NODE_ENV === 'development'

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: '门店经营数据可视化',
    show: false
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDesc) => {
    console.error(`[Electron] 页面加载失败: ${errorCode} - ${errorDesc}`)
    
    if (isDev) {
      mainWindow.loadURL(`data:text/html;charset=utf-8,
        <html>
          <body style="background:#1e293b;color:#f1f5f9;font-family:system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;margin:0;padding:20px;text-align:center;">
            <h1 style="font-size:24px;margin-bottom:10px;">❌ 开发服务器连接失败</h1>
            <p style="color:#94a3b8;margin-bottom:20px;">无法连接到 http://localhost:5173</p>
            <p style="color:#64748b;font-size:14px;margin-bottom:10px;">请检查：</p>
            <ul style="color:#64748b;font-size:14px;text-align:left;">
              <li>Vite 开发服务器是否已启动</li>
              <li>端口 5173 是否被占用</li>
              <li>运行 npm run dev 是否有错误</li>
            </ul>
            <p style="color:#64748b;font-size:12px;margin-top:20px;">错误代码: ${errorCode}</p>
            <button onclick="location.reload()" style="margin-top:20px;padding:10px 20px;background:#3b82f6;color:white;border:none;border-radius:6px;cursor:pointer;font-size:14px;">重试</button>
          </body>
        </html>
      `)
    } else {
      dialog.showErrorBox(
        '应用启动失败',
        `无法加载应用页面：${errorDesc}\n\n请重新安装应用或联系技术支持。`
      )
    }
  })

  mainWindow.webContents.on('did-finish-load', () => {
    console.log(`[Electron] 页面加载完成`)
    mainWindow.setTitle('门店经营数据可视化')
  })

  const loadApp = async () => {
    if (isDev) {
      console.log(`[Electron] 开发模式，正在连接 http://localhost:5173`)
      console.log(`[Electron] NODE_ENV=${process.env.NODE_ENV}`)
      
      let retryCount = 0
      const maxRetries = 10
      const retryDelay = 2000

      const tryLoad = async () => {
        try {
          await mainWindow.loadURL('http://localhost:5173')
        } catch (error) {
          retryCount++
          if (retryCount < maxRetries) {
            console.log(`[Electron] 连接失败，${retryDelay / 1000}秒后重试 (${retryCount}/${maxRetries})...`)
            setTimeout(tryLoad, retryDelay)
          } else {
            console.error(`[Electron] 已重试 ${maxRetries} 次，无法连接到开发服务器`)
          }
        }
      }
      
      tryLoad()
    } else {
      const distPath = path.join(__dirname, '../dist/index.html')
      console.log(`[Electron] 生产模式，正在加载 ${distPath}`)
      
      if (!fs.existsSync(distPath)) {
        dialog.showErrorBox(
          '应用文件缺失',
          `找不到应用文件：${distPath}\n\n请先运行 npm run build 构建前端资源。`
        )
        return
      }
      
      await mainWindow.loadFile(distPath)
    }
  }

  loadApp()
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('select-file', async (_event, filters: Electron.FileFilter[]) => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile'],
    filters
  })
  return result
})

ipcMain.handle('read-file', async (_event, filePath: string) => {
  try {
    const data = fs.readFileSync(filePath)
    return { success: true, data: Array.from(data) }
  } catch (error) {
    return { success: false, error: (error as Error).message }
  }
})

ipcMain.handle('save-file', async (_event, data: string, defaultPath: string) => {
  const result = await dialog.showSaveDialog({
    defaultPath,
    filters: [{ name: 'JSON', extensions: ['json'] }]
  })
  
  if (!result.canceled && result.filePath) {
    fs.writeFileSync(result.filePath, data)
    return { success: true, path: result.filePath }
  }
  return { success: false, canceled: true }
})

ipcMain.handle('export-image', async (_event, dataUrl: string, defaultPath: string) => {
  const result = await dialog.showSaveDialog({
    defaultPath,
    filters: [{ name: 'PNG', extensions: ['png'] }]
  })
  
  if (!result.canceled && result.filePath) {
    const base64Data = dataUrl.replace(/^data:image\/png;base64,/, '')
    fs.writeFileSync(result.filePath, base64Data, 'base64')
    return { success: true, path: result.filePath }
  }
  return { success: false, canceled: true }
})

ipcMain.handle('toggle-fullscreen', () => {
  const win = BrowserWindow.getFocusedWindow()
  if (win) {
    win.setFullScreen(!win.isFullScreen())
    return win.isFullScreen()
  }
  return false
})

process.on('uncaughtException', (error) => {
  console.error('[Electron] 未捕获的异常:', error)
  dialog.showErrorBox(
    '应用运行错误',
    `发生未预期的错误：${error.message}\n\n应用将退出。`
  )
  app.quit()
})

process.on('unhandledRejection', (reason) => {
  console.error('[Electron] 未处理的 Promise 拒绝:', reason)
})
