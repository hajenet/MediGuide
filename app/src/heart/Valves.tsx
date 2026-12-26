import type { Beat } from './cycle'
import type { Pt } from './geometry'

const add = (p: Pt, d: Pt, k: number): Pt => ({ x: p.x + d.x * k, y: p.y + d.y * k })
const mix = (a: Pt, b: Pt, u: number): Pt => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u })
const f = (p: Pt) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`
function axes(ring: readonly Pt[]) {
  const [a, b] = ring, w = Math.hypot(b.x - a.x, b.y - a.y), side = { x: (b.x - a.x) / w, y: (b.y - a.y) / w }
  return { a, b, w, side, down: { x: -side.y, y: side.x } }
}
/** 뿌리는 두껍고 끝은 얇은 판막엽 */
function Leaflet({ root, belly, tip, n }: { root: Pt; belly: Pt; tip: Pt; n: Pt }) {
  const d = `M${f(add(root, n, -5))}Q${f(add(belly, n, -3.4))} ${f(tip)}Q${f(add(belly, n, 3.4))} ${f(add(root, n, 5))}Z`
  return <><path d={d} fill="#FBEBD3" stroke="#8A5A3E" strokeWidth="1.8" strokeLinejoin="round" /><path d={`M${f(root)}Q${f(belly)} ${f(tip)}`} fill="none" stroke="#fff" strokeWidth="1.6" opacity=".8" /></>
}

export function AtrioventricularValve({ ring, open: o, strings, taut }: { ring: readonly Pt[]; open: number; strings: Pt[]; taut: number }) {
  const { a, b, w, side, down } = axes(ring), m = mix(a, b, 0.5)
  const sides = [{ root: a, s: 1 }, { root: b, s: -1 }].map(({ root, s }, i) => {
    const shut = add(add(m, down, 20), side, -1.5 * s), wide = add(add(root, down, w * 0.62), side, 15 * s)
    const tip = mix(shut, wide, o), belly = mix(add(mix(root, m, 0.55), down, 4 - 6 * taut), add(add(root, down, w * 0.3), side, 19 * s), o)
    return { root, tip, belly, n: mix(down, { x: side.x * s, y: side.y * s }, o), to: strings[i] }
  })
  return <g>
    <g fill="none" stroke="#FFF2DC" strokeWidth="1.7" opacity=".9">{sides.map((l, i) => [0, 0.45, 0.8].map(u => {
      const p = mix(l.tip, l.belly, u), q = mix(p, l.to, 0.5), slack = (1 - taut) * (6 + 8 * u) * (i ? 1 : -1)
      return <path key={`${i}${u}`} d={`M${f(p)}Q${(q.x + slack).toFixed(1)} ${(q.y + 4 * (1 - taut)).toFixed(1)} ${f({ x: l.to.x + (u - 0.4) * 8, y: l.to.y + 2 })}`} />
    }))}</g>
    {sides.map((l, i) => <Leaflet key={i} {...l} />)}
    {[a, b].map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="7.5" fill="#EAC9A8" stroke="#8A5A3E" strokeWidth="1.5" />)}
  </g>
}

export function ArterialValve({ ring, open: o }: { ring: readonly Pt[]; open: number }) {
  const { a, b, w, side, down } = axes(ring), m = mix(a, b, 0.5)
  return <g>
    {[{ root: a, s: 1 }, { root: b, s: -1 }].map(({ root, s }, i) => {
      const tip = mix(add(m, down, -10), add(add(root, down, -w * 0.68), side, 7 * s), o)
      const belly = mix(add(mix(root, m, 0.6), down, 13), add(add(root, down, -w * 0.3), side, 9 * s), o)
      return <Leaflet key={i} root={root} belly={belly} tip={tip} n={mix(down, { x: side.x * s, y: side.y * s }, o)} />
    })}
    {[a, b].map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="6" fill="#EAC9A8" stroke="#8A5A3E" strokeWidth="1.5" />)}
  </g>
}

/** 유두근의 뿌리와 끝. 심실벽을 따라 함께 움직인다 */
export function papillaries(b: Beat): { base: Pt; tip: Pt; w: number }[] {
  const s = b.squeeze, m = (x: number, y: number, dx: number, dy: number): Pt => ({ x: x + dx * s, y: y + dy * s })
  return [
    { base: m(296, 722, 20, -14), tip: m(318, 632, 14, -4), w: 19 }, { base: m(476, 690, -10, -10), tip: m(402, 636, -6, -4), w: 17 },
    { base: m(482, 724, 12, -20), tip: m(526, 628, 6, -8), w: 23 }, { base: m(620, 708, -18, -20), tip: m(580, 622, -10, -6), w: 24 },
  ]
}
export function Papillary({ base, tip, w }: { base: Pt; tip: Pt; w: number }) {
  const d = `M${f({ x: base.x - w, y: base.y })}C${f({ x: base.x - w * 0.8, y: base.y - 26 })} ${f({ x: tip.x - w * 0.7, y: tip.y + 16 })} ${f({ x: tip.x - 5, y: tip.y })}Q${f({ x: tip.x, y: tip.y - 5 })} ${f({ x: tip.x + 5, y: tip.y })}C${f({ x: tip.x + w * 0.7, y: tip.y + 16 })} ${f({ x: base.x + w * 0.8, y: base.y - 26 })} ${f({ x: base.x + w, y: base.y })}Z`
  return <g><path d={d} fill="#C65A4E" stroke="#6E1A1C" strokeWidth="1.8" /><path d={`M${f({ x: base.x - w * 0.3, y: base.y - 6 })}Q${f({ x: tip.x - w * 0.5, y: tip.y + 26 })} ${f({ x: tip.x - 1, y: tip.y + 6 })}`} fill="none" stroke="#F3A693" strokeWidth="2.6" strokeLinecap="round" opacity=".8" /></g>
}
