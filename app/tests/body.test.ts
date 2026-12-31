import { describe, expect, it } from 'vitest'
import { bodySpots } from '../src/body/BodyScene'
import { ORDER, atlas, find, layerOf } from '../src/body/data'
import { APPENDIX, BOWEL, COLON, DEPTH, DUODENUM, GALLBLADDER, KIDNEYS, LIVER, MID, PANCREAS, SPLEEN, STOMACH, URETERS, BLADDER, kidney, sink, toBody } from '../src/body/geometry'
import { area, middle, type Pt } from '../src/lib/shape'
import { chest } from '../src/lungs/geometry'

const xs = (ps: Pt[]) => ps.map(p => p.x), ys = (ps: Pt[]) => ps.map(p => p.y)
const near = (p: Pt, ps: Pt[]) => Math.min(...ps.map(q => Math.hypot(p.x - q.x, p.y - q.y)))
describe('인체 해부도', () => {
  it('B-01 자료가 모두 있고, 층마다 장기의 자리가 하나씩 있다', () => {
    for (const s of atlas.structures) for (const k of ['id', 'ko', 'en', 'parts', 'desc', 'layer'] as const) expect(s[k], `${s.id}/${k}`).toBeTruthy()
    for (const s of atlas.sources) expect(s.url).toMatch(/^https:\/\//)
    expect(atlas.review.status).toBe('draft'); expect(atlas.visual.simplified.length).toBeGreaterThan(0)
    for (const layer of ['front', 'back'] as const) expect(Object.keys(bodySpots(layer, 0)).sort()).toEqual(atlas.structures.filter(s => layerOf(s.id, layer) === layer).map(s => s.id).sort())
    expect([...ORDER].sort()).toEqual(atlas.structures.map(s => s.id).sort())
  })
  it('B-02 간과 쓸개는 환자의 오른쪽, 위와 비장은 왼쪽이다', () => {
    for (const ps of [LIVER, GALLBLADDER]) expect(middle(ps).x).toBeLessThan(MID)
    for (const ps of [STOMACH, SPLEEN]) expect(middle(ps).x).toBeGreaterThan(MID)
    expect(Math.min(...xs(SPLEEN))).toBeGreaterThan(middle(STOMACH).x); expect(Math.max(...ys(GALLBLADDER))).toBeGreaterThan(Math.max(...ys(LIVER)))
  })
  it('B-03 오른콩팥이 왼콩팥보다 낮다', () => {
    expect(KIDNEYS.right.x).toBeLessThan(MID); expect(KIDNEYS.right.y).toBeGreaterThan(KIDNEYS.left.y); expect(area(kidney('right'))).toBeCloseTo(area(kidney('left')))
  })
  it('B-04 소장은 대장이 두른 틀 안에, 막창자꼬리는 환자의 오른쪽 아래에 있다', () => {
    const coil = BOWEL.flat()
    expect(Math.min(...xs(coil))).toBeGreaterThan(Math.min(...xs(COLON))); expect(Math.max(...xs(coil))).toBeLessThan(Math.max(...xs(COLON))); expect(Math.min(...ys(coil))).toBeGreaterThan(Math.min(...ys(COLON)))
    expect(near(APPENDIX[0], [COLON[0]])).toBeLessThan(16); expect(middle(APPENDIX).x).toBeLessThan(MID); expect(middle(APPENDIX).y).toBeGreaterThan(750)
  })
  it('B-05 샘창자가 췌장 머리를 감싸고, 요관이 콩팥에서 방광까지 이어진다', () => {
    const head = middle(PANCREAS.filter(p => p.x < 400))
    expect(Math.min(...xs(DUODENUM))).toBeLessThan(head.x); expect(Math.min(...ys(DUODENUM))).toBeLessThan(head.y); expect(Math.max(...ys(DUODENUM))).toBeGreaterThan(head.y)
    expect(near(PANCREAS.reduce((a, b) => b.x > a.x ? b : a), SPLEEN)).toBeLessThan(30)
    URETERS.forEach((u, i) => { expect(near(u[0], kidney(i ? 'left' : 'right'))).toBeLessThan(16); expect(near(u.at(-1)!, BLADDER)).toBeLessThan(16) })
  })
  it('B-06 들숨에 가로막과 간이 함께 내려가고 서로 겹치지 않는다', () => {
    const dome = (e: number) => chest(e * DEPTH).diaphragm.map(toBody), top = (e: number) => LIVER.map(p => sink(p, e * DEPTH))
    expect(Math.min(...ys(dome(1)))).toBeGreaterThan(Math.min(...ys(dome(0))) + 5)
    for (const e of [0, 0.5, 1]) { const gap = Math.min(...ys(top(e))) - Math.min(...ys(dome(e))); expect(gap).toBeGreaterThan(-1); expect(gap).toBeLessThan(14) }
  })
  it('설명에 제 이름을 그대로 되풀이하지 않는다', () => { for (const s of atlas.structures) if (s.ko.length > 1) expect(find(s.id).desc.includes(s.ko), s.ko).toBe(false) })
})
