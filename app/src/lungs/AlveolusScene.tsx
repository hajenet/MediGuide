import { memo } from 'react'
import { Hits, Labels, Mark, type Spots } from '../lesson/Spots'
import type { Pt } from '../lib/shape'
import { lungs, structureOf } from '../lib/topics'
import { SAC, HALF, bubbles, capillary, floating, gases, redCells, type Capillary } from './alveolus'
import { breath, phaseAt, wrap } from './breath'
import type { SceneProps } from './ChestScene'

const n = (v: number) => v.toFixed(1)
const poly = (ps: readonly Pt[]) => 'M' + ps.map(p => `${n(p.x)} ${n(p.y)}`).join('L')
/** 주변의 다른 폐포. 흐리게 두어 깊이만 준다 */
const NEAR = [[34, 420, 92], [-10, 580, 80], [96, 700, 88], [230, 800, 84], [382, 836, 78], [536, 806, 88], [690, 720, 86], [790, 590, 90], [776, 430, 84], [150, 60, 76], [650, 54, 80]]

const Defs = memo(function Defs() {
  return <defs>
    <radialGradient id="air" gradientUnits="userSpaceOnUse" cx="390" cy="400" r="270"><stop offset="0" stopColor="#FBE9E1" /><stop offset=".6" stopColor="#F3CBBE" /><stop offset="1" stopColor="#DC9A92" /></radialGradient>
    <radialGradient id="near" cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#2F8A7D" /><stop offset="1" stopColor="#12645A" /></radialGradient>
    <linearGradient id="plasma" gradientUnits="userSpaceOnUse" x1="140" y1="0" x2="660" y2="0"><stop offset="0" stopColor="#4759A8" /><stop offset=".34" stopColor="#6A4A8C" /><stop offset=".6" stopColor="#B23C44" /><stop offset="1" stopColor="#C4382E" /></linearGradient>
    {[['red', '#FF8A74', '#C92E22', '#7E1512'], ['blue', '#A9B9FA', '#5F76D3', '#2A3782']].map(([id, a, b, c]) => <g key={id} id={`disc-${id}`}><ellipse rx="19" ry="16" fill={b} stroke={c} strokeWidth="2" /><ellipse rx="15.5" ry="12.5" fill={a} opacity=".75" /><ellipse rx="8.5" ry="6.5" fill={b} /><path d="M-12-6Q-6-13 4-12" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".55" /></g>)}
    <g id="o2"><circle cx="-5" r="6.6" fill="#E8FBFF" stroke="#13607C" strokeWidth="2" /><circle cx="5" r="6.6" fill="#E8FBFF" stroke="#13607C" strokeWidth="2" /></g>
    <g id="co2"><circle cx="-9" r="5.4" fill="#5D6B69" stroke="#152B28" strokeWidth="1.8" /><circle cx="9" r="5.4" fill="#5D6B69" stroke="#152B28" strokeWidth="1.8" /><circle r="6.6" fill="#2B3A38" stroke="#F1FAF7" strokeWidth="1.2" /></g>
  </defs>
})

/** 세기관지에서 주머니로 이어지는 길. 벽은 맨 위 두 폐포의 안쪽 어깨에 붙는다 */
function Duct({ e }: { e: number }) {
  const bs = bubbles(e), at = (b: typeof bs[0], a: number) => `${n(b.x + Math.cos(a) * (b.r - 3))} ${n(b.y + Math.sin(a) * (b.r - 3))}`, l = at(bs[5], -0.75), r = at(bs[0], Math.PI + 0.75)
  const left = `M338-60C340 60 352 150 340 214C334 246 322 268 ${l}`, right = `M462-60C460 60 448 150 460 214C466 246 478 268 ${r}`
  return <g>
    <path d={`${left}L330 380H470L${r}C478 268 466 246 460 214C448 150 460 60 462-60Z`} fill="url(#air)" />
    <g fill="none" strokeLinecap="round">{[['#7A3440', 25], ['#D88478', 20], ['#F6D2C2', 7]].map(([c, w]) => <path key={c} d={left + right} stroke={c as string} strokeWidth={w as number} />)}</g>
    {/* 세기관지 벽의 근육. 끝으로 갈수록 사라진다 */}
    {[-20, 14, 48, 82, 116, 150].map((y, i) => <g key={y} fill="none" stroke="#A9322F" strokeWidth={9 - i * 0.8} strokeLinecap="round"><path d={`M${332 + i * 2.2} ${y}q-3 9 1 16`} /><path d={`M${468 - i * 2.2} ${y}q3 9-1 16`} /></g>)}
  </g>
}

