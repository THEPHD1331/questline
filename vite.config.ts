import react from '@vitejs/plugin-react'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import { profileApi } from './profiles.ts'

function installProfiles(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/account', profileApi())
}

export default defineConfig({
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.questline/**'] } },
  plugins: [react(), {
    name: 'questline-profiles',
    configResolved({ command, env }) {
      if (command !== 'build') return
      const missing = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_PROJECT_ID']
        .filter(name => !env[name]?.trim())
      if (missing.length) {
        throw new Error(`Missing ${missing.join(', ')}. Set Firebase web settings in the target Vercel environment or .env.local and rebuild.`)
      }
      if (!/^AIza[\w-]{35}$/.test(env.VITE_FIREBASE_API_KEY)) {
        throw new Error('Invalid VITE_FIREBASE_API_KEY format. Copy the Firebase web app apiKey without quotes or spaces.')
      }
    },
    configureServer: installProfiles,
    configurePreviewServer: installProfiles,
  }],
})
