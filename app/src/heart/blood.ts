// 적혈구의 위치. 문이 열린 시간에만 다음 방으로 옮기므로 닫힌 판막을 지나지 않는다.
import { BEAT, beat, ramp, wrap } from './cycle'
import { along, line, middle, shapes, type Pt } from './geometry'

type Room = 'vein' | 'atrium' | 'ventricle' | 'artery'
export type Cell = { side: 'right' | 'left'; lane: number; lag: number; u: number; a: Pt; v: Pt; w: number; late: boolean }
export type Drop = Pt & { room: Room; show: number; spin: number; layer: 'back' | 'aorta' | 'trunk' | 'front' }

let seed = 7
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const spot = (rx: number, ry: number): Pt => { const r = Math.sqrt(rnd()), q = rnd() * Math.PI * 2; return { x: r * rx * Math.cos(q), y: r * ry * Math.sin(q) } }
// 피 한 방울은 세 박동에 걸쳐 지나간다. 같은 방울을 한 박동씩 늦춘 셋을 함께 그려 박동 경계가 이어진다
const LIFE = 3, PER = 40

export const cells: Cell[] = (['right', 'left'] as const).flatMap(side => Array.from({ length: PER }, (_, i) => ({
  side, lane: i % 2, u: rnd(), a: spot(46, 44), v: side === 'right' ? spot(38, 58) : spot(36, 72), w: rnd() * 2 - 1, late: rnd() < 0.25,
})).flatMap(c => Array.from({ length: LIFE }, (_, lag) => ({ ...c, lag }))))

const VEIN = { right: ['svc', 'ivc'], left: ['pvUpper', 'pvLower'] } as const
const mix = (a: Pt, b: Pt, u: number): Pt => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u })
/** a에서 문 g를 지나 z로 가는 곡선. 앞뒤를 나눠 문을 정확히 u=0.5에 지난다 */
const through = (a: Pt, g: Pt, z: Pt, u: number) => u < 0.5 ? mix(a, g, u * 2) : mix(g, z, u * 2 - 1)

export function bloodAt(time: number): Drop[] {
  const t = wrap(time), b = beat(t), s = shapes(b)
  return cells.map(c => {
    const T = t + c.lag * BEAT, right = c.side === 'right'
    const k = 1 - 0.3 * b.squeeze, ka = b.atrium
    const ac = right ? { x: 268, y: 442 } : { x: 576, y: 394 }, vc = right ? { x: 376, y: 606 + 4 * b.squeeze } : { x: 548, y: 606 }
    const atrium = { x: ac.x + c.a.x * ka, y: ac.y + c.a.y * ka }, room = { x: vc.x + c.v.x * k, y: vc.y + c.v.y * k }
    const gate = (r: readonly Pt[], spread: number) => { const m = middle(r); return { x: m.x + (r[1].x - m.x) * c.w * spread, y: m.y + (r[1].y - m.y) * c.w * spread } }
    const av = gate(right ? s.tricuspid : s.mitral, 0.45), sl = gate(right ? s.pulmonary : s.aortic, 0.5)
    const vein = line(VEIN[c.side][c.lane]), side = { x: c.w * 9, y: c.w * 5 }
    const out = right ? (c.lane ? line('rpa') : line('trunk').slice(1)) : line('aorta').slice(1)
    // 오른폐동맥은 폐동맥간의 갈림길에서 시작한다
    const start = right ? along(line('trunk'), 0.24 + 0.16 * c.u) : along(line('aorta'), 0.12 + 0.12 * c.u)
    const wait = { x: start.x + side.x, y: start.y + side.y }

    // 네 번의 이동. 각 창은 해당 판막이 열려 있는 시간 안에 있다
    const w1 = c.late ? [BEAT + 0.004, BEAT + 0.05 + 0.022 * c.u] : [0.47 + 0.10 * c.u, 0.62 + 0.15 * c.u]
    const w2 = [BEAT + 0.165 + 0.07 * c.u, BEAT + 0.265 + 0.075 * c.u], w3 = [BEAT + 0.36 + 0.10 * c.u, 2 * BEAT + 0.5 + 0.28 * c.u]
    const spin = c.u * 360 + 90 * T
    if (T < w1[0]) {
      const u = ramp(T, 0.02 + 0.10 * c.u, 0.32 + 0.12 * c.u), tail = vein[vein.length - 1]
      const p = along(vein, u), e = u ** 3
      return { x: p.x + side.x * (1 - e) + (atrium.x - tail.x) * e, y: p.y + side.y * (1 - e) + (atrium.y - tail.y) * e, room: u < 0.9 ? 'vein' : 'atrium', show: ramp(u, 0, 0.08), spin, layer: 'front' }
    }
    if (T < w2[0]) { const u = ramp(T, w1[0], w1[1]); return { ...through(atrium, av, room, u), room: u < 0.5 ? 'atrium' : 'ventricle', show: 1, spin, layer: 'front' } }
    if (T < w3[0]) {
      const u = ramp(T, w2[0], w2[1])
      // 유출로를 거쳐 나가 심실 사이 벽을 가로지르지 않는다
      const neck = right ? { x: 392, y: 486 } : { x: 498, y: 500 }
      const p = u < 0.5 ? along([room, neck, sl], u * 2) : mix(sl, wait, u * 2 - 1)
      return { ...p, room: u < 0.5 ? 'ventricle' : 'artery', show: 1, spin, layer: u < 0.5 ? 'front' : right ? 'trunk' : 'aorta' }
    }
    const u = ramp(T, w3[0], w3[1])
    if (right && c.lane) {
      const fork = along(line('trunk'), 0.52), q = Math.min(1, u / 0.3)
      const p = u < 0.3 ? mix(wait, fork, q) : along([fork, ...out.slice(1)], (u - 0.3) / 0.7)
      return { x: p.x, y: p.y + side.y * (u < 0.3 ? 0 : 1) * Math.min(1, (u - 0.3) * 5), room: 'artery', show: 1 - ramp(u, 0.93, 1), spin, layer: u < 0.3 ? 'trunk' : 'back' }
    }
    const p = along([wait, ...out.slice(1)], u), e = Math.min(1, u * 4)
    return { x: p.x + side.x * e * 0.6, y: p.y + side.y * e, room: 'artery', show: 1 - ramp(u, 0.92, 1), spin, layer: right ? 'trunk' : 'aorta' }
  })
}
