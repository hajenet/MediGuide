import { Labels } from '../lesson/Spots'
import { LAYERS as L, shotAt, type Shot } from './shots'
import { Tissue } from './Tissue'

export function ShotScene({ shot, time, labels }: { shot: Shot; time: number; labels?: boolean }) {
  const { len, drug, y } = shotAt(shot, time), x0 = shot.id === 'im' ? 400 : shot.id === 'sc' ? 300 : 280, a = shot.angle * Math.PI / 180, x = x0 + shot.depth / Math.tan(a) + (shot.id === 'im' ? 0 : 4), spread = shot.id === 'id' ? [66, 22] : shot.id === 'sc' ? [92, 58] : [120, 64]
  const push = 120 * (1 - drug), blob = Math.sqrt(drug)
  return <svg className="heart" viewBox="0 0 800 860" role="img" aria-label={`피부 단면. ${shot.ko}, ${shot.angle}도`}>
    <defs><radialGradient id="drug"><stop offset="0" stopColor="#E3FBFF" /><stop offset=".6" stopColor="#8ED8EA" stopOpacity=".85" /><stop offset="1" stopColor="#5DB9D2" stopOpacity=".15" /></radialGradient></defs>
    <Tissue skin={L.skin} dermis={L.dermis} fat={L.fat} muscle={L.muscle} />
    {shot.id === 'id' && drug > 0 && <path d={`M${x - 90} ${L.skin + 2}Q${x} ${L.skin - 52 * blob} ${x + 90} ${L.skin + 2}`} fill="#F3CDB4" stroke="#A96F57" strokeWidth="4" />}
    {drug > 0 && <ellipse cx={x} cy={y - (shot.id === 'id' ? 14 * blob : 0)} rx={spread[0] * blob} ry={spread[1] * blob} fill="url(#drug)" />}
    <g transform={`translate(${x0} ${L.skin}) rotate(${shot.angle}) translate(${len} 0)`}>
      <path d="M-420-4H-18L0 4H-420Z" fill="#DCE6EA" stroke="#4C5B64" strokeWidth="2" /><path d="M-420-14h-30v28h30l14-9v-10z" fill="#E9935A" stroke="#8F4F22" strokeWidth="3" />
      <rect x="-640" y="-27" width="190" height="54" rx="5" fill="#EDF7F9" fillOpacity=".85" stroke="#7F98A3" strokeWidth="3" /><rect x={-454 - push} y="-22" width={push} height="44" fill="#8ED8EA" /><rect x={-466 - push} y="-23" width="12" height="46" fill="#3D4C52" /><rect x={-660 - push} y="-6" width="194" height="12" fill="#C8D6DB" stroke="#7F98A3" strokeWidth="2" />
      <path d="M-620-27v12M-590-27v18M-560-27v12M-530-27v18M-500-27v12" stroke="#7F98A3" strokeWidth="3" />
    </g>
    {labels && <Labels name={id => ({ skin: '표피', dermis: '진피', fat: '피하지방', muscle: '근육' }[id]!)} spots={{ skin: { at: { x: 640, y: 338 }, label: [782, 270, 'end'] }, dermis: { at: { x: 660, y: 384 }, label: [782, 384, 'end'] }, fat: { at: { x: 640, y: 510 }, label: [782, 510, 'end'] }, muscle: { at: { x: 640, y: 740 }, label: [782, 740, 'end'] } }} />}
  </svg>
}
