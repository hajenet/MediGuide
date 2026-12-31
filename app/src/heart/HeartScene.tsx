import { memo } from 'react'
import { bloodAt, type Drop } from './blood'
import { beat, phaseAt } from './cycle'
import { closed, line, middle, open, shapes, shrink, strands, type Pt, type Shapes, VESSELS } from './geometry'
import { Hits, Labels, Mark, type SceneQuiz } from '../lesson/Spots'
import { structure } from '../lib/topics'
import { ORDER, spots } from './spots'
import { ArterialValve, AtrioventricularValve, Papillary, papillaries } from './Valves'

type Vessel = keyof typeof VESSELS
const RED = ['#5E1210', '#A3231D', '#CF3A2E', '#E9604C'], BLUE = ['#1B2452', '#31439A', '#4B62C4', '#7389E0']

/** 잘린 혈관: 바깥벽, 안벽, 가장자리로 갈수록 어두운 속공간 */
function Tube({ d, w, tone, part }: { d: string; w: number; tone: 'red' | 'blue'; part?: 'wall' | 'lumen' }) {
  const c = tone === 'red' ? RED : BLUE, wall = tone === 'red' ? ['#7A2A25', '#E79A86', '#F6C9B6'] : ['#39406F', '#A9AFD6', '#D3D6EE']
  const s = (stroke: string, width: number, opacity = 1) => <path d={d} stroke={stroke} strokeWidth={width} opacity={opacity} />
  return <g fill="none" strokeLinejoin="round">
    {part !== 'lumen' && <>{s(wall[0], w + 3)}{s(wall[1], w)}{s(wall[2], w * 0.86, 0.75)}</>}
    {part !== 'wall' && <>{s(c[0], w * 0.74)}{s(c[1], w * 0.62)}{s(c[2], w * 0.42, 0.75)}{s(c[3], w * 0.2, 0.35)}</>}
  </g>
}

