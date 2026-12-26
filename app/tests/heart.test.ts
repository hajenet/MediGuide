import { describe, expect, it } from 'vitest'
import { BEAT, PHASES, beat, ecg, phaseAt } from '../src/heart/cycle'
import { bloodAt, cells } from '../src/heart/blood'
import { area, inside, shapes, wallThickness } from '../src/heart/geometry'
import { ROUTE, tryMove } from '../src/heart/route'

const times = Array.from({ length: 400 }, (_, i) => i / 400 * BEAT)
const len = (id: string) => { const p = PHASES.find(p => p.id === id)!; return p.end - p.start }

describe('심장의 움직임', () => {
  it('H-01 단계 길이', () => {
    expect(len('atrial-systole')).toBeCloseTo(0.10)
    expect(len('isovolumetric-contraction') + len('ejection')).toBeCloseTo(0.27)
    expect(len('isovolumetric-relaxation') + len('filling')).toBeCloseTo(0.43)
  })
  it('H-02 방실판막과 반달판막은 동시에 열리지 않는다', () => {
    for (const t of times) { const b = beat(t); expect(Math.min(b.av, b.sl), `t=${t}`).toBe(0) }
  })
  it('H-03 등용적 단계에는 모두 닫히고 용적이 변하지 않는다', () => {
    for (const id of ['isovolumetric-contraction', 'isovolumetric-relaxation']) {
      const p = PHASES.find(p => p.id === id)!, v0 = beat(p.start + 1e-6).volume
      for (let t = p.start + 1e-6; t < p.end; t += 0.002) {
        const b = beat(t)
        expect(b.av + b.sl, `${id} ${t}`).toBe(0)
        expect(b.volume).toBeCloseTo(v0, 3)
      }
    }
  })
  it('H-04 용적과 채움 비율', () => {
    const vols = times.map(t => beat(t).volume), max = Math.max(...vols), min = Math.min(...vols)
    expect(max).toBeCloseTo(130, 0)
    expect(max - min).toBeCloseTo(70, 0)
    const passive = (beat(BEAT - 1e-6).volume - min) / (max - min)
    expect(passive).toBeGreaterThanOrEqual(0.7)
    expect(passive).toBeLessThanOrEqual(0.8)
  })
  it('H-05 박동이 끊기지 않고 이어진다', () => {
    const a = beat(BEAT - 1e-7), b = beat(0)
    for (const k of Object.keys(b) as (keyof typeof b)[]) expect(a[k], k).toBeCloseTo(b[k], 2)
    expect(ecg(BEAT - 1e-7)).toBeCloseTo(ecg(0), 2)
  })
  it('H-06 심전도 순서', () => {
    const peak = (a: number, b: number) => { let m = a; for (let t = a; t < b; t += 0.001) if (ecg(t) > ecg(m)) m = t; return m }
    const p = peak(-0.08, 0.04), r = peak(0.06, 0.16), tw = peak(0.25, 0.5)
    expect(p).toBeLessThan(r); expect(r).toBeLessThan(tw)
    expect(phaseAt(r - 0.03).id).toBe('atrial-systole')
    expect(ecg(r)).toBeGreaterThan(ecg(tw)); expect(ecg(tw)).toBeGreaterThan(ecg(p) * 0.8)
  })
})

describe('피의 흐름', () => {
  it('B-01 닫힌 판막을 지나는 피가 없다', () => {
    const dt = BEAT / 1600
    const wrong: string[] = []
    // 박동 경계는 B-03이 확인한다
    for (let n = 0; n < 1599; n++) {
      const t = n * dt, a = bloodAt(t), b = bloodAt(t + dt), s = beat(t + dt / 2)
      cells.forEach((_, i) => {
        const go = `${a[i].room}>${b[i].room}`
        if (go === 'atrium>ventricle' && s.av <= 0) wrong.push(`방실 ${t}`)
        if (go === 'ventricle>artery' && s.sl <= 0) wrong.push(`반달 ${t}`)
        if (go === 'ventricle>atrium' || go === 'artery>ventricle') wrong.push(`역류 ${go} ${t}`)
      })
    }
    expect(wrong).toEqual([])
  })
  it('B-02 같은 시각이면 같은 그림', () => { expect(bloodAt(0.3)).toEqual(bloodAt(0.3)) })
  it('B-03 박동이 바뀔 때 순간 이동하지 않는다', () => {
    const near = (p: { x: number; y: number }, all: typeof a) => Math.min(...all.map(q => Math.hypot(p.x - q.x, p.y - q.y)))
    const a = bloodAt(BEAT - 1e-6).filter(p => p.show > 0.05), b = bloodAt(0).filter(p => p.show > 0.05)
    expect(a.length).toBe(b.length)
    for (const p of a) expect(near(p, b)).toBeLessThan(2)
  })
  it('B-04 좌우 심실의 피가 섞이지 않는다', () => {
    for (const t of times) {
      const s = shapes(beat(t))
      bloodAt(t).forEach((p, i) => {
        if (p.room !== 'ventricle') return
        expect(inside(p, cells[i].side === 'right' ? s.lv : s.rv), `t=${t} cell=${i}`).toBe(false)
      })
    }
  })
})

describe('그림', () => {
  it('G-01 왼심실 벽이 더 두껍다', () => { for (const t of times) { const w = wallThickness(shapes(beat(t))); expect(w.lv).toBeGreaterThan(w.rv * 1.5) } })
  it('G-02 심실이 윤곽 밖으로 나가지 않는다', () => { for (const t of times) { const s = shapes(beat(t)); for (const p of [...s.lv, ...s.rv]) expect(inside(p, s.outer)).toBe(true) } })
  it('G-03 좌우 심실이 함께 줄어든다', () => {
    const d = shapes(beat(0.1)), s = shapes(beat(0.37))
    expect(area(s.lv)).toBeLessThan(area(d.lv) * 0.75)
    expect(area(s.rv)).toBeLessThan(area(d.rv) * 0.8)
  })
})

describe('따라가기', () => {
  it('R-01 순서대로 가면 대동맥에서 끝난다', () => {
    let at = 0
    for (const next of ROUTE.slice(1)) { const r = tryMove(at, next.id); expect(r.ok, next.id).toBe(true); at = r.at }
    expect(ROUTE[at].id).toBe('aorta')
    expect(ROUTE).toHaveLength(12)
  })
  it('R-02 되돌아갈 수 없다', () => { const r = tryMove(3, 'ra'); expect(r.ok).toBe(false); expect(r.message).toContain('되돌아') })
  it('R-03 이어지지 않은 곳이면 지금 위치와 다음 종류를 알린다', () => {
    const r = tryMove(1, 'lv'); expect(r.ok).toBe(false); expect(r.message).toContain('오른심방'); expect(r.message).toContain('판막')
  })
  it('R-04 폐를 지나며 산소를 받는다', () => {
    const r = tryMove(ROUTE.findIndex(s => s.id === 'pulmonary-trunk'), 'pulmonary-veins'); expect(r.ok).toBe(true); expect(r.message).toContain('산소')
  })
})
