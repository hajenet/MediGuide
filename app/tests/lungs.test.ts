import { describe, expect, it } from 'vitest'
import { along, area, inside } from '../src/lib/shape'
import { lungs, structureOf } from '../src/lib/topics'
import { airAt } from '../src/lungs/air'
import { TREE } from '../src/lungs/airway'
import { HALF, capillary, gases, pointOn, redCells } from '../src/lungs/alveolus'
import { BREATH, PHASES, breath, pressureWord } from '../src/lungs/breath'
import { ChestScene, chestSpots } from '../src/lungs/ChestScene'
import { AlveolusScene, alveolusSpots } from '../src/lungs/AlveolusScene'
import { LOBES, MAIN, REST, baseOf, chest, distance, warp } from '../src/lungs/geometry'
import { questions } from '../src/lungs/lesson'
import { ROUTE, tryMove, viewOf } from '../src/lungs/route'

const times = Array.from({ length: 200 }, (_, i) => i / 200 * BREATH), fills = [0, 0.2, 0.4, 0.6, 0.8, 1]
const phase = (id: string) => PHASES.find(p => p.id === id)!
const within = (id: string) => { const p = phase(id); return Array.from({ length: 30 }, (_, i) => p.start + (p.end - p.start) * (i + 1) / 32) }

describe('숨의 움직임', () => {
  it('L-01 횟수와 1회 호흡량', () => {
    expect(60 / BREATH).toBeGreaterThanOrEqual(12); expect(60 / BREATH).toBeLessThanOrEqual(18)
    const v = times.map(t => breath(t).volume); expect(Math.max(...v)).toBeCloseTo(500); expect(Math.min(...v)).toBeCloseTo(0)
  })
  it('L-02 들숨과 날숨의 원인과 결과', () => {
    const dome = (t: number) => along(chest(breath(t).fill).diaphragm, 0.3).y, size = (t: number) => area(chest(breath(t).fill).lung.right) + area(chest(breath(t).fill).lung.left)
    for (const [id, k] of [['inspiration', 1], ['expiration', -1]] as const) for (const t of within(id)) {
      expect(Math.sign(breath(t).alveolar), `${id} ${t}`).toBe(-k)
      expect((dome(t + 0.02) - dome(t)) * k).toBeGreaterThan(0); expect((size(t + 0.02) - size(t)) * k).toBeGreaterThan(0)
    }
  })
  it('L-03 끝에서는 압력이 같고 공기가 멈춘다', () => {
    for (const id of ['end-inspiration', 'end-expiration']) for (const t of within(id)) { expect(pressureWord(breath(t))).toBe('대기압과 같음'); expect(airAt(t)).toEqual(airAt(phase(id).start + 1e-6)) }
  })
  it('L-04 호흡이 끊기지 않고 이어진다', () => {
    const a = breath(BREATH - 1e-7), b = breath(0); expect(a.volume).toBeCloseTo(b.volume, 2); expect(a.flow).toBeCloseTo(b.flow, 1)
    airAt(BREATH - 1e-7).forEach((p, i) => expect(Math.hypot(p.x - airAt(0)[i].x, p.y - airAt(0)[i].y)).toBeLessThan(1))
    for (const p of PHASES) expect(breath(p.end - 1e-6).volume).toBeCloseTo(breath(p.end).volume, 1)
  })
  it('L-05 공기는 들숨에 안으로, 날숨에 밖으로만 간다', () => {
    for (const [id, k] of [['inspiration', 1], ['expiration', -1]] as const) for (const t of within(id)) { const a = airAt(t), b = airAt(t + 0.02); a.forEach((p, i) => expect((b[i].s - p.s) * k).toBeGreaterThan(0)) }
  })
})

