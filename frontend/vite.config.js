import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // dist/.vite/manifest.json maps each page's source file to its built chunks; scripts/prerender.mjs
  // reads it to add preload hints to every page (and then deletes it).
  build: {
    manifest: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          // One file for all icons instead of a tiny file per icon per page.
          groups: [{ name: 'icons', test: /node_modules[\\/]lucide-react/ }],
        },
      },
    },
  },
  server: {
    port: 5180,
  }
})
