// 심장 윤곽. 화면 왼쪽이 환자의 오른쪽인 이마면 단면, 좌표계는 800 x 860.
import type { Beat } from './cycle'

export type Pt = { x: number; y: number }
/** [x, y, 조임 가중치, 판막 고리를 따라 내려가는 정도] */
type P = readonly [number, number, number, number]

const OUTER: P[] = [[262, 318, 0, 0], [196, 372, 0, 0], [170, 455, 0, .2], [186, 532, .2, .6], [226, 600, 1, .5], [280, 672, 1, .2], [362, 734, 1, 0], [462, 782, .8, 0], [545, 790, .5, 0], [618, 746, .9, 0], [668, 660, 1, .1], [688, 565, 1, .3], [676, 476, .3, .6], [655, 400, 0, .2], [600, 326, 0, 0], [500, 292, 0, 0], [380, 300, 0, 0]]
const TRI_A: P = [236, 556, 0, 1], TRI_B: P = [346, 514, 0, 1], MIT_A: P = [524, 470, 0, 1], MIT_B: P = [622, 466, 0, 1]
const AO_A: P = [446, 432, 0, .45], AO_B: P = [500, 424, 0, .45], PU_A: P = [358, 414, 0, .3], PU_B: P = [410, 406, 0, .3]
const RA: P[] = [[250, 356, 1, 0], [312, 366, 1, 0], [340, 430, 1, .2], TRI_B, TRI_A, [208, 508, .7, .6], [196, 440, 1, .1], [212, 384, 1, 0]]
const LA: P[] = [[520, 344, 1, 0], [580, 326, 1, 0], [634, 354, 1, 0], [646, 410, 1, .2], MIT_B, MIT_A, [510, 424, .7, .3], [504, 380, 1, 0]]
const RV: P[] = [PU_A, PU_B, [424, 480, .5, .2], [430, 570, .7, .1], [446, 660, .8, 0], [468, 742, .6, 0], [398, 726, .9, 0], [322, 682, 1, .1], [262, 612, 1, .3], TRI_A, TRI_B, [366, 470, .3, .5]]
const LV: P[] = [AO_A, AO_B, MIT_A, MIT_B, [612, 540, 1, .3], [604, 620, 1, .1], [576, 692, .95, 0], [540, 734, .7, 0], [508, 694, .9, 0], [488, 610, 1, .1], [474, 520, .8, .3]]

const center = { heart: { x: 460, y: 600 }, rv: { x: 384, y: 610 }, lv: { x: 546, y: 606 }, ra: { x: 268, y: 440 }, la: { x: 575, y: 392 } }
const DROP = 20
const move = ([x, y, w, d]: P, c: Pt, k: number, s: number): Pt => ({ x: x + (c.x - x) * w * k, y: y + (c.y - y) * w * k + d * DROP * s })

export function shapes(b: Beat) {
  const s = b.squeeze, at = 1 - b.atrium
  const list = (ps: P[], c: Pt, k: number) => ps.map(p => move(p, c, k, s))
  const ring = (a: P, z: P) => [move(a, center.heart, 0, s), move(z, center.heart, 0, s)] as const
  return {
    outer: list(OUTER, center.heart, 0.045 * s), ra: list(RA, center.ra, at), la: list(LA, center.la, at),
    rv: list(RV, center.rv, 0.24 * s), lv: list(LV, center.lv, 0.36 * s),
    tricuspid: ring(TRI_A, TRI_B), mitral: ring(MIT_A, MIT_B), aortic: ring(AO_A, AO_B), pulmonary: ring(PU_A, PU_B),
  }
}
export type Shapes = ReturnType<typeof shapes>

