import { initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { profileApi } from './profiles.ts'

test('members share totals but keep task data separate', async t => {
  const users = {a: {name:'Sky', email:'a@example.com'}, b: {name:'Climber', email:'b@example.com'}}
  const verify = async uid => {
    if (!users[uid]) throw new Error()
    return {uid, ...users[uid]}
  }
  const records = new Map()
  const mock = {
    collection: name => ({
      doc: id => name + '/' + id,
      orderBy: () => ({get: () => ({
        docs: [...records].filter(([key]) => key.startsWith('leaderboard/'))
          .sort((a,b) => b[1].points - a[1].points)
          .map(([key,value]) => ({id:key.split('/')[1], data:()=>value}))
      })})
    }),
    runTransaction: fn => fn({
      get: ref => ({data: () => structuredClone(records.get(ref))}),
      set: (ref,data) => records.set(ref,data)
    })
  }
  const db = process.env.FIRESTORE_EMULATOR_HOST === '127.0.0.1:8189'
    ? getFirestore(initializeApp({projectId:'demo-questline-' + Date.now()}))
    : mock
  if (db !== mock) t.after(() => db.terminate())
  let now = Date.parse('2026-01-01T18:29:59Z')
  const server = createServer(profileApi({db,verify}, () => now)).listen(0, '127.0.0.1')
  t.after(() => server.close())
  await once(server, 'listening')
  async function request(action, token = '', data = {}, status = 200) {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
      body: JSON.stringify({action, zone:'Asia/Kolkata', ...data})
    })
    assert.equal(response.status, status)
    return response.json()
  }
  const a = 'a', b = 'b'
  await request('profiles', '', {}, 401)
  await request('session', 'invalid', {}, 401)
  await request('session', a, {uid:b,points:999})
  await request('session', b)
  assert.deepEqual((await request('profiles', a)).map(r => r.rank), [1,1])
  const task = {
    id: 'custom-career-1700000000000', category: 'career', title: 'Private',
    description: 'Notes', tag: 'Work', difficulty: 'B-RANK', exp: 80, estimatedTime: '15m'
  }
  await request('add', a, {task})
  await request('complete', a, {id: task.id})
  await request('complete', a, {id: 'phys-pushups'})
  await request('complete', a, {id: 'phys-pushups'})
  assert.deepEqual(await request('profiles', b), [
    {uid:a, username:'Sky', rank: 1, completed: 2, points: 140, totals:{physical:{count:1,exp:60},career:{count:1,exp:80}}},
    {uid:b, username:'Climber', rank: 2, completed: 0, points: 0, totals:{physical:{count:0,exp:0},career:{count:0,exp:0}}}
  ])
  assert.deepEqual((await request('session', b)).customTasks, [])
  const before = await request('session', a)
  assert.ok(before.dates[task.id])
  const after = await request('undo', a, {id: task.id})
  assert.equal(after.dates[task.id], undefined)
  assert.equal(after.dates['phys-pushups'], before.dates['phys-pushups'])
  assert.deepEqual((await request('profiles', b))[0], {uid:a, username:'Sky', rank: 1, completed: 1, points: 60, totals:{physical:{count:1,exp:60},career:{count:0,exp:0}}})
  await request('complete', b, {id: 'phys-pushups'})
  assert.deepEqual((await request('profiles', a)).map(row => row.rank), [1, 1])
  const updated = await request('undo', a, {id: 'phys-pushups'})
  assert.equal(updated.username, 'Sky')
  assert.deepEqual((await request('profiles', a)).map(row => row.username), ['Climber', 'Sky'])
  await request('complete', a, {id: 'phys-pushups'})
  assert.deepEqual((await request('session', a)).completedIds, ['phys-pushups'])
  assert.equal((await request('profiles', b))[0].points, 60)
  await request('complete', b, {id:task.id}, 400)
  await request('complete', a, {id:task.id})
  now += 1000
  const next = await request('session', a)
  assert.deepEqual(next.completedIds, [task.id])
  assert.equal(Object.values(next.history)[0].physical.exp, 60)
  assert.equal((await request('profiles', b))[0].points, 140)
  await request('complete', a, {id:'phys-pushups'})
  const repeat = await request('complete', a, {id:'phys-pushups'})
  assert.equal((await request('profiles', b))[0].points, 200)
  const {activity, dayNumber} = await import('./src/stats.ts')
  const {INITIAL_TASKS} = await import('./src/data/seed.ts')
  const today = dayNumber(now, repeat.zone)
  const stats = activity([...INITIAL_TASKS,task],repeat.dates,today,repeat.history,repeat.zone)
  assert.deepEqual(stats.days.get(today-1),{physical:1,career:1,exp:140})
  assert.equal(stats.streak(),2)
  assert.equal(stats.streak('physical'),2)
  await request('undo', a, {id:'phys-pushups'})
  assert.equal((await request('profiles', b))[0].points,140)
  assert.deepEqual((await request('session',a)).history,next.history)
})

test('local dates, separate streaks, gaps and daily EXP', async () => {
  const {activity, dayNumber} = await import('./src/stats.ts')
  const time = d => new Date(2026, 0, d, 23, 59).getTime()
  const today = dayNumber(time(2))
  const tasks = ['physical','physical','career','career','physical'].map((category,id) => ({id,category,exp:10}))
  const dates = [time(2),time(1),time(1),time(0),time(-1)]
  const {days, streak} = activity(tasks, dates, today)
  assert.equal(streak('physical'),2)
  assert.equal(streak('career'),2)
  assert.deepEqual(days.get(today-1),{physical:1, career:1, exp:20})
  assert.equal(activity(tasks, dates, today+1).streak('career'),0)
})

test('each suggested category covers all four ranks with unique task IDs', async () => {
  const {INITIAL_TASKS} = await import('./src/data/seed.ts')
  assert.equal(new Set(INITIAL_TASKS.map(task => task.id)).size, INITIAL_TASKS.length)
  for (const tasks of Object.values(Object.groupBy(INITIAL_TASKS, task => task.tag))) {
    assert.equal(new Set(tasks.map(task => task.difficulty)).size, 4)
  }
})
