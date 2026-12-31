// 몸의 윤곽과 뼈대. 장기가 돋보이도록 무대와 같은 녹색 계열로 그린다
import { memo } from 'react'
import { closed, open } from '../lib/shape'
import { MID, P } from './geometry'

const both = (ps: number[][]) => [P(ps.map(([x, y]) => [MID - x, y])), P(ps.map(([x, y]) => [MID + x, y]))]
const whole = (half: number[][]) => [...P(half.map(([x, y]) => [MID + x, y])), ...P(half.map(([x, y]) => [MID - x, y])).reverse()]
const HEAD = whole([[1, 14], [30, 18], [56, 38], [68, 70], [68, 104], [63, 138], [52, 172], [34, 200], [14, 212], [1, 214]])
const TORSO = whole([[1, 206], [38, 196], [43, 226], [50, 250], [84, 266], [134, 278], [172, 294], [178, 340], [166, 396], [156, 452], [148, 520], [139, 580], [136, 626], [146, 682], [162, 738], [172, 800], [174, 900], [12, 900], [8, 852], [1, 844]])
const ARMS = both([[150, 284], [188, 296], [211, 328], [218, 380], [222, 450], [226, 520], [234, 590], [242, 670], [246, 760], [246, 900], [200, 900], [198, 770], [191, 680], [184, 600], [178, 520], [172, 440], [164, 380], [156, 330]])
const RIBS = Array.from({ length: 11 }, (_, i) => { const y = 290 + i * 23, w = [66, 96, 116, 128, 136, 140, 142, 140, 136, 126, 108][i]; return both([[12, y], [w * 0.5, y - 5], [w * 0.88, y + 10], [w, y + 36], [w * 0.95, y + 58]]) }).flat()
const HIPS = both([[26, 700], [52, 668], [96, 648], [132, 662], [147, 692], [138, 726], [116, 748], [112, 776], [92, 802], [64, 818], [30, 822], [10, 812], [12, 798], [40, 790], [60, 764], [48, 738], [30, 726]])
const Bone = ({ d, w }: { d: string; w: number }) => <><path d={d} stroke="#0A443E" strokeWidth={w + 4} /><path d={d} stroke="#A9CFC5" strokeWidth={w} /><path d={d} stroke="#D3E9E2" strokeWidth={w * 0.4} /></>

export const Figure = memo(function Figure() {
  return <g strokeLinecap="round" strokeLinejoin="round">
    <g fill="url(#skin)" stroke="#57A696" strokeWidth="3">
      {ARMS.map((a, i) => <path key={i} d={closed(a)} />)}<path d={closed(TORSO)} />
      {both([[66, 96], [77, 92], [81, 108], [76, 130], [66, 138]]).map((e, i) => <path key={i} d={closed(e)} />)}<path d={closed(HEAD)} />
    </g>
    {/* 얼굴: 눈을 감은 차분한 모습 */}
    <g fill="none" stroke="#8CC4B7" strokeWidth="3">
      {both([[15, 134], [26, 139], [38, 133]]).map((e, i) => <path key={i} d={open(e)} />)}{both([[13, 121], [26, 116], [42, 121]]).map((e, i) => <path key={i} d={open(e)} opacity=".7" />)}
      <path d="M396 134C395 148 390 156 390 162C392 168 408 168 410 162C410 158 406 152 405 146" opacity=".8" /><path d="M381 184C390 180 396 182 400 183C404 182 410 180 419 184C410 193 390 193 381 184Z" fill="#2F8478" />
      <path d={`M342 392C358 404 376 400 386 390M458 392C442 404 424 400 414 390`} opacity=".25" /><path d="M396 846V900M404 846V900" opacity=".3" />
    </g>
  </g>
})
export const Skeleton = memo(function Skeleton() {
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g>{both([[186, 312], [196, 400], [202, 500], [208, 600]]).map((a, i) => <Bone key={i} d={open(a)} w={13} />)}{both([[203, 616], [210, 700], [216, 900]]).map((a, i) => <Bone key={i} d={open(a)} w={7} />)}{both([[217, 614], [226, 700], [232, 900]]).map((a, i) => <Bone key={i} d={open(a)} w={7} />)}</g>
    {RIBS.map((r, i) => <Bone key={i} d={open(r)} w={6.5} />)}
    {HIPS.map((h, i) => <path key={i} d={closed(h)} fill="#8FBDB2" stroke="#0A443E" strokeWidth="3" />)}{both([[60, 676], [98, 662], [128, 676]]).map((h, i) => <path key={i} d={open(h)} stroke="#D3E9E2" strokeWidth="5" />)}
    {both([[104, 768], [130, 784], [138, 800], [128, 920]]).map((a, i) => <Bone key={i} d={open(a)} w={19} />)}{[-1, 1].map(k => <circle key={k} cx={MID + k * 102} cy={768} r={16} fill="#C4E0D8" stroke="#0A443E" strokeWidth="2.5" />)}
    {Array.from({ length: 23 }, (_, i) => { const y = 226 + i * 20.6, w = 11 + i * 0.42; return <g key={i}><path d={`M${MID - w - 9} ${y + 8}H${MID + w + 9}`} stroke="#7DB0A4" strokeWidth="5" /><rect x={MID - w} y={y} width={w * 2} height="15.5" rx="4" fill="#B9DAD1" stroke="#0A443E" strokeWidth="2" /><path d={`M${MID - w + 4} ${y + 4}H${MID + w - 4}`} stroke="#E4F2EE" strokeWidth="2.5" /></g> })}
    <path d="M374 700C384 694 416 694 426 700C424 736 412 768 400 778C388 768 376 736 374 700Z" fill="#B9DAD1" stroke="#0A443E" strokeWidth="2.5" /><path d="M388 716h1M411 716h1M390 734h1M409 734h1M393 751h1M406 751h1" stroke="#4F8D83" strokeWidth="5" />
    {both([[10, 282], [52, 276], [104, 280], [160, 292]]).map((c, i) => <Bone key={i} d={open(c)} w={9} />)}
  </g>
})
