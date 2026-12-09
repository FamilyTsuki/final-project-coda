import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '..', '')
  const backendUrl = `http://localhost:${env.PORT || 5000}`

  return {
    plugins: [react()],
    envDir: '..',
    server: {
      proxy: {
        '/api': backendUrl,
        '/socket.io': { target: backendUrl, ws: true },
      },
    },
  }
})
