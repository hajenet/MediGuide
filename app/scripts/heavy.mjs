// 무거운 명령을 한 번에 하나만 실행한다. 이 PC의 모든 프로젝트가 같은 줄을 쓴다.
//   node heavy.mjs "명령" [추가 인자]   앞 작업이 끝나고 메모리가 확보되면 실행
//   node heavy.mjs --status            지금 실행 중인 작업 보기
// 잠금은 Windows named pipe라서 프로세스가 죽으면 저절로 풀린다. Windows가 아니거나 CI면 바로 실행한다.
import { spawn, spawnSync } from 'node:child_process'
import net from 'node:net'
import os from 'node:os'

const num = (key, fallback) => {
  const n = Number(process.env[key])
  return process.env[key] && Number.isFinite(n) && n >= 0 ? n : fallback
}
const PIPE = `\\\\.\\pipe\\${process.env.HEAVY_QUEUE_NAME || 'heavy-queue'}`
const MIN_FREE_GB = num('HEAVY_MIN_FREE_GB', 3)
const MAX_WAIT_MS = num('HEAVY_MAX_WAIT_MIN', 30) * 60_000
const GAVE_UP = 75 // 실행하지 못했다는 뜻. 테스트 실패(1)와 구분한다
const say = (text) => console.error(`[대기열] ${text}`)
const sleep = (ms) => new Promise((done) => setTimeout(done, ms))
const freeGb = () => os.freemem() / 1024 ** 3

/** 잠금을 얻으면 서버를, 다른 작업이 쓰고 있으면 null을 준다. */
function acquire(info) {
  return new Promise((done, fail) => {
    const server = net.createServer((socket) => {
      socket.on('error', () => {})
      socket.end(JSON.stringify(info))
    })
    server.once('error', (error) => (error.code === 'EADDRINUSE' || error.code === 'EACCES' ? done(null) : fail(error)))
    server.listen(PIPE, () => done(server))
  })
}

/** 지금 실행 중인 작업. 없으면 null. */
function holder() {
  return new Promise((done) => {
    let text = ''
    const socket = net.connect(PIPE)
    socket.setTimeout(2000, () => socket.destroy())
    socket.on('data', (chunk) => { text += chunk })
    socket.on('error', () => {})
    socket.on('close', () => { try { done(JSON.parse(text)) } catch { done(null) } })
  })
}

const describe = (job) => `${job.cwd} 의 "${job.command}" (PID ${job.pid}, ${Math.round((Date.now() - job.since) / 1000)}초째)`

function run(command, env = process.env) {
  return new Promise((done) => {
    const child = spawn(command, { shell: true, stdio: 'inherit', env })
    const stop = () => {
      if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { stdio: 'ignore' })
      else child.kill()
    }
    process.on('SIGINT', stop)
    process.on('SIGTERM', stop)
    child.on('error', (error) => { say(error.message); done(1) })
    child.on('exit', (code) => done(code ?? 1))
  })
}

async function queued(command) {
  const start = Date.now()
  const late = () => Date.now() - start >= MAX_WAIT_MS
  let server = null
  let told = 0
  while (!(server = await acquire({ command, cwd: process.cwd(), pid: process.pid, since: Date.now() }))) {
    if (late()) { say('기다리는 시간이 지나 실행하지 않았습니다.'); return GAVE_UP }
    if (Date.now() - told >= 30_000) {
      const job = await holder()
      if (job) { say(`앞 작업을 기다립니다: ${describe(job)}`); told = Date.now() }
    }
    await sleep(500 + Math.random() * 500)
  }
  try {
    told = 0
    while (freeGb() < MIN_FREE_GB) {
      if (late()) { say(`메모리가 ${MIN_FREE_GB}GB 이상 비지 않아 실행하지 않았습니다.`); return GAVE_UP }
      if (Date.now() - told >= 30_000) {
        say(`메모리를 기다립니다: ${freeGb().toFixed(1)}GB 남음, ${MIN_FREE_GB}GB 필요`)
        told = Date.now()
      }
      await sleep(1000)
    }
    return await run(command, { ...process.env, HEAVY_QUEUE_HELD: '1' })
  } finally {
    server.close()
  }
}

const [first, ...rest] = process.argv.slice(2)
if (first === '--status') {
  const job = await holder()
  console.log(job ? `실행 중: ${describe(job)}` : '실행 중인 무거운 작업이 없습니다.')
  console.log(`남은 메모리 ${freeGb().toFixed(1)}GB (시작 기준 ${MIN_FREE_GB}GB)`)
} else if (!first) {
  console.error('사용법: node heavy.mjs "명령" [추가 인자] | --status')
  process.exitCode = 2
} else {
  const command = [first, ...rest.map((a) => (/^[\w./:=@\\-]+$/.test(a) ? a : `"${a.replaceAll('"', '\\"')}"`))].join(' ')
  // 줄 안에서 다시 부르면(check → build) 자기 자신을 기다리지 않게 바로 실행한다
  const direct = process.platform !== 'win32' || process.env.CI || process.env.HEAVY_QUEUE_HELD
  process.exit(await (direct ? run(command) : queued(command)))
}
