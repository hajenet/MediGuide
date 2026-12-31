import { memo } from 'react'
import { Hits, Labels, Mark, type SceneQuiz, type Spots } from '../lesson/Spots'
import { along, closed, middle, open, type Pt } from '../lib/shape'
import { breath } from '../lungs/breath'
import { chest } from '../lungs/geometry'
import { Back } from './Back'
import { atlas, find, type Layer } from './data'
import { Figure, Skeleton } from './Figure'
import { Front } from './Front'
import { ADRENALS, AORTA, APPENDIX, BLADDER, BOWEL, BRAIN, COLON, DEPTH, DUODENUM, ESOPHAGUS, GALLBLADDER, HEART, IVC, LIVER, PANCREAS, SPLEEN, STOMACH, THYROID, TRACHEA, URETERS, kidney, sink, toBody } from './geometry'

const Defs = memo(function Defs() {
  const g = (id: string, a: string, b: string, c: string) => <linearGradient id={`b-${id}`} x1=".2" y1="0" x2=".75" y2="1"><stop offset="0" stopColor={a} /><stop offset=".5" stopColor={b} /><stop offset="1" stopColor={c} /></linearGradient>
  return <defs>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A8072" /><stop offset="1" stopColor="#1A6A5E" /></linearGradient>
    {g('brain', '#F7D3C6', '#E8A9A2', '#C97F85')}{g('heart', '#DC6A5A', '#B5382F', '#7C1C20')}{g('liver', '#B5553F', '#8F3528', '#64201B')}{g('gall', '#B4CC6A', '#7E9F3F', '#4C6E2A')}{g('stomach', '#F3B9A6', '#DE8F80', '#B8635F')}
    {g('spleen', '#9A4560', '#74293F', '#4C152B')}{g('bowel', '#F7C5B2', '#E9A592', '#CE8175')}{g('colon', '#E9AE94', '#D08F78', '#AE6A5B')}{g('bladder', '#FBE3A8', '#E8BE6C', '#C3903F')}{g('thyroid', '#EE9C8C', '#CB5F57', '#9A3A3C')}
    {g('kidney', '#C0594F', '#963A38', '#651F27')}{g('adrenal', '#FBD98A', '#E5B04D', '#B98028')}{g('pancreas', '#FBE0AE', '#EBBE78', '#CC9550')}
  </defs>
})

/** 장기마다 가리킬 점, 누를 영역, 이름표 자리 */
export function bodySpots(layer: Layer, e: number): Spots {
  const d = e * DEPTH, c = chest(d), go = (ps: Pt[]) => ps.map(p => sink(p, d)), at = (x: number, y: number) => ({ x, y }), low = (x: number, y: number) => sink({ x, y }, d), dome = c.diaphragm.map(toBody)
  const bladder = { at: at(418, 812), d: closed(BLADDER), label: [782, 812, 'end'] as [number, number, 'end'] }
  if (layer === 'front') return {
    brain: { at: at(362, 70), d: closed(BRAIN.right) + closed(BRAIN.left), label: [18, 70, 'start'] }, trachea: { at: at(396, 288), d: open(TRACHEA), w: 20, label: [18, 216, 'start'] },
    lungs: { at: toBody({ x: 190, y: 380 }), d: closed(c.lung.right.map(toBody)) + closed(c.lung.left.map(toBody)), label: [18, 372, 'start'] }, liver: { at: low(318, 520), d: closed(go(LIVER)), label: [18, 498, 'start'] },
    gallbladder: { at: low(343, 598), d: closed(go(GALLBLADDER)), label: [18, 590, 'start'] }, 'large-intestine': { at: at(298, 676), d: open(COLON), w: 32, label: [18, 682, 'start'] }, appendix: { at: at(330, 787), d: open(APPENDIX), w: 18, label: [18, 790, 'start'] },
    thyroid: { at: at(419, 250), d: closed(THYROID), label: [782, 216, 'end'] }, heart: { at: at(436, 428), d: closed(HEART), label: [782, 350, 'end'] }, diaphragm: { at: along(dome, 0.83), d: open(dome.map(p => ({ x: p.x, y: p.y + 4 }))), w: 14, label: [782, 440, 'end'] },
    spleen: { at: low(526, 530), d: closed(go(SPLEEN)), label: [782, 524, 'end'] }, stomach: { at: low(486, 556), d: closed(go(STOMACH)), label: [782, 608, 'end'] }, 'small-intestine': { at: at(450, 712), d: BOWEL.map(open).join(''), w: 24, label: [782, 710, 'end'] }, bladder,
  }
  return {
    esophagus: { at: at(405, 404), d: open(ESOPHAGUS), w: 18, label: [18, 330, 'start'] }, ivc: { at: at(384, 500), d: open(IVC), w: 22, label: [18, 440, 'start'] }, adrenal: { at: at(344, 553), d: closed(ADRENALS.right) + closed(ADRENALS.left), label: [18, 536, 'start'] },
    duodenum: { at: at(348, 634), d: open(DUODENUM), w: 24, label: [18, 650, 'start'] }, aorta: { at: at(426, 420), d: open(AORTA), w: 22, label: [782, 400, 'end'] }, pancreas: { at: at(470, 566), d: closed(PANCREAS), label: [782, 508, 'end'] },
    kidney: { at: at(500, 606), d: closed(kidney('right')) + closed(kidney('left')), label: [782, 604, 'end'] }, ureter: { at: at(451, 700), d: URETERS.map(open).join(''), w: 16, label: [782, 706, 'end'] }, bladder,
  }
}
/** 위에 놓인 것일수록 뒤에 적는다 */
const HIT: Record<Layer, string[]> = {
  front: ['small-intestine', 'large-intestine', 'appendix', 'bladder', 'spleen', 'stomach', 'gallbladder', 'liver', 'lungs', 'diaphragm', 'trachea', 'heart', 'thyroid', 'brain'],
  back: ['ivc', 'esophagus', 'aorta', 'ureter', 'adrenal', 'kidney', 'duodenum', 'pancreas', 'bladder'],
}
export { middle }

export function BodyScene({ time, layer, selected, labels, onPick, tag, current }: { time: number; layer: Layer; selected?: string; labels?: boolean; onPick?: (id: string) => void } & SceneQuiz) {
  const e = breath(time).fill, all = bodySpots(layer, e), on = current ?? selected
  return <svg className="heart" viewBox="0 0 800 860" role="img" aria-label={`${atlas.ko}. ${layer === 'front' ? '앞에서 보이는 장기' : '뒤쪽에 있는 장기'}`}>
    <Defs /><Figure /><Skeleton />
    {layer === 'front' ? <Front time={time} e={e} /> : <Back />}
    {on && all[on] && <Mark spot={all[on]} />}
    {onPick && <Hits spots={all} order={HIT[layer]} onPick={onPick} />}
    {(labels || (on && all[on])) && <Labels spots={all} name={tag ?? (id => find(id).ko)} only={labels ? undefined : on} selected={on} onPick={onPick} />}
  </svg>
}
