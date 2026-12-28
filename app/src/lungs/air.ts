// 공기 알갱이. 들어온 공기의 양만큼 길을 따라 나아가므로 흐름이 멈추면 알갱이도 멈춘다
import type { Pt } from '../lib/shape'
import { WAYS } from './airway'
import { breath } from './breath'
import { warp } from './geometry'

export type Puff = Pt & { s: number; show: number }
const TRAVEL = 430
let seed = 97
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const puffs = WAYS.flatMap(way => [0, 1].map(k => ({ way, from: -TRAVEL + (k + rnd()) / 2 * (way.len + TRAVEL), off: (rnd() - 0.5) * 2 })))

export function airAt(time: number): Puff[] {
  const e = breath(time).fill
  return puffs.map(({ way, from, off }) => {
    const s = from + TRAVEL * e, i = Math.max(1, way.at.findIndex(a => a >= s)), a = way.ps[i - 1], b = way.ps[i], d = way.at[i] - way.at[i - 1], u = Math.min(1, Math.max(0, (s - way.at[i - 1]) / d))
    // 넓은 길에서는 옆으로 흩어지고 가는 가지에서는 가운데로 모인다
    const wide = 11 * Math.max(0, 1 - Math.max(0, s - 330) / 90), p = warp({ x: a.x + (b.x - a.x) * u - (b.y - a.y) / d * off * wide, y: a.y + (b.y - a.y) * u + (b.x - a.x) / d * off * wide }, e)
    return { ...p, s, show: Math.max(0, Math.min(1, (way.len - s) / 16, s / 20)) }
  })
}
