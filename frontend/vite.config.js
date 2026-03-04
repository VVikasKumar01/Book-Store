import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Serve static assets from the root-level public/ folder
  // (where frames/ezgif-frame-*.jpg lives)
  publicDir: path.resolve(__dirname, '../public'),
})

