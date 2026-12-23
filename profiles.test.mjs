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
    description: 'Notes', tag: 'HLD', exp: 99999, estimatedTime: '15m'
  }
  await request('add', a, {task:{...task,tag:'Other'}},400)
  const saved = await request('add', a, {task})
  assert.equal(saved.customTasks[0].exp,10)
  await request('complete', a, {id: task.id})
  await request('complete', a, {id: 'exercise-pushups'})
  await request('complete', a, {id: 'exercise-pushups'})
  assert.deepEqual(await request('profiles', b), [
    {uid:a, username:'Sky', rank: 1, completed: 2, points: 30, totals:{physical:{count:1,exp:20},career:{count:1,exp:10}}},
    {uid:b, username:'Climber', rank: 2, completed: 0, points: 0, totals:{physical:{count:0,exp:0},career:{count:0,exp:0}}}
  ])
  assert.deepEqual((await request('session', b)).customTasks, [])
  const before = await request('session', a)
  assert.ok(before.dates[task.id])
  const after = await request('undo', a, {id: task.id})
  assert.equal(after.dates[task.id], undefined)
  assert.equal(after.dates['exercise-pushups'], before.dates['exercise-pushups'])
  assert.deepEqual((await request('profiles', b))[0], {uid:a, username:'Sky', rank: 1, completed: 1, points: 20, totals:{physical:{count:1,exp:20},career:{count:0,exp:0}}})
  await request('complete', b, {id: 'exercise-pushups'})
  assert.deepEqual((await request('profiles', a)).map(row => row.rank), [1, 1])
  const updated = await request('undo', a, {id: 'exercise-pushups'})
  assert.equal(updated.username, 'Sky')
  assert.deepEqual((await request('profiles', a)).map(row => row.username), ['Climber', 'Sky'])
  await request('complete', a, {id: 'exercise-pushups'})
  assert.deepEqual((await request('session', a)).completedIds, ['exercise-pushups'])
  assert.equal((await request('profiles', b))[0].points, 20)
  await request('complete', b, {id:task.id}, 400)
  await request('complete', a, {id:task.id})
  now += 1000
  const next = await request('session', a)
  assert.deepEqual(next.completedIds, [task.id])
  assert.equal(Object.values(next.history)[0].physical.exp, 20)
  assert.equal((await request('profiles', b))[0].points, 30)
  await request('complete', a, {id:'exercise-pushups'})
  const repeat = await request('complete', a, {id:'exercise-pushups'})
  assert.equal((await request('profiles', b))[0].points, 50)
  const {activity, dayNumber} = await import('./src/stats.ts')
  const {catalog} = await import('./src/data/catalog.ts')
  const today = dayNumber(now, repeat.zone)
  const stats = activity([...catalog,...repeat.customTasks],repeat.dates,today,repeat.history,repeat.zone)
  assert.deepEqual(stats.days.get(today-1),{physical:1,career:1,exp:30})
  assert.equal(stats.streak(),2)
  assert.equal(stats.streak('physical'),2)
  await request('undo', a, {id:'exercise-pushups'})
  assert.equal((await request('profiles', b))[0].points,30)
  assert.deepEqual((await request('session',a)).history,next.history)
  const template = {id:'workout-1710000000000', name:'Leg day', tasks:[
    {category:'physical',title:'Squat',tag:'Legs',quantity:12,exp:999},
    {category:'physical',title:'Jog',tag:'Running',quantity:5}
  ]}
  await request('template', a, {template:{...template,tasks:[task,task]}},400)
  const result = await request('template', a, {template})
  assert.deepEqual(result.templates[0].tasks.map(t=>t.exp),[36,10])
  await request('complete',a,{id:template.id+'-0'})
  await request('workout',a,{id:template.id})
  await request('workout',a,{id:template.id})
  assert.equal((await request('profiles',b))[0].points,76)
  now += 86400000
  const tomorrow = await request('workout',a,{id:template.id})
  assert.equal(tomorrow.templates.length,1)
  assert.equal((await request('profiles',b))[0].points,122)
  await request('complete',a,{id:'exercise-pushups',quantity:17,exp:999})
  assert.equal((await request('profiles',b))[0].points,156)
  await request('complete',a,{id:'exercise-running',quantity:-1},400)
  await request('complete',a,{id:'exercise-stretching',misc:7},400)
  now += 86400000
  await request('session',a)
  assert.equal((await request('profiles',b))[0].points,156)
  const pushups = 'exercise-pushups'
  await request('repeat',a,{id:pushups,index:0,quantity:5},400)
  const appended = await request('append',a,{templateId:template.id,id:pushups,quantity:12,exp:900})
  const exercise = appended.templates[0].tasks.at(-1)
  assert.equal(exercise.exp,24)
  assert.equal((await request('profiles',b))[0].points,156)
  await request('append',b,{templateId:template.id,id:pushups},400)
  await request('complete',a,{id:exercise.id})
  const extra = {id:exercise.id,quantity:5,index:0,exp:9999}
  await request('repeat',a,extra)
  await request('repeat',a,extra,400)
  assert.equal((await request('profiles',b))[0].points,190)
  await request('repeat',a,{...extra,index:1,quantity:2})
  await request('undo',a,{id:exercise.id})
  assert.equal((await request('profiles',b))[0].points,190)
  const check = await request('session',a)
  assert.equal(check.logged.find(t => t.repeatOf === exercise.id).quantity,5)
  await request('repeat',a,{id:task.id,index:0},400)
  now += 86400000
  const reset = await request('session',a)
  assert.deepEqual(reset.logged,[])
  assert.equal(reset.templates[0].tasks.length,3)
  assert.equal((await request('profiles',b))[0].points,190)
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

