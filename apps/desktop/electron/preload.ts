import { contextBridge, ipcRenderer } from 'electron'
import type { AuthStore } from '../src/types/auth'

// Exponer las funciones
contextBridge.exposeInMainWorld('api', {
    getAuth: () => ipcRenderer.invoke("auth:get") as Promise<AuthStore | null>,
    saveAuth: (auth: AuthStore) => ipcRenderer.invoke("auth:save", auth) as Promise<boolean>,
    removeAuth: () => ipcRenderer.invoke("auth:remove") as Promise<boolean>
});