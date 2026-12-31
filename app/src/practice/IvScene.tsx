import { Labels, type Spots } from '../lesson/Spots'
import { open } from '../lib/shape'
import { ENTRY, LAG, NEEDLE, SLIDE, VEIN, depthOf, pathAt, type State } from './iv'
import { Tissue, hash } from './Tissue'

const VY = ENTRY.y + (VEIN.top + VEIN.bottom) / 2, VR = (VEIN.bottom - VEIN.top) / 2
const Cell = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}><ellipse rx="10" ry="6.5" fill="#8E3B52" stroke="#5E2237" strokeWidth="1.5" /><ellipse rx="4.5" ry="2.5" fill="#6E2A41" /></g>

/** 정맥을 가로로 자른 모습. 피부를 당기지 않으면 정맥이 옆으로 구르는 것을 보여 준다 */
function EndView({ s }: { s: State }) {
  const d = depthOf(s.angle, s.len), k = 0.72, top = 118, x = s.rolled ? 52 : 0, y = top + (VEIN.top + VR) * k
  return <g transform="translate(655 46)">
    <defs><clipPath id="iv-end"><circle cx="0" cy="120" r="112" /></clipPath></defs>
    <circle cx="0" cy="120" r="116" fill="#F1FAF7" /><g clipPath="url(#iv-end)"><rect x="-120" width="240" height="240" fill="#1A6A5E" /><rect x="-120" y={top} width="240" height="130" fill="#EFC777" /><rect x="-120" y={top} width="240" height="34" fill="#E09A86" /><path d={`M-120 ${top}H120`} stroke="#A96F57" strokeWidth="4" />
      {s.leak && <ellipse cx="0" cy={y + VR * k + 14} rx="46" ry="20" fill="#7A1F33" opacity=".85" />}
      <circle cx={x} cy={y} r={VR * k} fill="#5B3560" stroke="#86A6C4" strokeWidth="7" />{s.rolled && <path d={`M8 ${y}h14m-8-7l9 7-9 7`} stroke="#fff" strokeWidth="4" fill="none" />}
      {s.len > 0 && s.out < 0.9 && <><path d={`M0 0V${top + d * k}`} stroke="#DCE6EA" strokeWidth="5" /><circle cx="0" cy={top + d * k} r="6" fill="#fff" stroke="#12302D" strokeWidth="2.5" /></>}
    </g>
  </g>
}

