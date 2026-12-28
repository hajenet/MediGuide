import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const script = resolve('scripts/heavy.mjs')
let dir = ''
beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'heavy-'))
  // 시작과 끝을 기록하는 가짜 작업
  writeFileSync(join(dir, 'job.mjs'), `import { appendFileSync } from 'node:fs'
const [name, ms] = process.argv.slice(2)
appendFileSync('log.txt', name + '+ ')
setTimeout(() => appendFileSync('log.txt', name + '- '), Number(ms))`)
})
// 강제 종료 시험에서 남은 자식이 끝날 때까지 폴더가 잠겨 있다. rmSync의 maxRetries는 이 경우 다시 시도하지 않았다
afterAll(async () => {
  for (let i = 0; ; i++) try { return rmSync(dir, { recursive: true, force: true }) } catch (e) { if (i > 30) throw e; await new Promise(r => setTimeout(r, 250)) }
})

function heavy(queue: string, args: string[], env: Record<string, string> = {}) {
  const base = { ...process.env }
  delete base.CI
  delete base.HEAVY_QUEUE_HELD
  const child = spawn(process.execPath, [script, ...args], {
    cwd: dir, env: { ...base, HEAVY_QUEUE_NAME: `mg-test-${process.pid}-${queue}`, HEAVY_MIN_FREE_GB: '0', ...env },
  })
  let out = ''
  child.stdout.on('data', (d) => { out += d })
  child.stderr.on('data', (d) => { out += d })
  const done = new Promise<{ code: number | null; out: string }>((ok) => child.on('close', (code) => ok({ code, out })))
  return { child, done, text: () => out }
}
const until = async (check: () => boolean) => {
  for (let i = 0; i < 100 && !check(); i++) await new Promise((r) => setTimeout(r, 50))
  expect(check()).toBe(true)
}

describe.skipIf(process.platform !== 'win32')('무거운 작업 대기열', () => {
  it('K-01 동시에 시작해도 하나씩 실행한다', { timeout: 20_000 }, async () => {
    const jobs = ['a', 'b', 'c'].map((n) => heavy('one', [`node job.mjs ${n} 300`]).done)
    expect((await Promise.all(jobs)).map((r) => r.code)).toEqual([0, 0, 0])
    expect(readFileSync(join(dir, 'log.txt'), 'utf8')).toMatch(/^(([abc])\+ \2- ){3}$/)
  })
  it('K-02 명령의 종료 코드와 추가 인자를 그대로 전한다', async () => {
    const r = await heavy('code', ['node -e "console.log(process.argv[1]);process.exit(3)"', '두 단어']).done
    expect(r).toMatchObject({ code: 3 })
    expect(r.out).toContain('두 단어')
  })
  it('K-03 줄 안에서 다시 불러도 멈추지 않는다', async () => {
    const r = await heavy('nest', [`node "${script}" "node -e process.exit(4)"`], { HEAVY_MAX_WAIT_MIN: '0.05' }).done
    expect(r.code).toBe(4)
  })
  it('K-04 앞 작업이 강제로 종료돼도 줄이 풀린다', { timeout: 20_000 }, async () => {
    const first = heavy('crash', ['node -e "console.log(1);setTimeout(()=>{},2000)"'])
    await until(() => first.text().includes('1'))
    first.child.kill('SIGKILL')
    expect((await heavy('crash', ['node -e "process.exit(0)"'], { HEAVY_MAX_WAIT_MIN: '0.1' }).done).code).toBe(0)
  })
  it('K-05 메모리가 모자라면 실행하지 않고 75로 끝난다', async () => {
    const r = await heavy('mem', ['node -e "console.log(12345)"'], { HEAVY_MIN_FREE_GB: '99999', HEAVY_MAX_WAIT_MIN: '0' }).done
    expect(r.code).toBe(75)
    expect(r.out).not.toContain('12345')
  })
  it('K-06 지금 실행 중인 작업을 보여 준다', { timeout: 20_000 }, async () => {
    const first = heavy('status', ['node -e "console.log(1);setTimeout(()=>{},1500)"'])
    await until(() => first.text().includes('1'))
    expect((await heavy('status', ['--status']).done).out).toContain('실행 중: ')
    await first.done
    expect((await heavy('status', ['--status']).done).out).toContain('작업이 없습니다')
  })
})
