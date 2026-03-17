import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/chatbot': 'http://localhost:8000',
      '/agent': 'http://localhost:8000',
    }
  }
})