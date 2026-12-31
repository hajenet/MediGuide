import { memo } from 'react'
import { Hits, Labels, Mark, type SceneQuiz, type Spots } from '../lesson/Spots'
import { along, closed, middle, open, shrink, type Pt } from '../lib/shape'
import { lungs, structureOf } from '../lib/topics'
import { airAt } from './air'
import { TREE, type Twig } from './airway'
import { breath, phaseAt, wrap } from './breath'
import { CARINA, MAIN, MID, TRACHEA, chest, warp, type Chest, type Side } from './geometry'

const SIDES: Side[] = ['right', 'left'], n = (v: number) => v.toFixed(1)
const poly = (ps: readonly Pt[]) => 'M' + ps.map(p => `${n(p.x)} ${n(p.y)}`).join('L')
let seed = 5
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
/** 폐 겉면의 작은 소엽 무늬 */
const LOBULES = Array.from({ length: 230 }, () => ({ x: 70 + rnd() * 660, y: 110 + rnd() * 620, r: 5 + rnd() * 9, turn: rnd() * 180, dark: rnd() < 0.5 }))
const spots = (e: number, dark: boolean) => LOBULES.filter(l => l.dark === dark).map(l => { const p = warp(l, e), c = Math.cos(l.turn) * l.r, s = Math.sin(l.turn) * l.r; return `M${n(p.x - c)} ${n(p.y - s)}Q${n(p.x + s * 0.7)} ${n(p.y - c * 0.7)} ${n(p.x + c)} ${n(p.y + s)}` }).join('')

/** 굵기가 비슷한 가지를 한 길로 묶어 그린다 */
const WIDTHS = [2.6, 4, 6.5, 10.5, 16, 24]
const CLASS = [...TREE.right, ...TREE.left].map(t => { const i = WIDTHS.findIndex(w => t.w <= w); return i < 0 ? WIDTHS.length - 1 : i })
function branches(e: number) {
  const out = WIDTHS.map(() => ''); let k = 0, ends = ''
  for (const side of SIDES) {
    const t = TREE[side], at = t.map(p => warp(p, e))
    t.forEach((q: Twig, i) => {
      const c = CLASS[k++]
      if (q.up >= 0 && q.w < 25) out[c] += `M${n(at[q.up].x)} ${n(at[q.up].y)}L${n(at[i].x)} ${n(at[i].y)}`
      if (q.leaf) for (const [x, y] of [[-3, 1], [3, 2], [0, -4]]) ends += `M${n(at[i].x + x - 2.6)} ${n(at[i].y + y)}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0`
    })
  }
  return { out, ends }
}

export function Lung({ side, c, e }: { side: Side; c: Chest; e: number }) {
  const ps = c.lung[side], d = closed(ps), m = middle(ps), id = `lung-${side}`
  return <g>
    {/* 가슴막: 바깥 막, 가는 틈, 폐를 덮은 막 */}
    <path d={d} fill="none" stroke="#7E3A38" strokeWidth="26" /><path d={d} fill="none" stroke="#E9B7A6" strokeWidth="22" /><path d={d} fill="none" stroke="#4A1A22" strokeWidth="13" />
    <clipPath id={id}><path d={d} /></clipPath>
    <path d={d} fill="url(#lobe-0)" />
    <g clipPath={`url(#${id})`} fill="none">
      {c.lobes[side].map((r, i) => r.length ? <path key={i} d={poly(r) + 'Z'} fill={`url(#lobe-${side === 'left' ? 2 : i})`} /> : null)}
      <path d={spots(e, true)} stroke="#A9484C" strokeWidth="2" opacity=".34" /><path d={spots(e, false)} stroke="#FFD9CC" strokeWidth="2.4" opacity=".4" />
      <path d={d} stroke="#6B1F2B" strokeWidth="70" opacity=".1" /><path d={d} stroke="#6B1F2B" strokeWidth="38" opacity=".13" /><path d={d} stroke="#6B1F2B" strokeWidth="14" opacity=".18" />
      {c.fissures[side].map((f, i) => <g key={i}><path d={open(f)} stroke="#7C2B34" strokeWidth="6" opacity=".8" /><path d={open(f.map(p => ({ x: p.x, y: p.y + 4 })))} stroke="#FFD5C8" strokeWidth="2.5" opacity=".65" /></g>)}
      <path d={open(shrink(ps.slice(1, 7), m, 0.9))} stroke="#FFF0E8" strokeWidth="9" strokeLinecap="round" opacity=".3" />
    </g>
    <path d={d} fill="none" stroke="#F7C6B8" strokeWidth="2.5" />
  </g>
}

