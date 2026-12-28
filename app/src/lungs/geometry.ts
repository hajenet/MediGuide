// 가슴 이마면 단면의 윤곽. 화면 왼쪽이 환자의 오른쪽, 좌표계는 800 x 860. 숨을 다 내쉰 모양을 적고 warp로 부풀린다.
import { ramp } from '../lib/clock'
import { closed, inside, open, type Pt } from '../lib/shape'

export type Side = 'right' | 'left'
const P = (ps: number[][]): Pt[] => ps.map(([x, y]) => ({ x, y }))
export const MID = 400

/** 폐, 기관지, 심장, 가로막이 모두 이 한 함수로 움직이므로 서로 벌어지거나 겹치지 않는다 */
export function warp(p: Pt, e: number): Pt {
  const a = Math.abs(p.x - MID), side = ramp(a, 60, 300)
  const down = 54 * ramp(p.y, 300, 620) * (0.55 + 0.45 * ramp(a, 0, 120)) * (1 - 0.62 * ramp(a, 190, 310))
  return { x: p.x + Math.sign(p.x - MID) * 17 * e * side, y: p.y + e * (down - 9 * side * (1 - ramp(p.y, 250, 560))) }
}

// 꼭대기에서 바깥쪽을 따라 내려가 바닥을 지나 안쪽으로 올라온다. base는 가로막에 닿는 점
const R = { outer: P([[300, 118], [246, 138], [190, 200], [142, 300], [108, 420], [92, 545], [88, 640], [92, 704]]), base: P([[140, 652], [196, 616], [252, 602], [306, 612], [346, 640]]), inner: P([[352, 560], [350, 470], [346, 380], [348, 290], [342, 200], [330, 142]]) }
const L = { outer: P([[500, 118], [554, 138], [610, 200], [658, 300], [692, 420], [708, 545], [712, 650], [708, 718]]), base: P([[664, 674], [610, 640], [560, 630], [520, 640]]), inner: P([[506, 606], [536, 556], [534, 494], [494, 440], [462, 388], [452, 290], [458, 200], [470, 142]]) }
export const REST: Record<Side, Pt[]> = { right: [...R.outer, ...R.base, ...R.inner], left: [...L.outer, ...L.base, ...L.inner] }

/** 엽 사이의 틈새. 오른폐는 두 줄이라 세 엽, 왼폐는 한 줄이라 두 엽이다 */
const FISSURE = {
  right: [P([[60, 462], [160, 446], [260, 432], [370, 416]]), P([[60, 500], [130, 548], [196, 596], [262, 680]])],
  left: [P([[740, 486], [668, 548], [610, 602], [566, 700]])],
} satisfies Record<Side, Pt[][]>
export const LOBES: Record<Side, { ko: string; region: Pt[] }[]> = {
  right: [{ ko: '위엽', region: [] }, { ko: '중간엽', region: [...FISSURE.right[0], ...P([[380, 760], [262, 760]]), ...FISSURE.right[1].slice().reverse()] }, { ko: '아래엽', region: [...FISSURE.right[1], ...P([[262, 800], [40, 800], [40, 500]])] }],
  left: [{ ko: '위엽', region: [] }, { ko: '아래엽', region: [...FISSURE.left[0], ...P([[566, 800], [780, 800], [780, 486]])] }],
}

const mirror = (s: Side) => s === 'right' ? -1 : 1
/** 폐 바깥선을 밖으로 밀어낸 가슴벽의 가운데 선. 갈비뼈 단면이 이 위에 놓인다 */
function wall(side: Side, e: number) {
  const ps = [...(side === 'right' ? R : L).outer, { x: MID + mirror(side) * 308, y: 780 }, { x: MID + mirror(side) * 300, y: 900 }].map(p => warp(p, e))
  return ps.map((p, i) => {
    const a = ps[Math.max(0, i - 1)], b = ps[Math.min(ps.length - 1, i + 1)], n = Math.hypot(b.x - a.x, b.y - a.y), k = mirror(side) * 32 / n
    return { x: p.x + (b.y - a.y) * k, y: p.y - (b.x - a.x) * k }
  })
}

export function chest(e: number) {
  const go = (ps: Pt[]) => ps.map(p => warp(p, e))
  const base = (s: typeof R) => go(s.base).map(p => ({ x: p.x, y: p.y + 12 }))
  const lung = { right: go(REST.right), left: go(REST.left) }
  // 가로막은 폐 바닥을 12px 아래에서 그대로 따라가고, 양 끝은 갈비뼈 안쪽에 붙는다
  const edge = (x: number, y: number) => { const p = warp({ x, y }, e); return { x: p.x, y } }
  const top = [edge(82, 800), edge(83, 742), ...base(R), warp({ x: 400, y: 662 }, e), warp({ x: 462, y: 664 }, e), ...base(L).reverse(), edge(717, 752), edge(718, 806)]
  return { lung, fissures: { right: FISSURE.right.map(go), left: FISSURE.left.map(go) }, lobes: { right: LOBES.right.map(l => go(l.region)), left: LOBES.left.map(l => go(l.region)) }, diaphragm: top, wall: { right: wall('right', e), left: wall('left', e) } }
}
export type Chest = ReturnType<typeof chest>
export const baseOf = (s: Side, e: number) => (s === 'right' ? R : L).base.map(p => warp(p, e))

// 기도. 오른주기관지가 더 짧고 굵고 곧게 선다
export const CARINA: Pt = { x: 400, y: 272 }
export const TRACHEA = P([[404, -60], [401, 60], [399, 170], [400, 272]])
export const MAIN: Record<Side, { line: Pt[]; width: number }> = {
  right: { line: P([[400, 272], [366, 316], [334, 364]]), width: 34 }, left: { line: P([[400, 272], [446, 312], [506, 354]]), width: 27 },
}
/** 엽으로 가는 기관지. 오른쪽 셋, 왼쪽 둘 */
export const LOBAR: Record<Side, Pt[][]> = {
  right: [P([[352, 336], [306, 296], [262, 262]]), P([[334, 364], [306, 440], [288, 512]]), P([[320, 400], [262, 470], [196, 540]])],
  left: [P([[492, 344], [536, 296], [566, 256]]), P([[506, 354], [562, 430], [610, 520]])],
}
export const distance = (p: Pt, ps: readonly Pt[], loop = true) => {
  let m = Infinity
  for (let i = 0; i < ps.length - (loop ? 0 : 1); i++) {
    const a = ps[i], b = ps[(i + 1) % ps.length], dx = b.x - a.x, dy = b.y - a.y, u = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)))
    m = Math.min(m, Math.hypot(p.x - a.x - dx * u, p.y - a.y - dy * u))
  }
  return m
}
export { closed, inside, open }
