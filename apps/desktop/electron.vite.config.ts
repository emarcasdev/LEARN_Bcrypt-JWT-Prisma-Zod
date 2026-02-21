import { defineConfig } from 'electron-vite'
import vue from '@vitejs/plugin-vue'
import path from 'node:path'

export default defineConfig({
  main: {
    build: {
      outDir: 'dist-electron/main',
      lib: { entry: 'electron/main.ts' }
    }
  },
  preload: {
    build: {
      outDir: 'dist-electron/preload',
      lib: { entry: 'electron/preload.ts' },
      rollupOptions: {
        output: {
          format: 'cjs',
          entryFileNames: 'preload.cjs'
        }
      }
    }
  },
  renderer: {
    plugins: [vue()],
    root: '.',
    envDir: path.resolve(__dirname, '../..'),
    build: {
      outDir: 'dist',
      rollupOptions: {
        input: path.resolve(__dirname, 'index.html')
      }
    }
  }
})