import { Labels } from '../lesson/Spots'
import { hash } from './Tissue'
import { PEAK, cuffAt, openAt, soundAt } from './pressure'

const Y = 470
export function BpScene({ time, labels }: { time: number; labels?: boolean }) {
  const cuff = cuffAt(time), open = openAt(time), sound = soundAt(time), r = 4 + 26 * open, puff = 16 + 30 * cuff / PEAK, sweep = -210 + 1.2 * cuff
  const wall = (s: 1 | -1) => `M-410 ${Y + 30 * s}H110C190 ${Y + 30 * s} 190 ${Y + r * s} 240 ${Y + r * s}H380C430 ${Y + r * s} 430 ${Y + 30 * s} 510 ${Y + 30 * s}H1210`
  const lumen = `${wall(-1)}V${Y + 30}H510C430 ${Y + 30} 430 ${Y + r} 380 ${Y + r}H240C190 ${Y + r} 190 ${Y + 30} 110 ${Y + 30}H-410Z`
  const cuffBox = (y: number, s: 1 | -1) => <path d={`M150 ${y}Q150 ${y - 60 * s} 190 ${y - 62 * s}H430Q470 ${y - 60 * s} 470 ${y}Q470 ${y + puff * s} 400 ${y + puff * s}H220Q150 ${y + puff * s} 150 ${y}Z`} fill="#2F5F9E" stroke="#1B3B66" strokeWidth="5" />
  // 막힌 동안 피는 커프 앞에 머물고, 열릴 때만 지나간다
  const past = open > 0.08, span = past ? 1620 : 570
  const cells = Array.from({ length: past ? 62 : 26 }, (_, i) => { const x = (hash(i) * span + time * (past ? 150 : 9)) % span - 410, near = Math.min(1, Math.max(0, 1.6 - Math.abs(x - 310) / 110)), h = 30 - (30 - r) * near; return { x, y: Y + (hash(i + 40) * 2 - 1) * Math.max(0, h - 9) } })
  const still = past ? [] : Array.from({ length: 26 }, (_, i) => ({ x: 480 + hash(i + 7) * 730, y: Y + (hash(i + 70) * 2 - 1) * 20 }))
  return <svg className="heart" viewBox="0 0 800 860" role="img" aria-label={`커프를 감은 위팔 단면. 커프 압력 ${Math.round(cuff)}, ${open > 0.08 ? '피가 흐릅니다' : '피가 막혀 있습니다'}`}>
    <defs>
      <linearGradient id="bp-arm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9B498" /><stop offset=".08" stopColor="#D9907C" /><stop offset=".16" stopColor="#B4483E" /><stop offset=".84" stopColor="#8E302D" /><stop offset=".92" stopColor="#D9907C" /><stop offset="1" stopColor="#D59C80" /></linearGradient>
      <linearGradient id="bp-blood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8453B" /><stop offset="1" stopColor="#8F1D1E" /></linearGradient>
    </defs>
    <path d={`M-410 380H140C170 380 160 ${380 + puff * 0.7} 220 ${380 + puff * 0.7}H400C460 ${380 + puff * 0.7} 450 380 490 380H1210V760H490C450 760 460 ${760 - puff * 0.7} 400 ${760 - puff * 0.7}H220C160 ${760 - puff * 0.7} 170 760 140 760H-410Z`} fill="url(#bp-arm)" stroke="#8C5A45" strokeWidth="5" />
    <g stroke="#D26A5B" strokeWidth="3" opacity=".45" fill="none">{[0, 1, 2, 3].map(i => <path key={i} d={`M-410 ${528 + i * 12}q202 7 405 0t405 0 405 0 405 0`} />)}</g>
    <path d="M-410 590H1210V672H-410Z" fill="#F1E2C6" stroke="#B99F74" strokeWidth="5" /><path d="M-410 612H1210V650H-410Z" fill="#E2B27C" /><g fill="#F1E2C6" opacity=".7">{Array.from({ length: 43 }, (_, i) => <circle key={i} cx={i * 38 - 405} cy={622 + (i * 11) % 20} r="6" />)}</g>
    {cuffBox(362, 1)}{cuffBox(778, -1)}
    <path d={lumen} fill="url(#bp-blood)" /><g fill="#F07A6C" stroke="#8A1E1C" strokeWidth="1.5">{[...cells, ...still].map((c, i) => <ellipse key={i} cx={c.x.toFixed(1)} cy={c.y.toFixed(1)} rx="9" ry="6" />)}</g>
    <path d={wall(-1)} stroke="#F2A79A" strokeWidth="10" fill="none" /><path d={wall(1)} stroke="#F2A79A" strokeWidth="10" fill="none" />
    <path d="M620 358C620 250 560 210 560 110S640-20 700-40" stroke="#1B2F33" strokeWidth="14" fill="none" /><path d="M572 380v-16q0-14 48-14t48 14v16z" fill="#C8D6DB" stroke="#51666E" strokeWidth="4" />
    {sound && <g stroke="#FFD75E" strokeWidth="8" fill="none" strokeLinecap="round"><path d="M596 408q24 16 48 0" /><path d="M578 426q42 28 84 0" opacity=".7" /></g>}
    <path d="M210 304C190 260 210 250 206 226" stroke="#1B2F33" strokeWidth="12" fill="none" />
    <g transform="translate(206 128)"><circle r="104" fill="#F1FAF7" stroke="#1B2F33" strokeWidth="9" />
      {Array.from({ length: 21 }, (_, i) => { const a = (-210 + i * 12) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = i % 4 ? 82 : 74; return <path key={i} d={`M${c * 92} ${s * 92}L${c * k} ${s * k}`} stroke="#12302D" strokeWidth={i % 4 ? 2.5 : 5} /> })}
      {[0, 40, 80, 120, 160, 200].map(v => { const a = (-210 + v * 1.2) * Math.PI / 180; return <text key={v} x={Math.cos(a) * 56} y={Math.sin(a) * 56 + 8} textAnchor="middle" style={{ fontSize: 22 }}>{v}</text> })}
      <path d="M-14 0L78 0" stroke="#A62A20" strokeWidth="7" strokeLinecap="round" transform={`rotate(${sweep.toFixed(1)})`} /><circle r="11" fill="#1B2F33" />
      <text y="86" textAnchor="middle" style={{ fontSize: 22 }}>mmHg</text></g>
    {labels && <Labels name={id => ({ cuff: '커프', artery: '위팔동맥', scope: '청진기', bone: '위팔뼈' }[id]!)} spots={{ cuff: { at: { x: 440, y: 330 }, label: [18, 290, 'start'] }, scope: { at: { x: 650, y: 366 }, label: [782, 300, 'end'] }, artery: { at: { x: 700, y: Y }, label: [782, 540, 'end'] }, bone: { at: { x: 640, y: 660 }, label: [782, 720, 'end'] } }} />}
  </svg>
}
