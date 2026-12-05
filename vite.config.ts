import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // O Tesseract busca o modelo pelo nome fixo do idioma.
        assetFileNames: asset => asset.names.includes('por.traineddata.gz')
          ? 'assets/ocr/por.traineddata.gz'
          : 'assets/[name]-[hash][extname]',
      },
    },
  },
})
