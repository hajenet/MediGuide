import { structure } from '../lib/topics'
import { along, closed, line, middle, open, type Pt, type Shapes, VESSELS } from './geometry'

type Spot = { at: Pt; d?: string; w?: number; r?: number; label: [number, number, 'start' | 'end'] }
/** 구조마다 가리킬 점, 누를 영역, 이름표 자리 */
export function spots(s: Shapes): Record<string, Spot> {
  const tube = (k: keyof typeof VESSELS, u: number, w: number, label: Spot['label']): Spot => ({ at: along(line(k), u), d: open(line(k)), w, label })
  const room = (ps: Pt[], label: Spot['label']): Spot => ({ at: middle(ps), d: closed(ps), label })
  const valve = (r: readonly Pt[], label: Spot['label']): Spot => ({ at: middle(r), r: 36, label })
  return {
    svc: tube('svc', 0.35, 58, [18, 96, 'start']), ra: room(s.ra, [18, 470, 'start']), tricuspid: valve(s.tricuspid, [18, 560, 'start']), rv: room(s.rv, [18, 660, 'start']),
    ivc: tube('ivc', 0.2, 54, [18, 800, 'start']), 'pulmonary-valve': valve(s.pulmonary, [18, 166, 'start']),
    aorta: tube('aorta', 0.72, 66, [782, 60, 'end']), 'pulmonary-trunk': tube('trunk', 0.5, 62, [782, 168, 'end']), 'pulmonary-veins': { ...tube('pvLower', 0.35, 40, [782, 372, 'end']), d: open(line('pvUpper')) + open(line('pvLower')) },
    la: room(s.la, [782, 278, 'end']), 'aortic-valve': valve(s.aortic, [782, 502, 'end']), mitral: valve(s.mitral, [782, 566, 'end']), chordae: { at: { x: 582, y: s.mitral[0].y + 116 }, r: 30, label: [782, 632, 'end'] },
    lv: room(s.lv, [782, 700, 'end']), septum: { at: { x: 460, y: 612 }, d: open([{ x: 446, y: 530 }, { x: 459, y: 612 }, { x: 482, y: 716 }]), w: 40, label: [782, 806, 'end'] },
  }
}

export function Labels({ s, only, selected }: { s: Shapes; only?: string; selected?: string }) {
  // 좁은 화면에서는 그림이 줄어드는 만큼 이름표를 키운다
  const k = innerWidth <= 800 ? 1.4 : 1
  return <g className="labels">{Object.entries(spots(s)).filter(([id]) => !only || id === only).map(([id, p]) => {
    const [x, y, anchor] = p.label, name = structure(id).ko, w = (name.length * 26 + 20) * k, edge = anchor === 'start' ? x + w : x - w
    return <g key={id} className={id === selected ? 'on' : undefined}>
      <path d={`M${edge} ${y}L${p.at.x.toFixed(1)} ${p.at.y.toFixed(1)}`} /><circle cx={p.at.x} cy={p.at.y} r="5" />
      <rect x={anchor === 'start' ? x : x - w} y={y - 21 * k} width={w} height={42 * k} rx="4" /><text x={anchor === 'start' ? x + 10 * k : x - 10 * k} y={y + 9 * k} style={{ fontSize: 26 * k }} textAnchor={anchor}>{name}</text>
    </g>
  })}</g>
}

export function Mark({ id, s, drop }: { id: string; s: Shapes; strong?: boolean; drop?: boolean }) {
  const p = spots(s)[id]
  if (drop) return <g transform={`translate(${p.at.x.toFixed(1)} ${p.at.y.toFixed(1)})`}><circle r="26" fill="#FFD75E" opacity=".35" /><path d="M0-25C9-10 16-2 16 8A16 16 0 0 1-16 8C-16-2-9-10 0-25Z" fill="#FFD75E" stroke="#4A3200" strokeWidth="3" /></g>
  if (p.r) return <circle cx={p.at.x} cy={p.at.y} r={p.r} className="mark" />
  return p.w ? <path d={p.d} className="mark tube" strokeWidth={p.w} /> : <path d={p.d} className="mark" />
}

const ORDER = ['pulmonary-veins', 'svc', 'ivc', 'ra', 'la', 'rv', 'lv', 'septum', 'aorta', 'pulmonary-trunk', 'chordae', 'tricuspid', 'mitral', 'aortic-valve', 'pulmonary-valve']
export function Hits({ s, onPick }: { s: Shapes; onPick: (id: string) => void }) {
  const all = spots(s)
  return <g className="hits">{ORDER.map(id => {
    const p = all[id], on = { onClick: () => onPick(id), 'data-hit': id }
    return p.r ? <circle key={id} cx={p.at.x} cy={p.at.y} r={p.r} {...on} /> : <path key={id} d={p.d} strokeWidth={p.w} className={p.w ? 'tube' : undefined} {...on} />
  })}</g>
}
