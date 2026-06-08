import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  selectFile: (filters: Electron.FileFilter[]) => ipcRenderer.invoke('select-file', filters),
  readFile: (filePath: string) => ipcRenderer.invoke('read-file', filePath),
  saveFile: (data: string, defaultPath: string) => ipcRenderer.invoke('save-file', data, defaultPath),
  exportImage: (dataUrl: string, defaultPath: string) => ipcRenderer.invoke('export-image', dataUrl, defaultPath),
  toggleFullscreen: () => ipcRenderer.invoke('toggle-fullscreen')
})

export interface ElectronAPI {
  selectFile: (filters: Electron.FileFilter[]) => Promise<Electron.OpenDialogReturnValue>
  readFile: (filePath: string) => Promise<{ success: boolean; data?: number[]; error?: string }>
  saveFile: (data: string, defaultPath: string) => Promise<{ success: boolean; path?: string; canceled?: boolean }>
  exportImage: (dataUrl: string, defaultPath: string) => Promise<{ success: boolean; path?: string; canceled?: boolean }>
  toggleFullscreen: () => Promise<boolean>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
