import { createServer } from 'node:http'
import { readdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { profileApi } from './profiles.ts'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
}

// Serve only files from the build. Keep the database outside the static directory.
const files = new Map()
for (const name of readdirSync('dist', { recursive: true })) {
  const type = types[extname(name)]
  if (type) files.set('/' + name.replaceAll('\\', '/'), { type, body: readFileSync(join('dist', name)) })
}
files.set('/', files.get('/index.html'))


const api = profileApi()
const server = createServer((req, res) => {
  const path = req.url.split('?')[0]
  if (path === '/api/account') return api(req, res)
  const file = files.get(path)
  if (!file || !['GET','HEAD'].includes(req.method)) {
    res.writeHead(404).end()
    return
  }
  res.writeHead(200, {'Content-Type': file.type}).end(file.body)
})

const host = process.env.HOST || '127.0.0.1'
server.listen(Number(process.env.PORT || 3000), host, () => {
  console.log('Questline listening on ' + host + ':' + server.address().port)
})
export { server }
