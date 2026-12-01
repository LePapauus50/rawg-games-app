import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { rawgDevProxy } from './server/viteRawgPlugin.js'

export default defineConfig({
  plugins: [react(), rawgDevProxy()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    globals: true,
  },
})
