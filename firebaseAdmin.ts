import { existsSync } from 'node:fs'
import { loadEnvFile } from 'node:process'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

export function firebaseServices() {
  if (existsSync('.env.local')) loadEnvFile('.env.local')
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT
  if (!projectId) throw new Error('Missing Firebase project ID')
  let app = getApps().find(a => a.name === 'questline')
  if (!app) {
    const json = process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    const options = json ? { projectId, credential: cert(JSON.parse(json)) } : { projectId }
    app = initializeApp(options, 'questline')
  }
  return {
    db: getFirestore(app),
    verify: (token: string) => getAuth(app).verifyIdToken(token)
  }
}
