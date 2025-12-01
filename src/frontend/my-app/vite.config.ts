import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    allowedHosts: [
      'nexycon.duckdns.org',
      '0f9bae315e86.ngrok-free.app'
    ]
  }
})