describe('폐 그림', () => {
  it('L-11 엽의 수와 좌우 차이', () => {
    expect(LOBES.right).toHaveLength(3); expect(LOBES.left).toHaveLength(2)
    const h = (s: 'right' | 'left') => { const y = REST[s].map(p => p.y); return Math.max(...y) - Math.min(...y) }
    for (const e of fills) { const c = chest(e); expect(area(c.lung.right)).toBeGreaterThan(area(c.lung.left)) }
    expect(h('right')).toBeLessThan(h('left'))
  })
  it('L-12 폐 바닥과 가로막이 붙어 있다', () => {
    for (const e of fills) for (const s of ['right', 'left'] as const) for (const p of baseOf(s, e)) { const d = distance(p, chest(e).diaphragm, false); expect(d).toBeGreaterThan(5); expect(d).toBeLessThan(14) }
  })
  it('L-13 가지가 폐 밖으로 나가지 않는다', () => {
    for (const s of ['right', 'left'] as const) {
      expect(TREE[s].length).toBeGreaterThan(250)
      const hilum = MAIN[s].line[2]
      for (const e of fills) { const lung = chest(e).lung[s]; TREE[s].forEach((p, i) => { if (Math.hypot(p.x - hilum.x, p.y - hilum.y) > 45 && p.w < 25) expect(inside(warp(p, e), lung), `${s} ${i} e=${e}`).toBe(true) }) }
    }
  })
  it('L-14 오른주기관지가 더 짧고 굵고 곧다', () => {
    const f = (s: 'right' | 'left') => { const l = MAIN[s].line, a = l[0], b = l[2]; return { len: Math.hypot(b.x - a.x, b.y - a.y), tilt: Math.abs(b.x - a.x) / (b.y - a.y), w: MAIN[s].width } }
    const r = f('right'), l = f('left'); expect(r.len).toBeLessThan(l.len); expect(r.w).toBeGreaterThan(l.w); expect(r.tilt).toBeLessThan(l.tilt)
  })
})

describe('가스 교환', () => {
  it('L-21 기체는 한 방향으로만 알짜 이동하고 날숨에도 계속된다', () => {
    const cross = { inspiration: 0, expiration: 0 } as Record<string, number>
    for (const t of times) {
      const a = gases(t), b = gases(t + 0.01)
      a.forEach((g, i) => { if (b[i].life < g.life) return; const d = b[i].depth - g.depth; expect(g.kind === 'o2' ? d : -d).toBeGreaterThan(0); if (g.depth < 0 !== b[i].depth < 0) for (const id in cross) if (t >= phase(id).start && t < phase(id).end) cross[id]++ })
    }
    expect(cross.inspiration).toBeGreaterThan(5); expect(cross.expiration).toBeGreaterThan(5)
  })
  it('L-22 적혈구는 산소가 적게 들어와 많이 되어 나간다', () => {
    const r = redCells(1).sort((a, b) => a.f - b.f); expect(r[0].oxygen).toBe(0); expect(r[r.length - 1].oxygen).toBe(1)
    r.forEach((p, i) => i && expect(p.oxygen).toBeGreaterThanOrEqual(r[i - 1].oxygen))
  })
  it('L-23 적혈구는 혈관 안에 있고 경계에서 튀지 않는다', () => {
    for (const t of times) { const c = capillary(breath(t).fill); for (const p of redCells(t, c)) expect(distance(p, c.ps, false)).toBeLessThan(HALF - 16) }
    // 화면 밖 멀리에서 새 적혈구로 바뀌는 것은 보이지 않는다
    const a = redCells(BREATH - 1e-6).filter(p => p.x > -400 && p.x < 1200), b = redCells(0); for (const p of a) expect(Math.min(...b.map(q => Math.hypot(p.x - q.x, p.y - q.y)))).toBeLessThan(2)
  })
})

describe('폐 학습', () => {
  it('L-33 산소의 길 일곱 곳', () => {
    let at = 0; for (const id of ROUTE.slice(1)) { const r = tryMove(at, id); expect(r.ok, id).toBe(true); at = r.at }
    expect(ROUTE).toHaveLength(7); expect(ROUTE[at]).toBe('red-cell')
  })
  it('L-34 틀린 곳은 이유를 알린다', () => {
    expect(tryMove(0, 'capillary')).toMatchObject({ ok: false, at: 0 }); expect(tryMove(0, 'capillary').message).toContain('바로 갈 수 없습니다')
    expect(tryMove(2, 'trachea').message).toContain('이미 지나왔습니다'); expect(tryMove(0, 'carina').message).toContain('길목')
  })
  it('L-35 모든 용어가 자기 그림에 있다', () => {
    const c = capillary(0), all = { chest: chestSpots(chest(0), 0, ''), alveolus: alveolusSpots(c, 0, pointOn(c, 0.7)) }
    for (const s of lungs.structures) expect(all[viewOf(s.id)][s.id], s.id).toBeTruthy()
    for (const v of Object.values(all)) for (const id in v) expect(structureOf(lungs, id), id).toBeTruthy()
    expect(ChestScene).not.toBe(AlveolusScene)
  })
  it('Q-02 폐 문제에 정답, 해설, 시각이 있다', () => { for (const q of questions) { expect(q.options[q.answer]).toBeTruthy(); expect(q.why).toBeTruthy(); expect(q.time).toBeLessThan(BREATH); expect(['chest', 'alveolus']).toContain(q.view) } })
})
