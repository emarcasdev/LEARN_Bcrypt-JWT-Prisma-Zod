import { app, BrowserWindow, ipcMain, screen } from 'electron'
import path from 'node:path'
import { saveAuth, getAuth, removeAuth } from './authStore'
import type { AuthStore } from '../src/types/auth'

let win: BrowserWindow | null = null

// Crear la ventana principal
function createWindow() {
  win = new BrowserWindow({
    width: 1920,
    height: 1080,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  })

  // Cargar la URL del servidor de desarrollo de Vite
  if (process.env.VITE_DEV_SERVER_URL) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    // Cargar el index.html generado por Vite
    win.loadFile(path.join(__dirname, '../../dist/index.html'))
  }

  // Cerrar la ventana cuando se cierra la aplicación
  win.on('closed', () => (win = null))
}

// Iniciamos electron
app.whenReady().then(() => {
  // Guardar el token y el usuario
  ipcMain.handle("auth:save", async (_e, payload: AuthStore) => {
    try {
      if (!payload?.token || !payload?.user) {
        throw new Error("No se han proporcionado datos de autenticación");
      }
      await saveAuth(payload);
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  });
  // Obtener el token y el usuario
  ipcMain.handle("auth:get", async () => getAuth());
  // Eliminar el token y el usuario
  ipcMain.handle("auth:remove", async () => {
    try {
      await removeAuth();
      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  });

  // Crear la ventana principal
  createWindow();
})