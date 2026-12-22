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
    configureServer: installProfiles,
    configurePreviewServer: installProfiles,
  }],
})
