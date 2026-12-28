// 폐포 확대. 공기주머니 단면, 그것을 감싼 모세혈관, 막을 지나는 기체를 시간의 순수 함수로 나타낸다.
import { ramp } from '../lib/clock'
import { along, type Pt } from '../lib/shape'
import { BREATH, breath, wrap } from './breath'

export const SAC: Pt = { x: 400, y: 424 }
export const HALF = 25
const RING = 166, BUBBLE = 82, ANGLES = [-24, 21, 66, 114, 159, 204].map(d => d * Math.PI / 180)
const grown = (e: number) => 0.95 + 0.055 * e
export const bubbles = (e: number) => { const k = grown(e); return ANGLES.map((a, i) => ({ x: SAC.x + Math.cos(a) * RING * k, y: SAC.y + Math.sin(a) * RING * k, r: (BUBBLE + [3, -2, 4, 0, -3, 2][i]) * k })) }

/** 주머니 중심에서 각도 a로 나갔을 때 바깥벽까지의 거리 */
function rim(a: number, bs: ReturnType<typeof bubbles>) {
  let far = 0
  for (const b of bs) { const dx = b.x - SAC.x, dy = b.y - SAC.y, m = dx * Math.cos(a) + dy * Math.sin(a), h = b.r ** 2 - (dx ** 2 + dy ** 2 - m ** 2); if (h > 0) far = Math.max(far, m + Math.sqrt(h)) }
  return far
}
const FROM = 206, TO = -26, STEPS = 64, LEAD = 40
/** 모세혈관의 가운데 선. 폐포 벽에 붙어 왼쪽 위에서 들어와 아래를 돌아 오른쪽 위로 나간다 */
export function capillary(e: number) {
  const bs = bubbles(e)
  const wall = Array.from({ length: STEPS + 1 }, (_, i) => { const a = (FROM + (TO - FROM) * i / STEPS) * Math.PI / 180; let r = 0; for (let k = -3; k <= 3; k++) r += rim(Math.min(3.62, Math.max(-0.48, a + k * 0.035)), bs) / 7; return { x: SAC.x + Math.cos(a) * (r + HALF + 7), y: SAC.y + Math.sin(a) * (r + HALF + 7) } })
  const lead = (ps: Pt[]) => Array.from({ length: LEAD }, (_, i) => along(ps, i / LEAD)), a = wall[0], z = wall[STEPS]
  const out = lead([{ x: 1320, y: -20 }, { x: 900, y: 40 }, { x: 770, y: 120 }, { x: 690, y: 220 }, z]).reverse()
  let ps = [...lead([{ x: -520, y: -20 }, { x: -100, y: 40 }, { x: 30, y: 120 }, { x: 110, y: 220 }, a]), ...wall, ...out]
  // 들고 나는 곳의 꺾임을 고른다
  for (let k = 0; k < 6; k++) ps = ps.map((p, i) => i > LEAD - 10 && i < LEAD + 5 || i > LEAD + STEPS - 5 && i < LEAD + STEPS + 10 ? { x: (ps[i - 1].x + ps[i + 1].x + p.x) / 3, y: (ps[i - 1].y + ps[i + 1].y + p.y) / 3 } : p)
  const at = [0]
  for (let i = 1; i < ps.length; i++) at.push(at[i - 1] + Math.hypot(ps[i].x - ps[i - 1].x, ps[i].y - ps[i - 1].y))
  return { ps, wall, at, len: at[at.length - 1], enter: at[LEAD], leave: at[LEAD + STEPS] }
}
export type Capillary = ReturnType<typeof capillary>
export function pointOn(c: Capillary, u: number) {
  const s = Math.min(1, Math.max(0, u)) * c.len, i = Math.max(1, c.at.findIndex(a => a >= s)), a = c.ps[i - 1], b = c.ps[i], v = (s - c.at[i - 1]) / (c.at[i] - c.at[i - 1])
  return { x: a.x + (b.x - a.x) * v, y: a.y + (b.y - a.y) * v, turn: Math.atan2(b.y - a.y, b.x - a.x) }
}

export const CELLS = 32, PER_BREATH = 6
/** 피가 산소로 채워진 정도. f는 폐포 벽에 닿은 구간에서의 위치(0~1)이며 앞부분에서 거의 끝난다 */
export const oxygen = (f: number) => ramp(f, 0.02, 0.45)
export type Red = Pt & { f: number; turn: number; oxygen: number }
export function redCells(time: number, c = capillary(breath(time).fill)): Red[] {
  const t = wrap(time) / BREATH
  return Array.from({ length: CELLS }, (_, i) => { const u = ((i + PER_BREATH * t) / CELLS) % 1; const f = (u * c.len - c.enter) / (c.leave - c.enter); return { ...pointOn(c, u), f, oxygen: oxygen(f) } })
}

export type Gas = Pt & { kind: 'o2' | 'co2'; depth: number; show: number; spin: number; life: number }
let seed = 23
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const make = (kind: Gas['kind'], n: number) => Array.from({ length: n }, (_, i) => ({ kind, u: 7 / 64 + (i + rnd() * 0.7) / n * 0.58, off: (i * 0.382 + rnd() * 0.15) % 1, side: (rnd() - 0.5) * 50, deep: 70 + rnd() * 90, wave: rnd() * 6 }))
const movers = [...make('o2', 34), ...make('co2', 18)]
/** depth는 막을 0으로 본 깊이. 음수는 폐포 쪽, 양수는 피 쪽. 산소는 늘고 이산화탄소는 준다 */
export function gases(time: number, c = capillary(breath(time).fill)): Gas[] {
  const t = wrap(time) / BREATH
  return movers.map(m => {
    const life = (m.off + t * 2) % 1, i = Math.round(m.u * STEPS), p = c.wall[i], n = Math.hypot(p.x - SAC.x, p.y - SAC.y), ux = (p.x - SAC.x) / n, uy = (p.y - SAC.y) / n
    const go = m.kind === 'o2' ? life : 1 - life, depth = -m.deep + (m.deep + HALF) * go
    const sway = Math.sin(life * Math.PI) * m.side * Math.max(0, -depth) / m.deep, r = depth - HALF - 4
    return { kind: m.kind, depth, life, show: Math.min(1, life * 7, (1 - life) * 7), spin: m.wave * 60 + life * 140, x: p.x + ux * r - uy * sway, y: p.y + uy * r + ux * sway }
  })
}
/** 주머니 안을 떠도는 산소. 한 호흡마다 제자리로 돌아온다 */
const floaters = Array.from({ length: 26 }, () => ({ a: rnd() * 6.283, r: Math.sqrt(rnd()) * 150, k: 1 + Math.floor(rnd() * 2), q: rnd() * 6.283, w: 12 + rnd() * 16 }))
export const floating = (time: number) => { const t = wrap(time) / BREATH * 2 * Math.PI; return floaters.map(f => ({ x: SAC.x + Math.cos(f.a) * f.r + Math.cos(t * f.k + f.q) * f.w, y: SAC.y + Math.sin(f.a) * f.r + Math.sin(t * f.k + f.q) * f.w, spin: f.q * 57 + Math.sin(t) * 40 })) }
