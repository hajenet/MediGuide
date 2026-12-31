// 앞쪽 장기를 걷어 냈을 때 보이는 장기. 앞쪽 장기는 옅은 선으로 자리만 남긴다
import { memo } from 'react'
import { closed, open, type Pt } from '../lib/shape'
import { REST } from '../lungs/geometry'
import { Bladder, Mass, Pipe, Trachea } from './Front'
import { ADRENALS, AORTA, AORTA_LEGS, DUODENUM, ESOPHAGUS, HEART, IVC, IVC_LEGS, KIDNEYS, LIVER, P, PANCREAS, STOMACH, URETERS, kidney, toBody } from './geometry'

const RED = ['#5B1216', '#C4483C', '#F19A88'] as const, BLUE = ['#1D2A63', '#4E62B0', '#8C9BDB'] as const, GULLET = ['#6F2E30', '#D98778', '#FBD0C2'] as const, SIDES = ['right', 'left'] as const
const ghosts: (readonly Pt[])[] = [REST.right.map(toBody), REST.left.map(toBody), LIVER, STOMACH, HEART]
/** 췌장의 오돌토돌한 소엽 */
const LOBULES = [[374, 606], [388, 602], [402, 600], [418, 594], [434, 586], [450, 578], [466, 570], [482, 561], [372, 620], [386, 616], [374, 634], [388, 630], [410, 604], [428, 598], [446, 588], [462, 578], [478, 570], [492, 554]]

export const Back = memo(function Back() {
  return <g>
    <g fill="none" stroke="#CFE6DF" strokeWidth="2.2" strokeDasharray="2 7" strokeLinecap="round" opacity=".6">{ghosts.map((g, i) => <path key={i} d={closed(g)} />)}</g>
    {IVC_LEGS.map((l, i) => <Pipe key={i} d={open(l)} w={12} tone={BLUE} />)}<Pipe d={open(IVC)} w={18} tone={BLUE} />
    <Pipe d={open(P([[386, 588], [364, 600], [350, 610]]))} w={7} tone={BLUE} /><Pipe d={open(P([[386, 572], [430, 576], [462, 592]]))} w={7} tone={BLUE} />
    {AORTA_LEGS.map((l, i) => <Pipe key={i} d={open(l)} w={11} tone={RED} />)}
    <Pipe d={open(P([[408, 596], [380, 604], [350, 618]]))} w={5} tone={RED} /><Pipe d={open(P([[408, 584], [436, 588], [463, 602]]))} w={5} tone={RED} />
    {/* 식도는 기관과 대동맥활의 뒤를 지나, 가로막 가까이에서 대동맥 앞으로 나온다 */}
    <clipPath id="gullet"><rect x="300" y="345" width="200" height="220" /></clipPath>
    <Pipe d={open(ESOPHAGUS)} w={13} tone={GULLET} /><Trachea /><Pipe d={open(AORTA)} w={17} tone={RED} /><g clipPath="url(#gullet)"><Pipe d={open(ESOPHAGUS)} w={13} tone={GULLET} /></g>
    {URETERS.map((u, i) => <Pipe key={i} d={open(u)} w={5} tone={['#6B4A1E', '#E9BE6B', '#FFF0C8']} />)}
    {SIDES.map(s => { const k = s === 'right' ? -1 : 1, c = KIDNEYS[s]; return <g key={s}>
      <Mass ps={ADRENALS[s]} id={`adrenal-${s}`} fill="b-adrenal" edge="#6A4310" />
      <Mass ps={kidney(s)} id={`kidney-${s}`} fill="b-kidney" edge="#3E0F16"><path d={open(P([[14, -38], [24, -14], [24, 14], [16, 36]].map(([x, y]) => [c.x + k * x, c.y + y])))} stroke="#F0A79A" strokeWidth="5" opacity=".5" /></Mass>
    </g> })}
    <Pipe d={open(DUODENUM)} w={19} tone={['#7F3A3A', '#E3A18E', '#FFE4D6']} />
    <Mass ps={PANCREAS} id="pancreas" fill="b-pancreas" edge="#7A4A1C">{LOBULES.map(([x, y], i) => <path key={i} d={`M${x - 6} ${y + 2}q5 -9 12 -2q2 7 -5 8`} stroke="#B07A3A" strokeWidth="1.8" opacity=".8" />)}</Mass>
    <Bladder />
  </g>
})