test('retired suggestions preserve the original score and date exactly once', async () => {
  const {update} = await import('./src/progress.ts')
  const original = {
    zone:'UTC', history:{}, dates:{'phys-pushups':86400000}, completedIds:['phys-pushups','phys-jumps'],
    templates:[], logged:[], customTasks:[]
  }
  const next = update(original,{action:'session'},86400000)
  assert.deepEqual(next.completedIds,[])
  assert.equal(next.history[1].physical.exp,60)
  assert.equal(next.history.undated.physical.exp,45)
  assert.deepEqual(update(next,{action:'session'},172800000),next)
})

test('catalog, difficulty, roadmap scaling and physical scoring', async () => {
  const {catalog,buildTask} = await import('./src/data/catalog.ts')
  const groups = Object.groupBy(catalog,t=>t.tag)
  assert.equal(new Set(catalog.map(t=>t.id)).size,catalog.length)
  assert.equal(new Set(groups.DSA.map(t=>t.link)).size,150)
  for(const t of groups.DSA) {
    assert.match(t.link,/^https:\/\/leetcode\.com\/problems\/[a-z0-9-]+\/$/)
    assert.equal(t.exp, {Easy:2,Medium:5,Hard:8}[t.level])
  }
  assert.deepEqual([...new Set(groups.Java.map(t=>t.exp))],[2,3,4,5,6,7,8])
  assert.deepEqual([...new Set(groups.Database.map(t=>t.exp))],[2,4,5,7,8])
  assert.equal(groups.Java.length,102)
  assert.equal(groups.Database.length,86)
  assert.ok(groups.LLD.every(t=>t.exp===5))
  assert.ok(groups.HLD.every(t=>t.exp===10))
  for(const tag of ['Pushups','Running','Arms','Back','Chest','Shoulder','Legs']) {
    const draft = {category:'physical',tag,title:tag,quantity:8,exp:5000}
    assert.equal(buildTask('test',draft).exp,tag==='Legs'?24:16)
    assert.throws(()=>buildTask('test',{...draft,quantity:1.2}))
  }
  for(const misc of [2,4,5]) assert.equal(buildTask('test',{category:'physical',tag:'Misc',title:'Yoga',misc}).exp,misc)
})
