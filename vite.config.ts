import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// VITE_ values end up in the public bundle. Stop the build if the Supabase key is a secret one.
function refuseSecretKey(): Plugin {
  return {
    name: 'refuse-secret-supabase-key',
    config(_config, { mode }) {
      const key = loadEnv(mode, process.cwd(), 'VITE_').VITE_SUPABASE_ANON_KEY?.trim() ?? ''
      let isPublic = key.startsWith('sb_publishable_')
      if (key.startsWith('eyJ')) {
        try {
          isPublic = JSON.parse(atob(key.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'anon'
        } catch {
          isPublic = false
        }
      }
      if (!isPublic) throw new Error('VITE_SUPABASE_ANON_KEY must be the public anon or publishable key.')
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [refuseSecretKey(), react(), tailwindcss()],
  // The preview tool hands out a free port via PORT; plain `npm run dev` keeps 5173.
  server: { port: Number(process.env.PORT) || 5173 },
})
