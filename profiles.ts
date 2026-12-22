import { summarize, dayNumber, rollover, type History, type Dates } from './src/stats.ts'
import { firebaseServices } from './firebaseAdmin.ts'
import { FieldValue } from 'firebase-admin/firestore'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { DEMO_EMAIL, INITIAL_TASKS } from './src/data/seed.ts'
import type { Task } from './src/types.ts'

type Progress = { history: History, zone:string, dates: Dates, completedIds: string[], customTasks: Task[] }

function validTask(t: Task) {
  return t && ['physical', 'career'].includes(t.category) &&
    typeof t.id === 'string' && /^custom-(physical|career)-\d{13}$/.test(t.id) &&
    ['C-RANK','B-RANK','A-RANK','S-RANK'].includes(t.difficulty) &&
    [t.title,t.description,t.tag,t.estimatedTime].every(v => typeof v === 'string' && v.trim()) &&
    Number.isInteger(t.exp) && t.exp >= 10 && t.exp <= 1000
}

function summary(username: string, progress: Progress) {
  const totals = summarize([...INITIAL_TASKS, ...progress.customTasks], progress.completedIds, progress.history)
  const {physical, career} = totals
  return {username, totals, completed: physical.count + career.count, points: physical.exp + career.exp}
}

class InvalidTask extends Error {}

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
      let raw = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 32768) return fail('Request too large')
      }
      const { action, task, id, zone } = JSON.parse(raw)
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
            const updated = summary(current.username, current as Progress)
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
        const progress: Progress = rollover({
          zone: accountZone,
          history: existing?.history ?? {},
          dates: existing?.dates ?? {},
          completedIds: existing?.completedIds ?? [],
          customTasks: existing?.customTasks ?? []
        }, INITIAL_TASKS, dayNumber(nowMs, accountZone))
        const tasks = [...INITIAL_TASKS, ...progress.customTasks]
        if (action === 'add' && validTask(task) && !tasks.some(t => t.id === task.id)) {
          const {id, category, title, description, tag, difficulty, exp, estimatedTime} = task
          progress.customTasks.unshift({id, category, title, description, tag, difficulty, exp, estimatedTime})
        } else if (action === 'complete' && tasks.some(t => t.id === id)) {
          if (!progress.completedIds.includes(id)) {
            progress.completedIds.push(id)
            progress.dates[id] = nowMs
          }
        } else if (action === 'undo' && tasks.some(t => t.id === id)) {
          delete progress.dates[id]
          progress.completedIds = progress.completedIds.filter(value => value !== id)
        } else if (action !== 'session') {
          throw new InvalidTask()
        }
        if (!existing?.history || existing.completedIds.length !== progress.completedIds.length || action !== 'session' || existing.email !== email) {
          const now = FieldValue.serverTimestamp()
          tx.set(ref, {email, username, ...progress, createdAt: existing?.createdAt ?? now, updatedAt: now})
          tx.set(board.doc(uid), summary(username, progress))
        }
        return {uid, userEmail: email, username, ...progress}
      })
      send(result)
    } catch (error) {
      if (error instanceof SyntaxError) return fail('Invalid JSON')
      if (error instanceof InvalidTask) return fail('Unable to save task. Check the task details.')
      console.error('Firestore account request failed', error instanceof Error ? error.name : 'unknown')
      fail('Could not load or save progress. Please try again.', 500)
    }
  }
}
