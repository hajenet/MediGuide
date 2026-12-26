import { useEffect, useState } from 'react'
import { Controls } from '../heart/EcgScrubber'
import { HeartScene } from '../heart/HeartScene'
import { ROUTE, tryMove } from '../heart/route'
import { useBeat } from '../heart/useBeat'
import { save } from '../lib/store'
import { CheckStep, ExplainStep, RouteStep, SeeStep, TermStep } from './HeartSteps'

export const STEPS = [['see', '보기'], ['route', '따라가기'], ['terms', '용어'], ['explain', '설명하기'], ['check', '확인']] as const
export type StepId = typeof STEPS[number][0]

export function Heart({ step }: { step: StepId }) {
  const clock = useBeat(), [labels, setLabels] = useState(false), [term, setTerm] = useState('mitral')
  const [at, setAt] = useState(0), [said, setSaid] = useState({ ok: true, text: '피가 위대정맥에 있습니다. 다음에 갈 곳을 그림에서 누르세요.' })
  useEffect(() => { save('heart:step', step) }, [step])
  const go = (id: string) => { const r = tryMove(at, id); setAt(r.at); setSaid({ ok: r.ok, text: r.message }) }
  const restart = () => { setAt(0); setSaid({ ok: true, text: '위대정맥에서 다시 시작합니다.' }) }
  const pick = step === 'route' ? go : step === 'terms' ? setTerm : undefined
  return <main className="lesson">
    <section className="stage" aria-label="움직이는 심장">
      <div className="art"><HeartScene time={clock.time} labels={labels} onPick={pick} selected={step === 'terms' ? term : undefined} token={step === 'route' ? ROUTE[at].id : undefined} /></div>
      <Controls clock={clock} labels={labels} setLabels={setLabels} />
    </section>
    <div className="panel">
      <nav className="steps" aria-label="학습 단계">{STEPS.map(([id, name]) => <a key={id} href={`#/heart/${id}`} aria-current={id === step ? 'step' : undefined}>{name}</a>)}</nav>
      {step === 'see' && <SeeStep clock={clock} />}
      {step === 'route' && <RouteStep at={at} said={said} go={go} restart={restart} />}
      {step === 'terms' && <TermStep id={term} pick={setTerm} />}
      {step === 'explain' && <ExplainStep />}
      {step === 'check' && <CheckStep seek={clock.seek} />}
    </div>
  </main>
}