/** 가슴벽: 갈비사이근 띠 위에 갈비뼈 단면. 들숨에 갈비뼈가 위와 바깥으로 움직인다 */
function Wall({ side, c, e }: { side: Side; c: Chest; e: number }) {
  const ps = c.wall[side], d = open(ps), k = side === 'right' ? -1 : 1
  return <g>
    <path d={d} fill="none" stroke="#5B1518" strokeWidth="42" /><path d={d} fill="none" stroke="#B5423C" strokeWidth="37" /><path d={d} fill="none" stroke="#E58B78" strokeWidth="25" strokeDasharray="2.5 6" opacity={0.55 + 0.25 * e} /><path d={d} fill="none" stroke="#7E1F22" strokeWidth="33" strokeDasharray="1.5 7" opacity=".5" />
    {Array.from({ length: 9 }, (_, i) => {
      const u = 0.1 + i * 0.094, p = along(ps, u), q = along(ps, u + 0.012), a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI
      return <g key={i} transform={`translate(${n(p.x + k * 3 * e)} ${n(p.y - 13 * e)}) rotate(${n(a)})`}><ellipse rx="19" ry="13.5" fill="#8C6A4A" /><ellipse rx="17" ry="11.8" fill="#F5E4C3" /><ellipse rx="11.5" ry="6.8" fill="#D9A477" /><ellipse rx="11.5" ry="6.8" fill="url(#marrow)" /><path d="M-11-7Q0-12 11-7" fill="none" stroke="#fff" strokeWidth="2" opacity=".7" /></g>
    })}
  </g>
}

function Trachea() {
  const d = open(TRACHEA), rings = Array.from({ length: 15 }, (_, i) => along(TRACHEA, 0.03 + i * 0.063))
  return <g fill="none">
    <path d={d} stroke="#6E3A35" strokeWidth="56" /><path d={d} stroke="#E8AFA0" strokeWidth="52" /><path d={d} stroke="#C97D74" strokeWidth="40" /><path d={d} stroke="#8E4A4A" strokeWidth="26" opacity=".55" />
    {rings.map((p, i) => <g key={i} transform={`translate(${n(p.x)} ${n(p.y)})`}><path d="M-25 3C-20 11 20 11 25 3L25-6C18 2-18 2-25-6Z" fill="#DCEBE8" stroke="#6F8E8C" strokeWidth="1.4" /><path d="M-19 4Q-8 8 4 7" stroke="#fff" strokeWidth="2" /></g>)}
  </g>
}

/** 폐 사이에 놓인 심장. 왼폐의 심장패임을 이해하도록 은은하게 둔다 */
function HeartHint({ e }: { e: number }) {
  const w = (ps: number[][]) => ps.map(([x, y]) => warp({ x, y }, e))
  const body = w([[384, 432], [368, 500], [374, 580], [404, 632], [462, 648], [512, 618], [520, 556], [506, 496], [474, 446], [430, 420]])
  return <g>
    <path d={open(w([[388, 470], [382, 420], [384, 392]]))} fill="none" stroke="#2A3774" strokeWidth="32" strokeLinecap="round" /><path d={open(w([[388, 470], [382, 420], [384, 394]]))} fill="none" stroke="#5A6DB6" strokeWidth="24" strokeLinecap="round" />
    <path d={open(w([[438, 480], [432, 430], [430, 398]]))} fill="none" stroke="#6B1613" strokeWidth="38" strokeLinecap="round" /><path d={open(w([[438, 480], [432, 430], [430, 400]]))} fill="none" stroke="#C04A3D" strokeWidth="29" strokeLinecap="round" />
    <path d={closed(body)} fill="url(#heart-hint)" stroke="#5B1216" strokeWidth="3" />
    <path d={open(w([[430, 452], [452, 520], [478, 610]]))} fill="none" stroke="#EBC06A" strokeWidth="9" strokeLinecap="round" opacity=".7" /><path d={open(w([[430, 452], [452, 520], [478, 610]]))} fill="none" stroke="#A5261F" strokeWidth="3" />
    <path d={open(w([[382, 510], [384, 566], [404, 606]]))} fill="none" stroke="#FFD9CB" strokeWidth="6" strokeLinecap="round" opacity=".3" />
  </g>
}

