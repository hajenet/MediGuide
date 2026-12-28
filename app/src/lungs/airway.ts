// 기관지 나무. 폐 안에 흩뿌린 점을 향해 가지를 뻗는 공간 채우기 방식이라 폐 모양을 고르게 채운다. 한 번만 계산한다.
import { along, inside, type Pt } from '../lib/shape'
import { LOBAR, MAIN, REST, TRACHEA, distance, type Side } from './geometry'

export type Twig = Pt & { up: number; w: number; side: Side; leaf: boolean }
let seed = 41
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const STEP = 8, REACH = 95, KILL = 15, SEEDS = 210

const chain = (ps: Pt[]) => { let n = 0; for (let i = 1; i < ps.length; i++) n += Math.hypot(ps[i].x - ps[i - 1].x, ps[i].y - ps[i - 1].y); const k = Math.max(2, Math.round(n / STEP)); return Array.from({ length: k + 1 }, (_, i) => along(ps, i / k)) }

function grow(side: Side): Twig[] {
  const lung = REST[side], nodes: Twig[] = [], add = (p: Pt, up: number) => { nodes.push({ x: p.x, y: p.y, up, w: 0, side, leaf: true }); if (up >= 0) nodes[up].leaf = false; return nodes.length - 1 }
  let last = -1
  for (const p of chain(MAIN[side].line)) last = add(p, last)
  const main = nodes.length
  for (const l of LOBAR[side]) {
    const c = chain(l); let at = 0
    for (let i = 0; i < main; i++) if (Math.hypot(nodes[i].x - c[0].x, nodes[i].y - c[0].y) < Math.hypot(nodes[at].x - c[0].x, nodes[at].y - c[0].y)) at = i
    for (const p of c.slice(1)) at = add(p, at)
  }
  let goals: Pt[] = []
  const xs = lung.map(p => p.x), ys = lung.map(p => p.y), box = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  while (goals.length < SEEDS) { const p = { x: box[0] + rnd() * (box[1] - box[0]), y: box[2] + rnd() * (box[3] - box[2]) }; if (inside(p, lung) && distance(p, lung) > 17) goals.push(p) }
  for (let turn = 0; turn < 90 && goals.length; turn++) {
    const pull = new Map<number, Pt>()
    for (const g of goals) {
      let best = -1, d = REACH
      for (let i = main - 1; i < nodes.length; i++) { const q = Math.hypot(nodes[i].x - g.x, nodes[i].y - g.y); if (q < d) { d = q; best = i } }
      if (best < 0) continue
      const s = pull.get(best) ?? { x: 0, y: 0 }, n = nodes[best]
      pull.set(best, { x: s.x + (g.x - n.x) / d, y: s.y + (g.y - n.y) / d })
    }
    if (!pull.size) break
    for (const [i, v] of pull) {
      const h = Math.hypot(v.x, v.y) || 1, q = { x: nodes[i].x + v.x / h * STEP + (rnd() - 0.5) * 2, y: nodes[i].y + v.y / h * STEP + (rnd() - 0.5) * 2 }
      if (inside(q, lung) && distance(q, lung) > 11) add(q, i)
    }
    goals = goals.filter(g => !nodes.some(n => Math.hypot(n.x - g.x, n.y - g.y) < KILL))
  }
  // 굵기는 끝에서부터 모은다. 갈라진 가지의 굵기가 합쳐져 줄기가 된다
  const E = 2.05, sum = nodes.map(n => n.leaf ? 2.1 ** E : 0)
  for (let i = nodes.length - 1; i >= 0; i--) { const { up } = nodes[i]; if (up >= 0) sum[up] += sum[i]; nodes[i].w = i < main ? MAIN[side].width : Math.min(21, sum[i] ** (1 / E)) }
  return nodes
}
export const TREE: Record<Side, Twig[]> = { right: grow('right'), left: grow('left') }

/** 기관 꼭대기에서 가지 끝까지의 길. 공기 알갱이가 이 길로만 다닌다 */
export type Way = { ps: Pt[]; at: number[]; len: number }
export const WAYS: Way[] = (['right', 'left'] as const).flatMap(side => {
  const t = TREE[side], ends = t.map((n, i) => n.leaf ? i : -1).filter(i => i >= 0), pick = ends.filter((_, k) => k % Math.max(1, Math.floor(ends.length / 40)) === 0)
  return pick.map(end => {
    const back: Pt[] = []
    for (let i = end; i >= 0; i = t[i].up) back.push(t[i])
    const ps = [...chain(TRACHEA).slice(0, -1), ...back.reverse()], at = [0]
    for (let i = 1; i < ps.length; i++) at.push(at[i - 1] + Math.hypot(ps[i].x - ps[i - 1].x, ps[i].y - ps[i - 1].y))
    return { ps, at, len: at[at.length - 1] }
  })
})
