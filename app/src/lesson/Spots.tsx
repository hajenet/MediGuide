import type { Pt } from '../lib/shape'

/** 구조마다 가리킬 점(at), 누를 영역(d 또는 r, 관이면 두께 w), 이름표 자리(label) */
export type Spot = { at: Pt; d?: string; w?: number; r?: number; label: [number, number, 'start' | 'end'] }
export type Spots = Record<string, Spot>
type Name = (id: string) => string
/** 이름표 문제에서 장면이 받는 값. tag: 이름표에 적을 글, current: 지금 풀 이름표 */
export type SceneQuiz = { tag?: Name; current?: string }

export function Labels({ spots, name, only, selected, onPick }: { spots: Spots; name: Name; only?: string; selected?: string; onPick?: (id: string) => void }) {
  // 좁은 화면에서는 그림이 줄어드는 만큼 이름표를 키운다
  const k = innerWidth <= 800 ? 1.4 : 1
  return <g className={onPick ? 'labels press' : 'labels'}>{Object.entries(spots).filter(([id]) => !only || id === only).map(([id, p]) => {
    const [x, y, anchor] = p.label, text = name(id), w = (text.length * 26 + 20) * k, edge = anchor === 'start' ? x + w : x - w
    return <g key={id} className={id === selected ? 'on' : undefined} data-tag={id} onClick={onPick && (() => onPick(id))}>
      <path d={`M${edge} ${y}L${p.at.x.toFixed(1)} ${p.at.y.toFixed(1)}`} /><circle cx={p.at.x} cy={p.at.y} r="5" />
      <rect x={anchor === 'start' ? x : x - w} y={y - 21 * k} width={w} height={42 * k} rx="4" /><text x={anchor === 'start' ? x + w / 2 : x - w / 2} y={y + 9 * k} style={{ fontSize: 26 * k }} textAnchor="middle">{text}</text>
    </g>
  })}</g>
}

export function Mark({ spot: p, drop }: { spot: Spot; drop?: boolean }) {
  if (drop) return <g transform={`translate(${p.at.x.toFixed(1)} ${p.at.y.toFixed(1)})`}><circle r="26" fill="#FFD75E" opacity=".35" /><path d="M0-25C9-10 16-2 16 8A16 16 0 0 1-16 8C-16-2-9-10 0-25Z" fill="#FFD75E" stroke="#4A3200" strokeWidth="3" /></g>
  if (p.r) return <circle cx={p.at.x} cy={p.at.y} r={p.r} className="mark" />
  return p.w ? <path d={p.d} className="mark tube" strokeWidth={p.w} /> : <path d={p.d} className="mark" />
}

export function Hits({ spots, order, onPick }: { spots: Spots; order: readonly string[]; onPick: (id: string) => void }) {
  return <g className="hits">{order.map(id => {
    const p = spots[id], on = { onClick: () => onPick(id), 'data-hit': id }
    return p.r ? <circle key={id} cx={p.at.x} cy={p.at.y} r={p.r} {...on} /> : <path key={id} d={p.d} strokeWidth={p.w} className={p.w ? 'tube' : undefined} {...on} />
  })}</g>
}
