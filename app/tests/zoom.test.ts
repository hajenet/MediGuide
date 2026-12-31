import { expect, it } from 'vitest'
import { MAX, WHOLE, fit, pan, zoomAt } from '../src/lib/zoom'

const box = { w: 400, h: 300 }
it('Z-01 가리킨 곳이 머물고, 배율과 자리가 범위를 지킨다', () => {
  const v = zoomAt(WHOLE, 2, 100, 120, box); expect((100 - v.x) / v.k).toBeCloseTo(100); expect((120 - v.y) / v.k).toBeCloseTo(120)
  const w = zoomAt(v, 3, 250, 60, box); expect((250 - w.x) / w.k).toBeCloseTo((250 - v.x) / v.k)
  expect(zoomAt(v, 99, 0, 0, box).k).toBe(MAX); expect(zoomAt(w, 0.1, 50, 50, box)).toEqual({ k: 1, x: 0, y: 0 })
  expect(pan(v, 9999, 9999, box)).toEqual({ k: 2, x: 0, y: 0 }); expect(pan(v, -9999, -9999, box)).toEqual({ k: 2, x: -400, y: -300 }); expect(fit({ k: 1, x: 50, y: -50 }, box)).toEqual({ k: 1, x: 0, y: 0 })
})