function Sac({ e }: { e: number }) {
  const bs = bubbles(e)
  /** 이웃한 폐포 사이의 벽. 바깥 골짜기에서 안쪽으로 뻗다가 둥글게 끝난다 */
  const septa = bs.slice(1).map((b, i) => { const a = bs[i], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, k = Math.hypot(m.x - SAC.x, m.y - SAC.y), ux = (m.x - SAC.x) / k, uy = (m.y - SAC.y) / k; return { from: `${n(m.x + ux * 48)} ${n(m.y + uy * 48)}`, to: `${n(m.x - ux * 26)} ${n(m.y - uy * 26)}`, mid: `${n(m.x + uy * 7)} ${n(m.y - ux * 7)}` } })
  return <g>
    {bs.map((b, i) => <circle key={i} cx={n(b.x)} cy={n(b.y)} r={n(b.r + 2)} fill="#7A3440" />)}
    {bs.map((b, i) => <circle key={i} cx={n(b.x)} cy={n(b.y)} r={n(b.r)} fill="#EFA99B" />)}
    {bs.map((b, i) => <circle key={i} cx={n(b.x)} cy={n(b.y)} r={n(b.r - 7)} fill="url(#air)" />)}
    <circle cx={SAC.x} cy={SAC.y} r={134} fill="url(#air)" />
    <g fill="none" strokeLinecap="round">{[['#B8625F', 17], ['#EFA99B', 13.5], ['#FBD6CB', 4]].map(([c, w]) => septa.map((s, i) => <path key={`${c}${i}`} d={`M${s.from}Q${s.mid} ${s.to}`} stroke={c as string} strokeWidth={w as number} />))}</g>
    {bs.map((b, i) => { const a = Math.atan2(b.y - SAC.y, b.x - SAC.x) + (i % 2 ? 0.5 : -0.35), r = b.r - 4; return <g key={i} transform={`translate(${n(b.x + Math.cos(a) * r)} ${n(b.y + Math.sin(a) * r)}) rotate(${n(a * 57.3 + 90)})`}><ellipse rx="15" ry="6.5" fill="#EFA99B" stroke="#C9746F" /><ellipse rx="8" ry="4" fill="#8A4A78" /></g> })}
    {bs.map((b, i) => { const a = Math.atan2(b.y - SAC.y, b.x - SAC.x), p = (t: number) => `${n(b.x + Math.cos(t) * (b.r - 17))} ${n(b.y + Math.sin(t) * (b.r - 17))}`; return <path key={i} d={`M${p(a - 0.6)}A${n(b.r - 17)} ${n(b.r - 17)} 0 0 1 ${p(a + 0.25)}`} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".5" /> })}
  </g>
}

function Vessel({ c }: { c: Capillary }) {
  const d = poly(c.ps), s = (stroke: string, w: number) => <path d={d} stroke={stroke} strokeWidth={w} />
  return <g fill="none" strokeLinejoin="round">{s('#5A2A3C', HALF * 2 + 9)}{s('#EDB7AE', HALF * 2 + 6)}{s('url(#plasma)', HALF * 2)}
    {[9, 24, 39, 54].map(i => { const p = c.wall[i], q = c.wall[i + 1], a = Math.atan2(q.y - p.y, q.x - p.x), k = HALF + 1; return <g key={i} transform={`translate(${n(p.x - Math.sin(a) * -k)} ${n(p.y + Math.cos(a) * -k)}) rotate(${n(a * 57.3)})`}><ellipse rx="13" ry="4.5" fill="#8A4A78" stroke="#EDB7AE" strokeWidth="1.5" /></g> })}
  </g>
}