const n = (v: number) => v.toFixed(1)
/** 점을 지나는 매끄러운 닫힌 곡선(Catmull-Rom) */
export function closed(ps: readonly Pt[], tight = 6) {
  const at = (i: number) => ps[(i + ps.length) % ps.length]
  let d = `M${n(ps[0].x)} ${n(ps[0].y)}`
  for (let i = 0; i < ps.length; i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2)
    d += `C${n(b.x + (c.x - a.x) / tight)} ${n(b.y + (c.y - a.y) / tight)} ${n(c.x - (e.x - b.x) / tight)} ${n(c.y - (e.y - b.y) / tight)} ${n(c.x)} ${n(c.y)}`
  }
  return d + 'Z'
}
/** 점을 지나는 열린 곡선 */
export function open(ps: readonly Pt[]) {
  let d = `M${n(ps[0].x)} ${n(ps[0].y)}`
  for (let i = 0; i < ps.length - 1; i++) {
    const a = ps[i - 1] ?? ps[i], b = ps[i], c = ps[i + 1], e = ps[i + 2] ?? c
    d += `C${n(b.x + (c.x - a.x) / 6)} ${n(b.y + (c.y - a.y) / 6)} ${n(c.x - (e.x - b.x) / 6)} ${n(c.y - (e.y - b.y) / 6)} ${n(c.x)} ${n(c.y)}`
  }
  return d
}
/** 심실 안벽의 근육기둥. 벽에서 떨어져 나와 다시 벽에 붙는 가닥이며 방과 함께 움직인다 */
export function strands(ps: readonly Pt[], from: number, to: number, count: number, depth: number, seed: number) {
  const c = middle(ps), at = (f: number) => { const n = ps.length, i = Math.floor(f), p = [i - 1, i, i + 1, i + 2].map(k => ps[(k + n) % n]); return along(p, (1 + f - i) / 3) }
  let r = seed; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647 }
  return Array.from({ length: count }, (_, i) => {
    const a = from + (to - from) * (i + rnd() * 0.8) / count, z = Math.min(to, a + 0.35 + rnd() * 0.55), k = depth * (0.5 + rnd() * 0.8), w = 3 + rnd() * 5
    const p = at(a), q = at(z), m = at((a + z) / 2), pull = (u: Pt) => ({ x: u.x + (c.x - u.x) * k, y: u.y + (c.y - u.y) * k })
    const g = pull(m), h = pull(at(a + (z - a) * 0.25))
    return { w, d: `M${n(p.x)} ${n(p.y)}C${n(h.x)} ${n(h.y)} ${n(g.x)} ${n(g.y)} ${n(q.x)} ${n(q.y)}` }
  })
}
/** 열린 곡선 위의 한 점. u는 0~1 */
export function along(ps: readonly Pt[], u: number): Pt {
  const f = Math.min(ps.length - 1 - 1e-9, Math.max(0, u * (ps.length - 1))), i = Math.floor(f), t = f - i
  const a = ps[i - 1] ?? ps[i], b = ps[i], c = ps[i + 1], e = ps[i + 2] ?? c
  const g = (k: 'x' | 'y') => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3)
  return { x: g('x'), y: g('y') }
}
export const shrink = (ps: readonly Pt[], c: Pt, k: number) => ps.map(p => ({ x: c.x + (p.x - c.x) * k, y: c.y + (p.y - c.y) * k }))
export const middle = (ps: readonly Pt[]): Pt => ({ x: ps.reduce((s, p) => s + p.x, 0) / ps.length, y: ps.reduce((s, p) => s + p.y, 0) / ps.length })
export const area = (ps: readonly Pt[]) => Math.abs(ps.reduce((s, p, i) => { const q = ps[(i + 1) % ps.length]; return s + p.x * q.y - q.x * p.y }, 0)) / 2
export function inside(p: Pt, ps: readonly Pt[]) {
  let hit = false
  for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) {
    const a = ps[i], b = ps[j]
    if (a.y > p.y !== b.y > p.y && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) hit = !hit
  }
  return hit
}
/** 심실 가운데 높이에서 바깥벽의 가로 두께 */
export function wallThickness(s: Shapes) {
  const cross = (ps: readonly Pt[], y: number) => ps.flatMap((p, i) => { const q = ps[(i + 1) % ps.length]; return p.y > y !== q.y > y ? [p.x + (q.x - p.x) * (y - p.y) / (q.y - p.y)] : [] })
  const y = 622
  return { rv: Math.min(...cross(s.rv, y)) - Math.min(...cross(s.outer, y)), lv: Math.max(...cross(s.outer, y)) - Math.max(...cross(s.lv, y)) }
}

// 혈관의 중심선
export const VESSELS = {
  svc: [[262, -30], [260, 140], [262, 250], [270, 380]], ivc: [[206, 900], [208, 740], [210, 640], [222, 520]],
  pvUpper: [[850, 312], [720, 330], [660, 348], [600, 372]], pvLower: [[850, 430], [720, 416], [664, 408], [604, 402]],
  aorta: [[473, 428], [446, 350], [404, 262], [390, 176], [430, 108], [510, 86], [582, 116], [614, 190], [629, 270]], aortaDown: [[430, 108], [510, 86], [582, 116], [614, 190], [629, 270], [632, 340], [622, 440]],
  trunk: [[384, 410], [412, 336], [458, 272], [530, 232], [640, 214], [850, 230]], rpa: [[500, 246], [400, 254], [260, 250], [-50, 228]],
  arch1: [[424, 124], [404, 76], [376, -30]], arch2: [[490, 98], [488, 54], [482, -30]], arch3: [[548, 104], [562, 56], [588, -30]],
  pvR1: [[-50, 306], [110, 322], [230, 342]], pvR2: [[-50, 398], [110, 388], [220, 392]],
} satisfies Record<string, number[][]>
export const line = (k: keyof typeof VESSELS): Pt[] => VESSELS[k].map(([x, y]) => ({ x, y }))
