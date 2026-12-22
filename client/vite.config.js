import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:4000',
        secure: false
      },
      '/ws': {
        target: 'ws://localhost:4000',
        ws: true,
        secure: false
      },
    },
  },
  plugins: [react()],
})
