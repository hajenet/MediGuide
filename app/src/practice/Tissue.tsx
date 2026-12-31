// 피부, 지방, 근육의 옆 단면. 정맥주사와 주사 각도 그림이 함께 쓴다
import { memo } from 'react'

const rnd = (seed: number) => { let r = seed; return () => { r = (r * 16807) % 2147483647; return r / 2147483647 } }
/** 번호마다 늘 같은 0~1 값 */
export const hash = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v) }
export const Tissue = memo(function Tissue({ skin, dermis, fat, muscle }: { skin: number; dermis: number; fat: number; muscle: number }) {
  const f = rnd(77), lobes: { x: number; y: number; r: number }[] = []
  for (let y = fat + 24; y < muscle + 20; y += 38) for (let x = -410 + (Math.round((y - fat) / 38) % 2) * 26; x < 1220; x += 52) lobes.push({ x: x + f() * 12, y: y + f() * 10, r: 25 + f() * 6 })
  const hairs = Array.from({ length: 17 }, (_, i) => -390 + i * 95 + f() * 30)
  return <g>
    <defs>
      <linearGradient id="t-dermis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E9A48F" /><stop offset="1" stopColor="#D98B7A" /></linearGradient>
      <radialGradient id="t-lobe" cx=".4" cy=".35"><stop offset="0" stopColor="#FCE7A9" /><stop offset="1" stopColor="#E9BE68" /></radialGradient>
      <linearGradient id="t-muscle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B4423A" /><stop offset="1" stopColor="#7E2528" /></linearGradient>
      <clipPath id="t-fat"><rect x="-410" y={fat} width="1620" height={muscle - fat} /></clipPath>
    </defs>
    <rect x="-410" y={fat - 4} width="1620" height={muscle - fat + 8} fill="#D9A651" />
    <g clipPath="url(#t-fat)" stroke="#CF9A46" strokeWidth="2">{lobes.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill="url(#t-lobe)" />)}</g>
    <rect x="-410" y={muscle} width="1620" height={900 - muscle} fill="url(#t-muscle)" /><path d={`M-410 ${muscle}H1210`} stroke="#F0C9BC" strokeWidth="7" />
    <g stroke="#D66B5C" strokeWidth="3" opacity=".6" fill="none">{Array.from({ length: Math.floor((880 - muscle) / 20) }, (_, i) => <path key={i} d={`M-410 ${muscle + 22 + i * 20}q202 ${i % 2 ? 9 : -9} 405 0t405 0 405 0 405 0`} />)}</g>
    <rect x="-410" y={dermis} width="1620" height={fat - dermis} fill="url(#t-dermis)" />
    <g stroke="#F6CBBB" strokeWidth="2" opacity=".55" fill="none">{Array.from({ length: 50 }, (_, i) => <path key={i} d={`M${i * 33 - 410} ${dermis + 12 + (i * 17) % (fat - dermis - 20)}q12-7 26 0`} />)}</g>
    <path d={`M-410 ${skin}H1210V${dermis}${Array.from({ length: 81 }, (_, i) => `q-10 ${i % 2 ? -2 : 9}-20 0`).join('')}Z`} fill="#F3CDB4" stroke="#C98C74" strokeWidth="2" />
    <path d={`M-410 ${skin}H1210`} stroke="#A96F57" strokeWidth="4" />
    <g stroke="#6B4636" strokeWidth="3" strokeLinecap="round" fill="none">{hairs.map((x, i) => <path key={i} d={`M${x} ${dermis + 20}Q${x + 5} ${skin} ${x + 20} ${skin - 22}`} opacity=".5" />)}</g>
  </g>
})
