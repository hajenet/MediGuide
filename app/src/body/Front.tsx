// 앞에서 보이는 장기
import { memo } from 'react'
import { beat } from '../heart/cycle'
import { along, closed, open, shrink, type Pt } from '../lib/shape'
import { ChestDefs, Diaphragm, Lung } from '../lungs/ChestScene'
import { chest } from '../lungs/geometry'
import { APPENDIX, BLADDER, BOWEL, BRAIN, CHEST, COLON, DEPTH, GALLBLADDER, HEART, LIVER, P, SPLEEN, STOMACH, THYROID, TRACHEA, colonRadius, sink, tube } from './geometry'

const mid = { heart: { x: 416, y: 432 } }
/** 덩어리 장기: 바깥선, 바탕, 안쪽 그늘, 위쪽 빛 */
export function Mass({ ps, id, fill, edge, children }: { ps: readonly Pt[]; id: string; fill: string; edge: string; children?: React.ReactNode }) {
  const d = closed(ps)
  return <g><clipPath id={`in-${id}`}><path d={d} /></clipPath><path d={d} fill={`url(#${fill})`} /><g clipPath={`url(#in-${id})`} fill="none" strokeLinecap="round">{children}<path d={d} stroke={edge} strokeWidth="18" opacity=".16" /><path d={d} stroke={edge} strokeWidth="8" opacity=".22" /></g><path d={d} fill="none" stroke={edge} strokeWidth="2.6" strokeLinejoin="round" /></g>
}

/** 대뇌 이랑. 왼쪽 반구를 적고 뒤집어 쓴다 */
const GYRI = [[[8, 38], [20, 46], [14, 56], [26, 62]], [[24, 37], [36, 44], [32, 54], [44, 58]], [[8, 62], [16, 68], [9, 78], [20, 84], [14, 94]], [[30, 64], [28, 74], [40, 76], [38, 86], [52, 84]], [[48, 62], [54, 70], [48, 76]], [[24, 90], [34, 92], [32, 102], [44, 104]], [[8, 100], [18, 100], [22, 108]], [[44, 93], [50, 98]]]
const Brain = memo(function Brain() {
  return <g>
    <path d={closed([...P([[400, 23], [434, 27], [460, 47], [467, 76], [463, 101], [443, 117], [400, 116], [357, 117], [337, 101], [333, 76], [340, 47], [366, 27]])])} fill="#0A443E" stroke="#B9DAD1" strokeWidth="4" />
    {(['right', 'left'] as const).map((s, i) => { const k = i ? 1 : -1; return <Mass key={s} ps={BRAIN[s]} id={`brain-${s}`} fill="b-brain" edge="#7D3F4A">
      {GYRI.map((g, j) => { const d = open(g.map(([x, y]) => ({ x: 400 + k * x, y }))); return <g key={j}><path d={d} stroke="#9C5560" strokeWidth="3.4" /><path d={d} stroke="#FFE3DA" strokeWidth="1.5" transform="translate(-1.4 -2.4)" opacity=".85" /></g> })}
    </Mass> })}
  </g>
})