export function IvScene({ s, time = 0, labels, inset = true }: { s: State; time?: number; labels?: boolean; inset?: boolean }) {
  const slid = s.slide * SLIDE, len = s.len - (1 - s.near) * 700, held = Math.max(0, len - LAG), tip = len - LAG + slid, back = s.out * 560, hub = len - NEEDLE + slid, vy = VY + (s.rolled ? 16 : 0), vr = VR * (s.rolled ? 0.72 : 1)
  const tube = Array.from({ length: 25 }, (_, i) => pathAt(s.angle, hub + (tip - hub) * i / 24, held)), needleAt = len - back, end = pathAt(s.angle, needleAt, 9999), hubAt = pathAt(s.angle, hub - 30, held), tipAt = pathAt(s.angle, tip, held)
  const spots: Spots = {
    skin: { at: { x: 640, y: 376 }, label: [782, 316, 'end'] }, vein: { at: { x: 170, y: vy }, label: [18, 660, 'start'] }, fat: { at: { x: 560, y: 610 }, label: [782, 660, 'end'] },
    ...(len > 5 && s.out < 0.05 ? { bevel: { at: end, label: [782, 720, 'end'] } } : {}), ...(len > 60 ? { catheter: { at: tipAt, label: [18, 590, 'start'] } } : {}), ...(s.out < 0.05 && len > 150 ? { chamber: { at: pathAt(s.angle, len - NEEDLE - 110), label: [18, 60, 'start'] } } : {}),
  }
  const NAME: Record<string, string> = { skin: '피부', vein: '정맥', fat: '피하지방', bevel: '바늘 끝', catheter: '카테터 끝', chamber: '혈액 확인 공간' }
  const flow = s.tied ? 26 : 90
  return <svg className="heart" viewBox="0 0 800 860" role="img" aria-label={`피부와 정맥의 옆 단면. ${s.rolled ? '정맥이 옆으로 미끄러졌습니다' : s.leak ? '바늘이 정맥 뒤쪽 벽을 뚫었습니다' : s.slide > 0.9 ? '카테터가 정맥 안에 있습니다' : s.flash > 0.5 ? '바늘 끝이 정맥 안에 있고 피가 비칩니다' : '바늘이 정맥에 닿기 전입니다'}`}>
    <defs>
      <linearGradient id="iv-blood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A4A78" /><stop offset=".5" stopColor="#6B2F58" /><stop offset="1" stopColor="#45203F" /></linearGradient>
      <linearGradient id="iv-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F4F8FA" /><stop offset="1" stopColor="#8FA0AA" /></linearGradient>
      <clipPath id="iv-vein"><rect x="-410" y={vy - vr} width="1620" height={vr * 2} /></clipPath>
    </defs>
    <Tissue skin={ENTRY.y} dermis={374} fat={412} muscle={690} />
    <rect x="-410" y={vy - vr - 9} width="1620" height={vr * 2 + 18} fill="#7C9DBD" stroke="#3E5F82" strokeWidth="3" /><rect x="-410" y={vy - vr} width="1620" height={vr * 2} fill="url(#iv-blood)" />
    <g clipPath="url(#iv-vein)">{Array.from({ length: 52 }, (_, i) => <Cell key={i} x={((hash(i) * 1620 + time * flow * (0.8 + (i % 5) * 0.1)) % 1620) - 410} y={vy - vr + 10 + hash(i + 99) * (vr * 2 - 20)} s={0.8 + (i % 3) * 0.15} />)}</g>
    <path d={`M60 ${vy - vr}Q96 ${vy - vr + 8} 118 ${vy - 8}M60 ${vy + vr}Q96 ${vy + vr - 8} 118 ${vy + 8}`} stroke="#C4D6E6" strokeWidth="6" strokeLinecap="round" fill="none" />
    {s.leak && <g fill="#7A1F33"><ellipse cx={end.x} cy={vy + vr + 26} rx="96" ry="30" opacity=".8" /><ellipse cx={end.x + 20} cy={vy + vr + 38} rx="56" ry="26" opacity=".9" /></g>}
    {s.swab > 0 && <g transform={`translate(${ENTRY.x + Math.cos(s.swab * 19) * s.swab * 80} ${ENTRY.y - 26})`}><rect x="-46" y="-20" width="92" height="42" rx="6" fill="#fff" stroke="#9FB6C0" strokeWidth="3" /><path d="M-34-8h68M-34 6h68" stroke="#D3E0E5" strokeWidth="3" /></g>}
    {s.taut && <g><path d="M190 346H78m20-13l-22 13 22 13" stroke="#12302D" strokeWidth="13" fill="none" /><path d="M190 346H78m20-13l-22 13 22 13" stroke="#F1FAF7" strokeWidth="7" fill="none" /></g>}
    {s.out < 1 && <g transform={`translate(${ENTRY.x} ${ENTRY.y}) rotate(${s.angle})`} opacity={s.out > 0.9 ? (1 - s.out) * 10 : 1}>
      <g transform={`translate(${len - back} 0)`}><path d={`M${-NEEDLE - 20}-4H-26L0 4H${-NEEDLE - 20}Z`} fill="url(#iv-steel)" stroke="#4C5B64" strokeWidth="1.5" />
        <rect x={-NEEDLE - 176} y="-19" width="124" height="38" rx="7" fill="#E9F4F6" fillOpacity=".85" stroke="#7F98A3" strokeWidth="3" /><rect x={-NEEDLE - 56 - 112 * s.flash} y="-14" width={112 * s.flash} height="28" rx="4" fill="#8E1F35" /><path d={`M${-NEEDLE - 150}-24h70v-9h-70z`} fill="#C8D6DB" stroke="#7F98A3" strokeWidth="2" /></g>
    </g>}
    <path d={open(tube)} fill="none" stroke="#7F98A3" strokeWidth="17" /><path d={open(tube)} fill="none" stroke="#F4FBFC" strokeWidth="12" opacity={s.out > 0.5 ? 0.9 : 0.72} />{s.out > 0.6 && <path d={open(tube)} fill="none" stroke={s.secure > 0.5 ? '#BFE3EE' : '#8E1F35'} strokeWidth="5" />}
    
    <g transform={`translate(${hubAt.x} ${hubAt.y}) rotate(${s.angle})`}><path d="M-34-19H8L34-8V8L8 19H-34Z" fill="#E58FB1" stroke="#9C4A6C" strokeWidth="3" /><path d="M-22-19v38M-10-19v38" stroke="#B7688A" strokeWidth="3" /></g>
    {s.secure > 0 && <g opacity={s.secure}><path d={open([{ x: hubAt.x - 30, y: hubAt.y - 8 }, { x: hubAt.x - 100, y: hubAt.y - 40 }, { x: 40, y: 250 }, { x: -30, y: 120 }])} stroke="#7F98A3" strokeWidth="16" fill="none" /><path d={open([{ x: hubAt.x - 30, y: hubAt.y - 8 }, { x: hubAt.x - 100, y: hubAt.y - 40 }, { x: 40, y: 250 }, { x: -30, y: 120 }])} stroke="#DDF1F6" strokeWidth="10" fill="none" /><path d={`M${hubAt.x - 30} ${ENTRY.y - 2}Q${hubAt.x} ${hubAt.y - 48} ${hubAt.x + 70} ${ENTRY.y - 26}T${ENTRY.x + 170} ${ENTRY.y - 2}Z`} fill="#DDF1F6" fillOpacity=".45" stroke="#F1FAF7" strokeWidth="4" /></g>}
    <g fill="#F1FAF7"><text x="24" y="836" style={{ fill: '#F1FAF7' }}>손끝 쪽</text><text x="776" y="836" textAnchor="end" style={{ fill: '#F1FAF7' }}>몸쪽(심장)</text></g>
    {inset && <EndView s={s} />}
    {labels && <Labels spots={spots} name={id => NAME[id]} />}
  </svg>
}
