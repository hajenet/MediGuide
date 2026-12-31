import { describe, expect, it } from 'vitest'
import { inside } from '../src/lib/shape'
import { LAG, PERIOD, depthOf, ivAt, judge, pathAt, stateOf, where, ENTRY, VEIN, NEEDLE, SLIDE } from '../src/practice/iv'
import { LIMBS, sitesOf, swell, type View } from '../src/practice/limbs'
import { BEAT, BP_PERIOD, DIA, SYS, arteryAt, cuffAt, openAt, soundAt } from '../src/practice/pressure'
import { SHOTS, layerAt, shotAt } from '../src/practice/shots'

const VIEWS: View[] = ['arm', 'hand', 'foot'], all = VIEWS.flatMap(sitesOf), verdict = (id: string) => all.find(s => s.id === id)!.verdict
describe('정맥 찾기', () => {
  it('N-01 자리마다 이유가 있고 피부 위에 있다', () => { for (const v of VIEWS) for (const s of sitesOf(v)) { expect(s.why.length, s.id).toBeGreaterThan(30); expect(inside(s.at, LIMBS[v].skin), s.id).toBe(true) } })
  it('N-02 관절, 손목, 갈라지는 곳은 피한다', () => { for (const id of ['arm-cubital', 'arm-wrist', 'arm-branch', 'hand-wrist', 'foot-ankle']) expect(verdict(id), id).toBe('avoid') })
  it('N-03 발에는 먼저 볼 곳이 없다', () => { expect(sitesOf('foot').some(s => s.verdict === 'good')).toBe(false); expect(sitesOf('arm').some(s => s.verdict === 'good')).toBe(true) })
  it('N-04 지혈대는 모든 자리보다 몸쪽이고 묶으면 굵어진다', () => { for (const v of VIEWS) for (const s of sitesOf(v)) expect(s.at.y, s.id).toBeGreaterThan(LIMBS[v].band[0] + 40); expect(swell(10, 1)).toBeGreaterThan(swell(10, 0) * 1.5) })
})
describe('찌르기', () => {
  it('N-05 10~30도에서 정맥에 닿고, 깊으면 뚫는다', () => {
    for (const a of [10, 15, 20, 30]) { const lens = Array.from({ length: 421 }, (_, i) => i); expect(lens.some(l => judge({ angle: a, len: l, taut: true }).state === 'ready'), `${a}도`).toBe(true) }
    expect(where(30, 320)).toBe('through'); expect(where(5, 420)).toBe('above')
  })
  it('N-06 피부를 당기지 않으면 미끄러진다', () => { expect(judge({ angle: 20, len: 260, taut: false })).toMatchObject({ ok: false, state: 'rolled' }); expect(stateOf({ angle: 20, len: 260, taut: false }).flash).toBe(0) })
  it('N-07 끝만 들어가면 카테터는 아직이다', () => {
    const len = Math.ceil(VEIN.top / Math.sin(20 * Math.PI / 180)) + 4
    expect(judge({ angle: 20, len, taut: true }).state).toBe('tip-only'); expect(judge({ angle: 15, len: len + 95, taut: true }).state).toBe('ready')
  })
  it('N-08 순서: 정맥을 뚫지 않고, 지혈대를 풀고 나서 바늘을 빼며, 바늘은 다시 들어가지 않는다', () => {
    let out = 0
    for (let t = 0; t < PERIOD; t += 0.02) {
      const s = ivAt(t); expect(where(s.angle, s.len)).not.toBe('through')
      if (s.flash > 0.01) expect(depthOf(s.angle, s.len), `${t}`).toBeGreaterThan(VEIN.top - 1)
      if (s.slide > 0) expect(where(s.angle, s.len - LAG)).toBe('in')
      if (s.out > 0) { expect(s.tied).toBe(false); expect(s.slide).toBe(1) }
      expect(s.out).toBeGreaterThanOrEqual(out); out = s.out
    }
    const end = pathAt(15, 285 - LAG + SLIDE); expect(end.y).toBeGreaterThan(ENTRY.y + VEIN.top + 5); expect(end.y).toBeLessThan(ENTRY.y + VEIN.bottom - 5); expect(285 + SLIDE).toBeLessThanOrEqual(NEEDLE)
  })
})
it('N-09 약이 알맞은 층에 퍼진다', () => { expect(SHOTS.map(s => layerAt(shotAt(s, 3).y))).toEqual(['dermis', 'fat', 'muscle']) })
it('N-10 두 혈압 사이에서만 소리가 나고, 수축기압보다 높으면 흐르지 않는다', () => {
  for (let t = 4; t < BP_PERIOD; t += 0.01) { const c = cuffAt(t); if (c > SYS) expect(openAt(t)).toBe(0); if (soundAt(t)) { expect(c).toBeLessThanOrEqual(SYS); expect(c).toBeGreaterThanOrEqual(DIA) } if (c < DIA - 18) expect(openAt(t)).toBe(1) }
  const v = Array.from({ length: 81 }, (_, i) => arteryAt(i / 100)); expect(Math.max(...v)).toBeCloseTo(SYS, 0); expect(Math.min(...v)).toBeCloseTo(DIA, 0); expect(arteryAt(BEAT - 1e-6)).toBeCloseTo(arteryAt(0), 0)
})
