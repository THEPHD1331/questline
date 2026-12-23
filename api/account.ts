import type { IncomingMessage, ServerResponse } from 'node:http'
import { profileApi } from '../profiles.ts'

let handler: ReturnType<typeof profileApi> | undefined

export default async function account(req: IncomingMessage, res: ServerResponse) {
  try {
    handler ??= profileApi()
  } catch {
    res.writeHead(500, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify({ error: 'Firebase Admin configuration is unavailable.' }))
    return
  }
  return handler(req, res)
}
