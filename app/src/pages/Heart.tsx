import { useEffect, useState } from 'react'
import { beat, phaseAt, PHASES } from '../heart/cycle'
import { heartDial } from '../heart/dial'
import { HeartScene } from '../heart/HeartScene'
import { explainModel, explainPoints, questions } from '../heart/lesson'
import { ROUTE, tryMove } from '../heart/route'
import { useBeat } from '../heart/useBeat'
import { TAGS } from '../heart/spots'
import { Controls } from '../lesson/Controls'
import { Zoom } from '../lesson/Zoom'
import { LabelStep, useLabelQuiz } from '../lesson/LabelStep'
import { CheckStep, ExplainStep, RouteStep, StepNav, TermStep } from '../lesson/Steps'
import type { Said, StepId } from '../lesson/types'
import type { Clock } from '../lib/clock'
import { save } from '../lib/store'
import { heart, structure } from '../lib/topics'

function SeeStep({ clock }: { clock: Clock }) {
  const b = beat(clock.time), now = phaseAt(clock.time)
  return <div className="stack">
    <h1 className="h2">심장은 한 번 뛸 때 무엇을 할까요?</h1>
    <p>아래 심전도 선을 끌면 그 순간의 심장이 보입니다. 판막이 언제 여닫히는지 살펴보세요.</p>
    <dl className="facts">
      <div><dt>방실판막</dt><dd>{b.av > 0 ? '열림' : '닫힘'}</dd></div><div><dt>반달판막</dt><dd>{b.sl > 0 ? '열림' : '닫힘'}</dd></div><div><dt>왼심실 용적</dt><dd>{Math.round(b.volume)}mL</dd></div>
    </dl>
    <ol className="phases">{PHASES.map(p => <li key={p.id}><button aria-current={p.id === now.id ? 'true' : undefined} onClick={() => clock.seek((p.start + p.end) / 2)}><b>{p.ko}</b>{p.desc}</button></li>)}</ol>
    <p className="small soft">안정 시 성인, 분당 75회를 기준으로 한 값입니다. 산소가 적은 피는 이해를 돕기 위해 파랗게 그렸고, 실제로는 검붉습니다. <a href="#/sources">출처와 단순화한 점</a></p>
  </div>
}

export function Heart({ step }: { step: StepId }) {
  const clock = useBeat(), [labels, setLabels] = useState(false), [term, setTerm] = useState('mitral')
  const [at, setAt] = useState(0), [said, setSaid] = useState<Said>({ ok: true, text: '피가 위대정맥에 있습니다. 다음에 갈 곳을 그림에서 누르세요.' })
  useEffect(() => { save('last', ['heart', step]) }, [step])
  const go = (id: string) => { const r = tryMove(at, id); setAt(r.at); setSaid({ ok: r.ok, text: r.message }) }
  const restart = () => { setAt(0); setSaid({ ok: true, text: '위대정맥에서 다시 시작합니다.' }) }
  const quiz = useLabelQuiz(TAGS, structure), asking = step === 'label'
  const pick = step === 'route' ? go : step === 'terms' ? setTerm : undefined
  return <main className="lesson">
    <section className="stage" aria-label="움직이는 심장">
      <Zoom><HeartScene time={clock.time} labels={labels} onPick={pick} selected={step === 'terms' ? term : undefined} token={step === 'route' ? ROUTE[at].id : undefined} {...(asking ? quiz.scene : {})} /></Zoom>
      <Controls dial={heartDial} clock={clock} labels={labels} setLabels={asking ? undefined : setLabels} />
    </section>
    <div className="panel">
      <StepNav topic="heart" step={step} />
      {step === 'see' && <SeeStep clock={clock} />}
      {step === 'route' && <RouteStep topic={heart} title="피 한 방울이 되어 심장을 지나 보세요" intro="노란 방울이 지금 위치입니다. 다음에 갈 곳을 그림에서 누르세요." note="파란 글자는 산소가 적은 피, 빨간 글자는 산소가 많은 피가 지나는 곳입니다."
        trail={ROUTE.slice(0, at + 1).map(s => <li key={s.id} className={s.oxygen ? 'high' : 'low'}>{structure(s.id).ko}</li>)} done={at === ROUTE.length - 1} said={said} go={go} restart={restart} started={at > 0} />}
      {step === 'terms' && <TermStep topic={heart} id={term} pick={setTerm} />}
      {asking && <LabelStep quiz={quiz} find={structure} />}
      {step === 'explain' && <ExplainStep topic={heart} ask="위대정맥으로 들어온 피가 대동맥으로 나갈 때까지 어디를 지나고, 판막은 언제 여닫히나요?" points={explainPoints} model={explainModel} />}
      {step === 'check' && <CheckStep questions={questions} show={q => clock.seek(q.time)} />}
    </div>
  </main>
}
