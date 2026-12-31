import { useEffect, useState } from 'react'
import { BodyScene } from '../body/BodyScene'
import { ORDER, atlas, find, layerOf, type Layer } from '../body/data'
import { Controls } from '../lesson/Controls'
import { Zoom } from '../lesson/Zoom'
import { LabelStep, useLabelQuiz } from '../lesson/LabelStep'
import { StepNav, TermCard } from '../lesson/Steps'
import { useClock } from '../lib/clock'
import { topics } from '../lib/topics'
import { BREATH } from '../lungs/breath'
import { breathDial } from '../lungs/dial'

export const BODY_STEPS = [['see', '해부도'], ['label', '이름표 문제']] as const
export type BodyStep = typeof BODY_STEPS[number][0]

export function Body({ step }: { step: BodyStep }) {
  const clock = useClock(BREATH, 0.75, 1), [labels, setLabels] = useState(true), [layer, setLayer] = useState<Layer>('front'), [organ, setOrgan] = useState('liver')
  const quiz = useLabelQuiz(ORDER, find), asking = step === 'label', now = quiz.q.now
  useEffect(() => { if (asking && now) setLayer(l => layerOf(now, l)) }, [asking, now])
  const pick = (id: string) => { setOrgan(id); setLayer(l => layerOf(id, l)) }, s = find(organ), topic = topics.find(t => t.id === s.topic)
  const scene = asking ? quiz.scene : { labels, onPick: pick, selected: organ }
  return <main className="lesson">
    <section className="stage" aria-label="인체해부도">
      <Zoom><BodyScene time={clock.time} layer={layer} {...scene} /></Zoom>
      <Controls dial={breathDial} clock={clock} labels={labels} setLabels={asking ? undefined : setLabels}><button className="swap" aria-pressed={layer === 'back'} onClick={() => setLayer(layer === 'front' ? 'back' : 'front')}>뒤쪽 장기</button></Controls>
    </section>
    <div className="panel">
      <StepNav topic="body" step={step} steps={BODY_STEPS} />
      {asking ? <LabelStep quiz={quiz} find={find} /> : <div className="stack">
        <h1 className="h2">몸속 장기는 어디에 있을까요?</h1>
        <p>그림이나 목록에서 장기를 누르세요. 그림의 왼쪽이 환자의 오른쪽입니다.</p>
        <TermCard s={s}>{topic && <a href={topic.stage === 'ready' ? `#/${topic.id}/see` : `#/topic/${topic.id}`}>{topic.stage === 'ready' ? `${topic.ko} 움직임 배우기` : `${topic.ko} 자료 보기`}</a>}</TermCard>
        <div className="picks" role="group" aria-label="장기 목록">{atlas.structures.map(x => <button key={x.id} aria-pressed={x.id === organ} onClick={() => pick(x.id)}>{x.ko}</button>)}</div>
        <p><a className="fill" href="#/body/label">이름표 문제 풀기</a></p>
        <p className="small soft">평균적인 어른의 자리를 단순하게 그린 그림입니다. 실제 크기와 자리는 사람마다 다릅니다. <a href="#/sources">출처와 단순화한 점</a></p>
      </div>}
    </div>
  </main>
}
