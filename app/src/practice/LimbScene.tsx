import { memo } from 'react'
import { Labels } from '../lesson/Spots'
import { closed, open } from '../lib/shape'
import { LIMBS, swell, type View } from './limbs'

const FACE = 'url(#limb-skin)', EDGE = '#8C5A45'
const Skin = memo(function Skin({ view }: { view: View }) {
  const m = LIMBS[view], body = closed(m.skin)
  return <g strokeLinejoin="round" strokeLinecap="round" fill="none">
    {m.fingers.map((f, i) => <path key={i} d={open(f.ps)} stroke={EDGE} strokeWidth={f.w + 8} />)}<path d={body} stroke={EDGE} strokeWidth="8" />
    {m.fingers.map((f, i) => <path key={i} d={open(f.ps)} stroke="#DFA98A" strokeWidth={f.w} />)}
    <path d={body} fill={FACE} />
    {m.fingers.map((f, i) => <path key={i} d={open(f.ps)} stroke="#F3CDB4" strokeWidth={f.w * 0.42} opacity=".55" />)}
    {view !== 'arm' && m.fingers.map((f, i) => { const e = f.ps.at(-1)!, b = f.ps.at(-2)!, a = Math.atan2(e.y - b.y, e.x - b.x) * 180 / Math.PI - 90; return <g key={i} transform={`translate(${e.x} ${e.y}) rotate(${a.toFixed(1)})`}><rect x={-f.w * 0.27} y={-f.w * 0.16} width={f.w * 0.54} height={f.w * 0.52} rx={f.w * 0.2} fill="#F8DED0" stroke="#C68F78" strokeWidth="2" /></g> })}
    {view === 'arm' && <g stroke="#B97C62" strokeWidth="3" opacity=".7"><path d="M262 246Q400 286 540 246M276 262Q400 300 524 262" /><path d="M322 700Q400 716 482 700M326 712Q400 728 480 712" /><path d="M470 770Q400 800 396 900" /></g>}
    {view === 'hand' && <g stroke="#B97C62" strokeWidth="3" opacity=".6">{[[262, 598], [366, 636], [464, 618], [554, 560], [196, 376]].map(([x, y]) => <path key={x} d={`M${x - 20} ${y}q20 9 40 0M${x - 17} ${y + 9}q17 8 34 0`} />)}<path d="M330 500q-20-60 6-130M410 504q-6-70-2-120M482 496q14-60-8-120" stroke="#EBC0A4" strokeWidth="9" opacity=".6" /></g>}
    {view === 'foot' && <g clipPath="url(#limb-clip)"><ellipse cx="300" cy="236" rx="26" ry="34" fill="#F3CDB4" opacity=".8" /><ellipse cx="502" cy="256" rx="24" ry="32" fill="#F3CDB4" opacity=".7" /><path d="M330 168Q400 200 476 168M334 182Q400 212 474 182" stroke="#B97C62" strokeWidth="3" opacity=".6" /><path d="M300 640Q310 480 350 330M380 650Q384 480 390 330M500 620Q480 470 430 330" stroke="#EBC0A4" strokeWidth="10" opacity=".5" /></g>}
  </g>
})

/** tie: 지혈대를 조인 정도 0~1. 묶으면 정맥이 부풀어 잘 보인다 */
export function LimbScene({ view, tie, picked, labels, onPick }: { view: View; tie: number; picked?: string; labels?: boolean; onPick?: (id: string) => void }) {
  const m = LIMBS[view], [y, a, b] = m.band
  return <svg className="heart" viewBox="0 0 800 860" role="img" aria-label={`${m.ko}. ${tie > 0.5 ? '지혈대를 묶어 정맥이 부풀었습니다' : '지혈대를 묶지 않아 정맥이 희미합니다'}`}>
    <defs><linearGradient id="limb-skin" gradientUnits="userSpaceOnUse" x1="225" y1="0" x2="575" y2="60"><stop offset="0" stopColor="#CF9576" /><stop offset=".22" stopColor="#E6B698" /><stop offset=".5" stopColor="#F2CDB4" /><stop offset=".8" stopColor="#E3B092" /><stop offset="1" stopColor="#D29B7D" /></linearGradient><clipPath id="limb-clip"><path d={closed(m.skin)} /></clipPath></defs>
    <Skin view={view} />
    <g fill="none" strokeLinecap="round" clipPath="url(#limb-clip)">
      {m.veins.map((v, i) => <path key={i} d={open(v.ps)} stroke="#6F8F9E" strokeWidth={swell(v.w, tie) + 12} opacity={0.12 + 0.14 * tie} />)}
      {m.veins.map((v, i) => <path key={i} d={open(v.ps)} stroke="#4A7391" strokeWidth={swell(v.w, tie)} opacity={0.26 + 0.5 * tie} />)}
      {m.veins.map((v, i) => <path key={i} d={open(v.ps)} stroke="#CFE3EA" strokeWidth={swell(v.w, tie) * 0.22} opacity={0.6 * tie} transform="translate(-2 0)" />)}
    </g>
    {tie > 0.02 && <g opacity={Math.min(1, tie * 2)}><path d={`M${a - 12} ${y - 20}Q400 ${y + 12} ${b + 12} ${y - 20}L${b + 12} ${y + 20}Q400 ${y + 52} ${a - 12} ${y + 20}Z`} fill="#3C6FB0" stroke="#1F3F6B" strokeWidth="4" /><path d={`M${a} ${y - 8}Q400 ${y + 24} ${b} ${y - 8}`} fill="none" stroke="#8FB4E0" strokeWidth="5" /><path d={`M${b - 60} ${y + 8}l54 62 26-18-44-52z`} fill="#3C6FB0" stroke="#1F3F6B" strokeWidth="4" /></g>}
    {onPick && m.sites.map(s => <g key={s.id} data-site={s.id} onClick={() => onPick(s.id)} style={{ cursor: 'pointer' }}><circle cx={s.at.x} cy={s.at.y} r="44" fill="transparent" /><circle cx={s.at.x} cy={s.at.y} r="22" fill={s.id === picked ? '#FFD75E' : '#F1FAF7'} fillOpacity={s.id === picked ? 0.55 : 0.4} stroke={s.id === picked ? '#4A3200' : '#12302D'} strokeWidth="4" /></g>)}
    {labels && <Labels spots={Object.fromEntries(Object.entries(m.names).filter(([id]) => id !== 'band' || tie > 0.5))} name={id => m.names[id].ko} />}
  </svg>
}