export function Diaphragm({ c, e, belly = true }: { c: Chest; e: number; belly?: boolean }) {
  const top = c.diaphragm, thick = 17 + 7 * e, low = top.map(p => ({ x: p.x + Math.sign(p.x - MID) * -4, y: p.y + thick })), d = open(top) + 'L' + open([...low].reverse()).slice(1) + 'Z'
  const fibre = (k: number) => open(top.map((p, i) => ({ x: p.x + (low[i].x - p.x) * k, y: p.y + (low[i].y - p.y) * k })))
  return <g>
    {belly && <path d={open(top) + 'L718 1100L82 1100Z'} fill="url(#belly)" />}
    <path d={d} fill="#A9322F" stroke="#4E1114" strokeWidth="3" strokeLinejoin="round" />
    <g fill="none">{[0.25, 0.5, 0.75].map((k, i) => <path key={k} d={fibre(k)} stroke={i % 2 ? '#F0917F' : '#741A1D'} strokeWidth="2.4" strokeDasharray={`${30 + i * 9} 7`} opacity=".7" />)}</g>
    {/* 가운데 힘줄 */}
    <path d={open(top.slice(3, 12).map((p, i) => ({ x: p.x, y: p.y + 4 + (i === 0 || i === 8 ? 5 : 0) })))} fill="none" stroke="#F2D9BE" strokeWidth="6.5" strokeLinecap="round" opacity=".8" />
  </g>
}

const Defs = memo(function Defs() {
  const g = (id: string, a: string, b: string, c: string) => <linearGradient id={id} x1=".2" y1="0" x2=".7" y2="1"><stop offset="0" stopColor={a} /><stop offset=".55" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>
  return <defs>
    {g('lobe-0', '#F3B5A6', '#E0918A', '#C87276')}{g('lobe-1', '#E9A095', '#D8837F', '#C06A70')}{g('lobe-2', '#DD8D86', '#C87075', '#A85563')}{g('heart-hint', '#CC6A5E', '#AC403C', '#7C2226')}
    <radialGradient id="marrow"><stop offset="0" stopColor="#B5574A" /><stop offset="1" stopColor="#D9A477" /></radialGradient>
    <linearGradient id="belly" gradientUnits="userSpaceOnUse" x1="0" y1="620" x2="0" y2="870"><stop offset="0" stopColor="#7A332F" /><stop offset="1" stopColor="#7A332F" stopOpacity="0" /></linearGradient>
    <radialGradient id="spot-lung" cx=".5" cy=".5" r=".55"><stop offset="0" stopColor="#2F8478" /><stop offset="1" stopColor="#0E5A52" stopOpacity="0" /></radialGradient>
    <circle id="puff" r="5.6" fill="#F2FBFF" stroke="#2C6C8C" strokeWidth="1.8" />
  </defs>
})
export { Defs as ChestDefs }
const Body = memo(function Body() {
  return <path d="M326-80C330 10 318 48 250 78C150 116 40 112-20 190C-60 250-70 420-70 1000H870C870 420 860 250 820 190C760 112 650 116 550 78C482 48 470 10 474-80Z" fill="#196A5F" stroke="#2F8478" strokeWidth="3" />
})

/** 세기관지로 고른 가지: 오른폐 안의 가는 가지 하나 */
const FINE = TREE.right.findIndex(t => t.w < 6.5 && t.w > 3.5 && t.y > 470 && t.x < 230)
export function chestSpots(c: Chest, e: number, fine: string): Spots {
  const main = (s: Side) => MAIN[s].line.map(p => warp(p, e)), rib = along(c.wall.left, 0.53), lung = (s: Side) => closed(c.lung[s]), w = (x: number, y: number) => warp({ x, y }, e)
  return {
    trachea: { at: w(404, 110), d: open(TRACHEA), w: 56, label: [18, 60, 'start'] }, carina: { at: warp(CARINA, e), r: 24, label: [782, 60, 'end'] },
    bronchus: { at: along(main('right'), 0.6), d: open(main('right')) + open(main('left')), w: 36, label: [18, 150, 'start'] },
    bronchiole: { at: warp(TREE.right[FINE], e), d: fine, w: 9, label: [18, 560, 'start'] },
    'right-lung': { at: w(180, 330), d: lung('right'), label: [18, 330, 'start'] }, 'left-lung': { at: w(626, 330), d: lung('left'), label: [782, 330, 'end'] },
    pleura: { at: w(560, 141), d: lung('right') + lung('left'), w: 20, label: [782, 160, 'end'] },
    intercostals: { at: rib, d: open(c.wall.right) + open(c.wall.left), w: 40, label: [782, 690, 'end'] },
    diaphragm: { at: along(c.diaphragm, 0.66), d: open(c.diaphragm.map(p => ({ x: p.x, y: p.y + 10 }))), w: 32, label: [782, 800, 'end'] },
  }
}
const ORDER = ['right-lung', 'left-lung', 'pleura', 'intercostals', 'diaphragm', 'bronchiole', 'bronchus', 'trachea', 'carina']