function Cells({ drops, layer }: { drops: Drop[]; layer: Drop['layer'] }) {
  return <g>{drops.map((p, i) => p.layer !== layer || p.show < 0.03 ? null : (
    <use key={i} href={i < drops.length / 2 ? '#cell-blue' : '#cell-red'} opacity={p.show} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.spin.toFixed(0)}) scale(1 ${(0.72 + 0.28 * Math.cos(p.spin / 30)).toFixed(2)})`} />
  ))}</g>
}

/** 방의 속공간. 안쪽 가장자리를 어둡게 겹쳐 깊이를 만들고, 심실에는 근육기둥을 얹는다 */
function Chamber({ id, ps, fill, ridges }: { id: string; ps: Pt[]; fill: string; ridges?: [number, number, number, number] }) {
  const d = closed(ps), wall = ridges ? strands(ps, ...ridges, 11) : []
  return <g>
    <clipPath id={`clip-${id}`}><path d={d} /></clipPath>
    <path d={d} fill={`url(#${fill})`} />
    <g clipPath={`url(#clip-${id})`} fill="none">
      <path d={d} stroke="#1C0710" strokeWidth="64" opacity=".13" /><path d={d} stroke="#1C0710" strokeWidth="40" opacity=".17" />
      <g strokeLinecap="round">
        {wall.map((l, i) => <path key={i} d={l.d} stroke="#4A1420" strokeWidth={l.w + 4} opacity=".5" />)}
        {wall.map((l, i) => <path key={i} d={l.d} stroke="#BC5A50" strokeWidth={l.w} />)}
        {wall.map((l, i) => <path key={i} d={l.d} stroke="#EFA28E" strokeWidth={l.w * 0.3} opacity=".75" />)}
      </g>
      <path d={d} stroke="#1C0710" strokeWidth="16" opacity=".22" />
    </g>
    <path d={d} fill="none" stroke="#F0AE9A" strokeWidth="3.5" /><path d={d} fill="none" stroke="#7E1F22" strokeWidth="1" opacity=".6" />
  </g>
}

const FAT: [number, number, number, number, number][] = [
  [196, 552, 24, 15, -58], [214, 584, 19, 12, -50], [659, 462, 25, 13, 78], [668, 496, 17, 10, 80], [352, 336, 30, 15, -28], [382, 316, 24, 12, -12], [500, 318, 26, 13, 8], [346, 462, 14, 22, 12], [506, 442, 9, 15, 6],
]
function Muscle({ s }: { s: Shapes }) {
  const d = closed(s.outer), c = middle(s.outer)
  return <g>
    <clipPath id="clip-outer"><path d={d} /></clipPath>
    <path d={d} fill="url(#muscle)" />
    <g clipPath="url(#clip-outer)" fill="none">
      {[0.985, 0.955, 0.925, 0.895, 0.86, 0.82, 0.775, 0.72].map((k, i) => (
        <path key={k} d={closed(shrink(s.outer, c, k))} stroke={i % 2 ? '#F0917F' : '#6E1518'} strokeWidth={i % 2 ? 1.6 : 2.2} opacity={i % 2 ? 0.42 : 0.3} strokeDasharray={`${46 + i * 13} ${9 + i * 5} ${80 - i * 6} 15`} strokeDashoffset={i * 37} />
      ))}
      {[0, 1, 2, 3, 4].map(i => { const l = -17 + i * 8.5; return <path key={i} d={`M${440 + l * 0.8} 470C${450 + l} 540 ${456 + l} 610 ${492 + l * 0.6} ${742 - Math.abs(l)}`} stroke={i % 2 ? '#F0917F' : '#6E1518'} strokeWidth="1.8" opacity=".36" strokeDasharray={`${60 + i * 11} 9 ${38 + i * 7} 14`} strokeDashoffset={i * 23} /> })}
      <path d={d} stroke="#4A0C12" strokeWidth="46" opacity=".13" /><path d={d} stroke="#4A0C12" strokeWidth="24" opacity=".16" />
      {FAT.map(([x, y, rx, ry, r], i) => <g key={i} transform={`translate(${x} ${y + (y > 440 ? s.mitral[0].y - 470 : 0)}) rotate(${r})`}>
        <ellipse rx={rx} ry={ry} fill="#D99A3A" /><ellipse rx={rx * 0.86} ry={ry * 0.78} cy={-1.5} fill="#F3CB6C" />
        <ellipse rx={rx * 0.4} ry={ry * 0.3} cx={-rx * 0.25} cy={-ry * 0.3} fill="#FCEBB4" opacity=".8" />
      </g>)}
    </g>
    <path d={d} fill="none" stroke="#5B1216" strokeWidth="3" /><path d={open(s.outer.slice(2, 8).map(p => ({ x: p.x + 9, y: p.y - 5 })))} fill="none" stroke="#FFD9CB" strokeWidth="4" strokeLinecap="round" opacity=".45" />
    <path d={open(s.outer.slice(10, 13).map(p => ({ x: p.x - 9, y: p.y })))} fill="none" stroke="#FFD9CB" strokeWidth="3" strokeLinecap="round" opacity=".28" />
    {([[198, 556], [662, 474]] as const).map(([x, y]) => <g key={x} transform={`translate(${x} ${y + s.mitral[0].y - 470})`}><circle r="7.5" fill="#F6C9B6" stroke="#8C2B24" /><circle r="4.4" fill="#B5251F" /></g>)}
  </g>
}

const Defs = memo(function Defs() {
  const g = (id: string, a: string, b: string, c: string) => <radialGradient id={id} cx=".45" cy=".42" r=".7"><stop offset="0" stopColor={a} /><stop offset=".6" stopColor={b} /><stop offset="1" stopColor={c} /></radialGradient>
  return <defs>
    <linearGradient id="muscle" x1=".1" y1="0" x2=".85" y2="1"><stop offset="0" stopColor="#D9695B" /><stop offset=".45" stopColor="#BE4540" /><stop offset="1" stopColor="#8E2529" /></linearGradient>
    {g('room-right', '#5368BE', '#33428C', '#222A62')}{g('room-left', '#D4473A', '#A02824', '#661519')}
    <radialGradient id="spot" cx=".5" cy=".5" r=".55"><stop offset="0" stopColor="#2F8478" /><stop offset="1" stopColor="#0E5A52" stopOpacity="0" /></radialGradient>
    {([['svc', 0, 338, 0, 384], ['ivc', 206, 566, 224, 512], ['pvUpper', 652, 0, 606, 0], ['pvLower', 652, 0, 606, 0]] as const).map(([k, x1, y1, x2, y2]) => <g key={k}>
      <linearGradient id={`fade-${k}`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
      <mask id={`mouth-${k}`} maskUnits="userSpaceOnUse" x="-600" y="-600" width="2000" height="2000"><rect x="-600" y="-600" width="2000" height="2000" fill={`url(#fade-${k})`} /></mask>
    </g>)}
    <g id="cell-blue"><circle r="6.4" fill="#A9B9FA" stroke="#2A3782" strokeWidth="1.2" /><circle r="2.9" fill="#5F76D3" /></g>
    <g id="cell-red"><circle r="6.4" fill="#FF8A74" stroke="#7E1512" strokeWidth="1.2" /><circle r="2.9" fill="#C92E22" /></g>
  </defs>
})

type Props = { time: number; selected?: string; labels?: boolean; onPick?: (id: string) => void; token?: string } & SceneQuiz
export function HeartScene({ time, selected, labels, onPick, token, tag, current }: Props) {
  const on = current ?? selected
  const b = beat(time), s = shapes(b), drops = bloodAt(time), pap = papillaries(b), all = spots(s)
  const at = (k: Vessel, start?: Pt) => { const l = line(k); return open(start ? [start, ...l.slice(1)] : l) }
  /** 화면 밖으로 이어지는 혈관은 끝을 더 늘여 넓은 화면에서도 잘려 보이지 않게 한다 */
  const far = (d: string, k: Vessel, end: 'first' | 'last') => { const l = line(k), [p, q] = end === 'first' ? [l[0], l[1]] : [l[l.length - 1], l[l.length - 2]], n = 500 / Math.hypot(p.x - q.x, p.y - q.y), out = `${p.x + (p.x - q.x) * n} ${p.y + (p.y - q.y) * n}`; return end === 'first' ? `M${out}L${d.slice(1)}` : `${d}L${out}` }
  const aorta = at('aorta', middle(s.aortic)), trunk = far(at('trunk', middle(s.pulmonary)), 'trunk', 'last')
  const veins: [Vessel, number, 'red' | 'blue'][] = [['svc', 58, 'blue'], ['ivc', 54, 'blue'], ['pvUpper', 38, 'red'], ['pvLower', 38, 'red']]
  return <svg className="heart" viewBox="0 0 800 860" role="img" aria-label={`심장 단면. ${phaseAt(time).ko} 순간`}>
    <Defs />
    <ellipse cx="430" cy="470" rx="420" ry="440" fill="url(#spot)" />
    <Tube d={at('aortaDown')} w={66} tone="red" />
    <Tube d={far(at('pvR1'), 'pvR1', 'first')} w={32} tone="red" /><Tube d={far(at('pvR2'), 'pvR2', 'first')} w={32} tone="red" />
    <Tube d={far(at('rpa'), 'rpa', 'last')} w={42} tone="blue" /><Cells drops={drops} layer="back" />
    {veins.map(([k, w, tone]) => <Tube key={k} d={far(at(k), k, 'first')} w={w} tone={tone} part="wall" />)}
    <Muscle s={s} />
    {veins.map(([k, w, tone]) => <Tube key={k} d={far(at(k), k, 'first')} w={w} tone={tone} part="lumen" />)}
    <Chamber id="ra" ps={s.ra} fill="room-right" ridges={[4.6, 7.4, 9, 0.16]} /><Chamber id="la" ps={s.la} fill="room-left" />
    <Chamber id="rv" ps={s.rv} fill="room-right" ridges={[2.4, 8.6, 30, 0.24]} /><Chamber id="lv" ps={s.lv} fill="room-left" ridges={[3.4, 9.4, 24, 0.22]} />
    {/* 정맥이 방으로 열리는 입구 */}
    {veins.map(([k, w, tone]) => <g key={k} mask={`url(#mouth-${k})`}><Tube d={at(k)} w={w} tone={tone} part="lumen" /></g>)}
    {(['rv', 'lv'] as const).map((k, i) => <g key={k} clipPath={`url(#clip-${k})`}>{pap.slice(i * 2, i * 2 + 2).map((p, j) => <Papillary key={j} {...p} />)}</g>)}
    <Tube d={at('arch1')} w={30} tone="red" /><Tube d={at('arch2')} w={24} tone="red" /><Tube d={at('arch3')} w={26} tone="red" />
    <Tube d={aorta} w={66} tone="red" /><Cells drops={drops} layer="aorta" />
    <Tube d={trunk} w={62} tone="blue" /><Cells drops={drops} layer="trunk" />
    <Cells drops={drops} layer="front" />
    <AtrioventricularValve ring={s.tricuspid} open={b.av} strings={[pap[0].tip, pap[1].tip]} taut={b.tension} />
    <AtrioventricularValve ring={s.mitral} open={b.av} strings={[pap[2].tip, pap[3].tip]} taut={b.tension} />
    <ArterialValve ring={s.pulmonary} open={b.sl} /><ArterialValve ring={s.aortic} open={b.sl} />
    {on && <Mark spot={all[on]} />}{token && <Mark spot={all[token]} drop />}
    {onPick && <Hits spots={all} order={ORDER} onPick={onPick} />}
    {(labels || on) && <Labels spots={all} name={tag ?? (id => structure(id).ko)} only={labels ? undefined : on} selected={on} onPick={onPick} />}
  </svg>
}