export function alveolusSpots(c: Capillary, e: number, cell: Pt): Spots {
  const bs = bubbles(e), film = c.wall.map(p => { const dx = SAC.x - p.x, dy = SAC.y - p.y, k = (HALF + 6) / Math.hypot(dx, dy); return { x: p.x + dx * k, y: p.y + dy * k } })
  return {
    bronchiole: { at: { x: 400, y: 60 }, d: 'M400-60V170', w: 116, label: [18, 40, 'start'] },
    alveolus: { at: { x: bs[4].x, y: bs[4].y }, d: `M${SAC.x - 1} ${SAC.y}` + bs.map(b => `M${n(b.x - b.r)} ${n(b.y)}a${n(b.r)} ${n(b.r)} 0 1 0 ${n(b.r * 2)} 0a${n(b.r)} ${n(b.r)} 0 1 0-${n(b.r * 2)} 0`).join('') + `M270 ${SAC.y}a130 130 0 1 0 260 0a130 130 0 1 0-260 0`, label: [18, 320, 'start'] },
    'respiratory-membrane': { at: film[30], d: poly(film), w: 22, label: [18, 800, 'start'] },
    capillary: { at: c.wall[52], d: poly(c.ps), w: HALF * 2, label: [782, 800, 'end'] },
    'red-cell': { at: cell, r: 26, label: [782, 40, 'end'] },
  }
}
const ORDER = ['bronchiole', 'alveolus', 'capillary', 'respiratory-membrane', 'red-cell']

export function AlveolusScene({ time, selected, labels, onPick, token, tag, current }: SceneProps) {
  const on = current ?? selected
  const b = breath(time), e = b.fill, c = capillary(e), reds = redCells(time, c), gas = gases(time, c)
  // 이름표는 오른쪽 위로 나가는 적혈구 가운데 하나를 가리킨다
  const cell = [...reds].sort((p, q) => Math.abs(p.f - 0.93) - Math.abs(q.f - 0.93))[0], all = alveolusSpots(c, e, cell)
  return <svg className="heart" viewBox="0 0 800 860" role="img" aria-label={`폐포와 모세혈관 단면. ${phaseAt(wrap(time)).ko} 순간`}>
    <Defs />
    <g opacity=".7">{NEAR.map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r * (0.96 + 0.04 * e)} fill="url(#near)" stroke="#3E9486" strokeWidth="4" />)}</g>
    <Vessel c={c} /><Sac e={e} /><Duct e={e} />
    {reds.map((r, i) => <g key={i} transform={`translate(${n(r.x)} ${n(r.y)}) rotate(${n(r.turn * 57.3)})`}><use href="#disc-blue" /><use href="#disc-red" opacity={r.oxygen.toFixed(2)} /></g>)}
    {floating(time).map((p, i) => <use key={i} href="#o2" opacity=".6" transform={`translate(${n(p.x)} ${n(p.y)}) rotate(${n(p.spin)}) scale(.8)`} />)}
    {gas.map((g, i) => g.show < 0.03 ? null : <use key={i} href={`#${g.kind}`} opacity={g.show.toFixed(2)} transform={`translate(${n(g.x)} ${n(g.y)}) rotate(${n(g.spin)})`} />)}
    {b.flow !== 0 && <g transform={`translate(400 118) scale(1 ${b.flow > 0 ? 1 : -1})`}><path d="M-9-40H9V6H25L0 38L-25 6H-9Z" fill="#F1FAF7" stroke="#0A443E" strokeWidth="3" strokeLinejoin="round" /></g>}
    {on && all[on] && <Mark spot={all[on]} />}{token && all[token] && <Mark spot={all[token]} drop />}
    {onPick && <Hits spots={all} order={ORDER} onPick={onPick} />}
    {(labels || (on && all[on])) && <Labels spots={all} name={tag ?? (id => structureOf(lungs, id).ko)} only={labels ? undefined : on} selected={on} onPick={onPick} />}
  </svg>
}