/** 공기와 가로막이 움직이는 방향. 멈춘 화면에서도 읽히도록 화살표로 보인다 */
function Arrow({ x, y, down, name }: { x: number; y: number; down: boolean; name: string }) {
  return <g transform={`translate(${n(x)} ${n(y)}) scale(1 ${down ? 1 : -1})`} data-arrow={`${name}-${down ? 'down' : 'up'}`}><path d="M-8-34H8V4H22L0 32L-22 4H-8Z" fill="#F1FAF7" stroke="#0A443E" strokeWidth="3" strokeLinejoin="round" /></g>
}

export type SceneProps = { time: number; selected?: string; labels?: boolean; onPick?: (id: string) => void; token?: string } & SceneQuiz
export function ChestScene({ time, selected, labels, onPick, token, tag, current }: SceneProps) {
  const b = breath(time), e = b.fill, c = chest(e), { out, ends } = branches(e), all = chestSpots(c, e, out[1] + out[2]), dome = along(c.diaphragm, 0.36)
  const main = (s: Side) => open(MAIN[s].line.map(p => warp(p, e))), on = current ?? selected
  return <svg className="heart" viewBox="0 0 800 860" role="img" aria-label={`가슴 단면. ${phaseAt(wrap(time)).ko} 순간`}>
    <Defs /><Body /><ellipse cx="400" cy="430" rx="420" ry="440" fill="url(#spot-lung)" opacity=".7" />
    <Diaphragm c={c} e={e} />
    {SIDES.map(s => <Wall key={s} side={s} c={c} e={e} />)}
    {SIDES.map(s => <Lung key={s} side={s} c={c} e={e} />)}
    <HeartHint e={e} />
    <g fill="none" strokeLinecap="round">
      <path d={ends} fill="#FFE3D6" opacity=".85" />
      {SIDES.map(s => <path key={s} d={main(s)} stroke="#6E3A35" strokeWidth={MAIN[s].width + 6} />)}
      {out.map((d, i) => <path key={i} d={d} stroke="#7A3440" strokeWidth={WIDTHS[i] * 0.9 + 2.6} opacity=".62" />)}
      {out.map((d, i) => <path key={i} d={d} stroke="#F6D2C2" strokeWidth={WIDTHS[i] * 0.9} />)}
      {out.slice(2).map((d, i) => <path key={i} d={d} stroke="#B5686A" strokeWidth={WIDTHS[i + 2] * 0.42} opacity=".8" />)}
      {SIDES.map(s => <g key={s}><path d={main(s)} stroke="#E8AFA0" strokeWidth={MAIN[s].width + 2} /><path d={main(s)} stroke="#B5686A" strokeWidth={MAIN[s].width * 0.62} /><path d={main(s)} stroke="#DCEBE8" strokeWidth={MAIN[s].width + 1} strokeDasharray="6 11" strokeLinecap="butt" opacity=".8" /></g>)}
      <path d={out[4] + out[5]} stroke="#B5686A" strokeWidth="9" />
    </g>
    <Trachea />
    <g>{airAt(time).map((p, i) => p.show < 0.03 ? null : <use key={i} href="#puff" x={n(p.x)} y={n(p.y)} opacity={n(p.show)} />)}</g>
    {b.flow !== 0 && <><Arrow name="air" x={478} y={70} down={b.flow > 0} /><Arrow name="diaphragm" x={dome.x} y={dome.y + 74} down={b.flow > 0} /></>}
    {on && all[on] && <Mark spot={all[on]} />}{token && all[token] && <Mark spot={all[token]} drop />}
    {onPick && <Hits spots={all} order={ORDER} onPick={onPick} />}
    {(labels || (on && all[on])) && <Labels spots={all} name={tag ?? (id => structureOf(lungs, id).ko)} only={labels ? undefined : on} selected={on} onPick={onPick} />}
  </svg>
}