function Heart({ time }: { time: number }) {
  const s = beat(time % 0.8).squeeze, ps = shrink(HEART, mid.heart, 1 - 0.07 * s), at = (xs: number[][]) => open(shrink(P(xs), mid.heart, 1 - 0.07 * s))
  const pipe = (d: string, w: number, dark: string, base: string, light: string) => <><path d={d} stroke={dark} strokeWidth={w + 4} /><path d={d} stroke={base} strokeWidth={w} /><path d={d} stroke={light} strokeWidth={w * 0.3} opacity=".6" /></>
  return <g>
    <g fill="none" strokeLinecap="round">
      {pipe('M386 402L386 352', 13, '#1D2A63', '#4E62B0', '#8C9BDB')}
      {pipe('M404 396C400 366 402 348 416 344C430 342 434 356 432 376', 15, '#5B1216', '#C4483C', '#F19A88')}{pipe('M405 348L400 328M416 344L416 324M426 347L432 328', 5, '#5B1216', '#C4483C', '#F19A88')}
      {pipe('M420 398C420 384 428 374 444 370', 14, '#1D2A63', '#4E62B0', '#8C9BDB')}
    </g>
    <Mass ps={ps} id="heart" fill="b-heart" edge="#4F0F14">
      <path d={at([[420, 392], [424, 420], [436, 446], [450, 470]])} stroke="#EBC06A" strokeWidth="7" opacity=".85" /><path d={at([[420, 392], [424, 420], [436, 446], [450, 470]])} stroke="#A5261F" strokeWidth="2.4" /><path d={at([[424, 420], [438, 424], [448, 436]])} stroke="#A5261F" strokeWidth="1.8" />
      <path d={at([[378, 414], [388, 426], [392, 446], [404, 460]])} stroke="#EBC06A" strokeWidth="5" opacity=".7" /><path d={at([[386, 402], [382, 416], [383, 430]])} stroke="#FFD9CB" strokeWidth="4.5" opacity=".5" />
    </Mass>
  </g>
}

/** 여러 겹의 선으로 그린 가는 관 */
export function Pipe({ d, w, tone }: { d: string; w: number; tone: readonly [string, string, string] }) {
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={d} stroke={tone[0]} strokeWidth={w + 4} /><path d={d} stroke={tone[1]} strokeWidth={w} /><path d={d} stroke={tone[2]} strokeWidth={w * 0.3} opacity=".7" /></g>
}
export const Trachea = memo(function Trachea() {
  return <g><Pipe d={open(TRACHEA)} w={15} tone={['#6E3A35', '#D79A8D', '#F3CFC4']} />{Array.from({ length: 12 }, (_, i) => { const p = along(TRACHEA, 0.06 + i * 0.078); return <path key={i} d={`M${p.x - 8} ${p.y}Q${p.x} ${p.y + 4} ${p.x + 8} ${p.y}`} fill="none" stroke="#E4F0ED" strokeWidth="4" strokeLinecap="round" /> })}
    <path d="M384 206L400 214L416 206L413 230L400 236L387 230Z" fill="#CFE3DE" stroke="#4F7F78" strokeWidth="2.4" strokeLinejoin="round" /></g>
})

function Bowel({ time }: { time: number }) {
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    {BOWEL.map((row, i) => {
      // 꿈틀운동: 조인 곳이 줄을 따라 지나간다
      const wave = (time / 4 * 6 - i + 6) % 6, d = closed(tube(row, u => (11 - 2.8 * Math.exp(-(((u - wave * 0.9) / 0.13) ** 2))) * Math.min(1, 0.25 + Math.sqrt(Math.min(u, 1 - u) * 14)), 72)), folds = Array.from({ length: 15 }, (_, k) => { const p = along(row, 0.04 + k * 0.066); return `M${(p.x - 1).toFixed(1)} ${(p.y - 5).toFixed(1)}q2.5 6 0 11` }).join('')
      return <g key={i}><path d={d} fill="url(#b-bowel)" stroke="#7F3A3A" strokeWidth="2.4" /><path d={folds} stroke="#B9665F" strokeWidth="1.5" opacity=".7" /><path d={open(row.map(p => ({ x: p.x, y: p.y - 5 })))} stroke="#FFE4D6" strokeWidth="2.6" opacity=".7" /></g>
    })}
  </g>
}

