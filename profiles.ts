import { summarize } from './src/stats.ts'
import { update, recurring, type Progress } from './src/progress.ts'
import { InvalidQuest } from './src/data/catalog.ts'
import { firebaseServices } from './firebaseAdmin.ts'
import { FieldValue } from 'firebase-admin/firestore'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { DEMO_EMAIL } from './src/data/seed.ts'
function summary(username: string, progress: Progress) {
  const totals = summarize([...recurring(progress), ...progress.customTasks], progress.completedIds, progress.history)
  const {physical, career} = totals
  return {username, totals, completed: physical.count + career.count, points: physical.exp + career.exp}
}



export function profileApi({db, verify} = firebaseServices(), clock = Date.now) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    function send(data: unknown, status = 200) {
      res.statusCode = status
      res.end(JSON.stringify(data))
    }
    const fail = (error: string, status = 400) => send({error}, status)
    try {
      if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') {
        return fail('Expected JSON POST')
      }
      // Vercel may have parsed the JSON before invoking the handler.
      const body = 'body' in req ? req.body : undefined
      let raw = ''
      if (body !== undefined) {
        raw = typeof body === 'string' ? body : JSON.stringify(body)
        if (raw.length > 32768) return fail('Request too large')
      } else {
        req.setEncoding('utf8')
        for await (const chunk of req) {
          raw += chunk
          if (raw.length > 32768) return fail('Request too large')
        }
      }
      const change = JSON.parse(raw)
      const {action, zone} = change
      const token = req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1]
      const user = token && await verify(token).catch(() => null)
      if (!user || !user.email || user.email === DEMO_EMAIL) {
        return fail('Session expired. Sign in again.', 401)
      }
      const {uid, email} = user
      const board = db.collection('leaderboard')
      if (action === 'profiles') {
        const rows = await board.orderBy('points', 'desc').get()
        // Upgrade older scores even for members who have not signed in again.
        const members = []
        for (const doc of rows.docs) {
          const data = doc.data().totals ? doc.data() : await db.runTransaction(async tx => {
            const current = (await tx.get(db.collection('users').doc(doc.id))).data()
            if (!current) return null
            const legacy = { completedIds:current.completedIds ?? [], customTasks:current.customTasks ?? [], logged:current.logged ?? [], templates:current.templates ?? [], history:current.history ?? {}, zone:current.zone ?? 'UTC', dates:current.dates ?? {} } as Progress
            const updated = summary(current.username, update(legacy, {action:'session'}, clock()))
            tx.set(board.doc(doc.id), updated)
            return updated
          })
          if (data) {
            const {username, completed, points, totals} = data
            members.push({uid: doc.id, username, completed, points, totals})
          }
        }
        members.sort((a,b) => b.points - a.points)
        let rank = 0
        let previous: number | undefined
        return send(members.map((member, index) => {
          if (member.points !== previous) rank = index + 1
          previous = member.points
          return {...member, rank}
        }))
      }

      const ref = db.collection('users').doc(uid)
      const nowMs = clock()
      const result = await db.runTransaction(async tx => {
        const existing = (await tx.get(ref)).data()
        const username = existing?.username ?? (user.name?.trim().slice(0, 32) || 'Member')
        const accountZone = existing?.zone ?? new Intl.DateTimeFormat('en', {timeZone: zone}).resolvedOptions().timeZone
        const progress = update<Progress>({
          templates: existing?.templates ?? [],
          logged: existing?.logged ?? [],
          zone: accountZone,
          history: existing?.history ?? {},
          dates: existing?.dates ?? {},
          completedIds: existing?.completedIds ?? [],
          customTasks: existing?.customTasks ?? []
        }, change, nowMs)
        if (!existing?.templates || existing.completedIds.length !== progress.completedIds.length || action !== 'session' || existing.email !== email) {
          const now = FieldValue.serverTimestamp()
          tx.set(ref, {email, username, ...progress, createdAt: existing?.createdAt ?? now, updatedAt: now})
          tx.set(board.doc(uid), summary(username, progress))
        }
        return {uid, userEmail: email, username, ...progress}
      })
      send(result)
    } catch (error) {
      if (error instanceof SyntaxError) return fail('Invalid JSON')
      if (error instanceof InvalidQuest) return fail('Unable to save task. Check the task details.')
      console.error('Firestore account request failed', error instanceof Error ? error.name : 'unknown')
      fail('Could not load or save progress. Please try again.', 500)
    }
  }
}