export function Colon({ time }: { time: number }) {
  const d = closed(tube(COLON, colonRadius(time), 200))
  return <g fill="none" strokeLinecap="round"><path d={d} fill="url(#b-colon)" stroke="#6D3430" strokeWidth="2.6" strokeLinejoin="round" /><path d={open(COLON)} stroke="#F6D9BE" strokeWidth="3.4" opacity=".75" />
    <path d={Array.from({ length: 21 }, (_, i) => { const u = 0.012 + i * 0.0455, p = along(COLON, u), q = along(COLON, u + 0.004), n = Math.hypot(q.x - p.x, q.y - p.y) || 1, x = -(q.y - p.y) / n * 11, y = (q.x - p.x) / n * 11; return `M${(p.x - x).toFixed(1)} ${(p.y - y).toFixed(1)}L${(p.x + x).toFixed(1)} ${(p.y + y).toFixed(1)}` }).slice(0, 17).join('')} stroke="#8F4A42" strokeWidth="1.8" opacity=".55" /></g>
}
export const Bladder = () => <Mass ps={BLADDER} id="bladder" fill="b-bladder" edge="#6B4A1E"><path d="M380 804C388 798 402 797 412 800" stroke="#FFF3D2" strokeWidth="5" opacity=".7" /><path d="M384 818Q400 824 418 816M388 828Q400 832 412 827" stroke="#A9782F" strokeWidth="1.8" opacity=".6" /></Mass>

export function Front({ time, e }: { time: number; e: number }) {
  const c = chest(e * DEPTH), go = (ps: Pt[]) => ps.map(p => sink(p, e * DEPTH)), line = (xs: number[][]) => open(go(P(xs)))
  return <g>
    <ChestDefs />
    <Bowel time={time} /><Colon time={time} /><path d={open(APPENDIX)} fill="none" stroke="#6D3430" strokeWidth="11" strokeLinecap="round" /><path d={open(APPENDIX)} fill="none" stroke="#DE9A86" strokeWidth="7" strokeLinecap="round" /><path d={open(APPENDIX)} fill="none" stroke="#FBD9C8" strokeWidth="2" strokeLinecap="round" />
    <Bladder />
    <Mass ps={go(SPLEEN)} id="spleen" fill="b-spleen" edge="#2E0E1E"><path d={line([[514, 506], [524, 526], [525, 548]])} stroke="#D58BA0" strokeWidth="3.5" opacity=".6" /></Mass>
    <Mass ps={go(STOMACH)} id="stomach" fill="b-stomach" edge="#6F2E30">
      <path d={line([[470, 484], [490, 500], [492, 540], [474, 572], [444, 594], [408, 600]])} stroke="#B25F58" strokeWidth="2" opacity=".6" /><path d={line([[458, 494], [474, 512], [474, 544], [458, 570], [430, 586]])} stroke="#B25F58" strokeWidth="2" opacity=".5" /><path d={line([[478, 482], [499, 500], [502, 540], [488, 572]])} stroke="#FFE1D4" strokeWidth="5" opacity=".6" />
    </Mass>
    <Mass ps={go(GALLBLADDER)} id="gallbladder" fill="b-gall" edge="#24401C"><path d={line([[349, 574], [344, 588], [340, 600]])} stroke="#E1EFB0" strokeWidth="3.4" opacity=".7" /></Mass>
    <Mass ps={go(LIVER)} id="liver" fill="b-liver" edge="#3E1210">
      <path d={line([[284, 494], [312, 480], [350, 480], [384, 489]])} stroke="#E5A08B" strokeWidth="6" opacity=".45" /><path d={line([[282, 520], [286, 502]])} stroke="#E5A08B" strokeWidth="5" opacity=".35" />
      <path d={line([[392, 476], [394, 500], [390, 524], [380, 556]])} stroke="#4A1613" strokeWidth="3.4" /><path d={line([[395, 478], [397, 500], [393, 524]])} stroke="#E5B49B" strokeWidth="2" opacity=".8" />
    </Mass>
    <g transform={`translate(${CHEST.x} ${CHEST.y}) scale(${CHEST.kx} ${CHEST.ky})`}><Diaphragm c={c} e={e * DEPTH} belly={false} /><Lung side="right" c={c} e={e * DEPTH} /><Lung side="left" c={c} e={e * DEPTH} /></g>
    <Trachea /><Heart time={time} />
    <Mass ps={THYROID} id="thyroid" fill="b-thyroid" edge="#6B1F2B"><path d="M383 240C381 248 383 256 387 260M417 240C419 248 417 256 413 260" stroke="#FFD0C4" strokeWidth="2.4" opacity=".7" /></Mass>
    <Brain />
  </g>
}
