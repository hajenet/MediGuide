import { useEffect, useState } from 'react'
import { Controls } from '../lesson/Controls'
import { Zoom } from '../lesson/Zoom'
import { LabelStep, useLabelQuiz } from '../lesson/LabelStep'
import { CheckStep, ExplainStep, RouteStep, StepNav, TermStep } from '../lesson/Steps'
import type { Said, StepId } from '../lesson/types'
import { useClock, type Clock } from '../lib/clock'
import { save } from '../lib/store'
import { lungs, structureOf } from '../lib/topics'
import { AlveolusScene } from '../lungs/AlveolusScene'
import { BREATH, PHASES, breath, phaseAt, pressureWord } from '../lungs/breath'
import { ChestScene } from '../lungs/ChestScene'
import { breathDial } from '../lungs/dial'
import { explainModel, explainPoints, questions } from '../lungs/lesson'
import { ROUTE, TAGS, routeView, tryMove, viewOf, type View } from '../lungs/route'

const MOVES: Record<string, string> = { inspiration: '수축해 내려감', 'end-inspiration': '가장 낮음', expiration: '이완해 올라감', 'end-expiration': '가장 높음' }
function Chest({ clock }: { clock: Clock }) {
  const b = breath(clock.time), now = phaseAt(clock.time)
  return <div className="stack">
    <h1 className="h2">숨을 쉴 때 공기는 왜 움직일까요?</h1>
    <p>아래 선은 폐에 들어온 공기의 양입니다. 선을 끌며 가로막과 폐포압이 어떻게 바뀌는지 살펴보세요.</p>
    <dl className="facts">
      <div><dt>가로막</dt><dd>{MOVES[now.id]}</dd></div><div><dt>폐포압</dt><dd>{pressureWord(b)}</dd></div><div><dt>들어온 공기</dt><dd>{Math.round(b.volume)}mL</dd></div>
    </dl>
    <ol className="phases">{PHASES.map(p => <li key={p.id}><button aria-current={p.id === now.id ? 'true' : undefined} onClick={() => clock.seek((p.start + p.end) / 2)}><b>{p.ko}</b>{p.desc}</button></li>)}</ol>
    <p className="small soft">안정 시 성인, 분당 15회를 기준으로 한 값입니다. 가로막과 갈비뼈의 움직임은 잘 보이도록 실제보다 크게 그렸습니다. <a href="#/sources">출처와 단순화한 점</a></p>
  </div>
}

function Exchange() {
  return <div className="stack">
    <h1 className="h2">폐포에서는 무엇이 오갈까요?</h1>
    <p>공기주머니를 감싼 혈관을 보세요. 산소가 적어 파랗게 그린 적혈구가 폐포 옆을 지나며 산소를 받아 붉어집니다.</p>
    <table className="gas"><caption>부분압(mmHg). 높은 쪽에서 낮은 쪽으로 퍼집니다</caption>
      <thead><tr><th scope="col">기체</th><th scope="col">폐포 공기</th><th scope="col">들어오는 피</th><th scope="col">움직이는 쪽</th></tr></thead>
      <tbody><tr><th scope="row"><svg viewBox="-16 -9 32 18" aria-hidden="true"><circle cx="-5" r="6.6" fill="#E8FBFF" stroke="#13607C" strokeWidth="2" /><circle cx="5" r="6.6" fill="#E8FBFF" stroke="#13607C" strokeWidth="2" /></svg>산소</th><td>약 104</td><td>약 40</td><td>폐포에서 피로</td></tr>
        <tr><th scope="row"><svg viewBox="-16 -9 32 18" aria-hidden="true"><circle cx="-9" r="5.4" fill="#5D6B69" stroke="#152B28" strokeWidth="1.8" /><circle cx="9" r="5.4" fill="#5D6B69" stroke="#152B28" strokeWidth="1.8" /><circle r="6.6" fill="#2B3A38" /></svg>이산화탄소</th><td>약 40</td><td>약 45</td><td>피에서 폐포로</td></tr></tbody></table>
    <p>{lungs.motion.find(m => m.id === 'gas-exchange')!.desc}</p>
    <p>이산화탄소는 부분압 차이가 작아도 피에 잘 녹아 충분히 빠져나갑니다.</p>
    <p className="small soft">기체는 양쪽으로 오가지만 더 많이 가는 쪽만 그렸습니다. 적혈구의 색과 속도는 이해를 돕기 위해 바꾸었습니다. <a href="#/sources">출처와 단순화한 점</a></p>
  </div>
}

const find = (id: string) => structureOf(lungs, id)
export function Lungs({ step }: { step: StepId }) {
  const clock = useClock(BREATH, 0.75, 1), [labels, setLabels] = useState(false), [view, setView] = useState<View>('chest')
  const [term, setTerm] = useState('diaphragm'), [at, setAt] = useState(0), [said, setSaid] = useState<Said>({ ok: true, text: '산소가 기관에 있습니다. 다음에 갈 곳을 그림에서 누르세요.' })
  useEffect(() => { save('last', ['lungs', step]); if (step === 'route') setView(routeView(at)); if (step === 'terms') setView(viewOf(term)) }, [step])
  const quiz = useLabelQuiz(TAGS, find), asking = step === 'label', now = quiz.q.now
  useEffect(() => { if (asking && now) setView(v => now === 'bronchiole' ? v : viewOf(now)) }, [asking, now])
  const go = (id: string) => { const r = tryMove(at, id); setAt(r.at); setSaid({ ok: r.ok, text: r.message }); if (r.ok) setView(routeView(r.at)) }
  const restart = () => { setAt(0); setView('chest'); setSaid({ ok: true, text: '기관에서 다시 시작합니다.' }) }
  /** 세기관지는 두 그림에 모두 있어 지금 그림을 그대로 둔다 */
  const name = (id: string) => { setTerm(id); if (id !== 'bronchiole') setView(viewOf(id)) }
  const Scene = view === 'chest' ? ChestScene : AlveolusScene, pick = step === 'route' ? go : step === 'terms' ? name : undefined
  return <main className="lesson">
    <section className="stage" aria-label={view === 'chest' ? '움직이는 폐' : '폐포의 가스 교환'}>
      <Zoom><Scene time={clock.time} labels={labels} onPick={pick} selected={step === 'terms' ? term : undefined} token={step === 'route' ? ROUTE[at] : undefined} {...(asking ? quiz.scene : {})} /></Zoom>
      <Controls dial={breathDial} clock={clock} labels={labels} setLabels={asking ? undefined : setLabels}><button className="swap" aria-pressed={view === 'alveolus'} onClick={() => setView(view === 'chest' ? 'alveolus' : 'chest')}>폐포 확대</button></Controls>
    </section>
    <div className="panel">
      <StepNav topic="lungs" step={step} />
      {step === 'see' && (view === 'chest' ? <Chest clock={clock} /> : <Exchange />)}
      {step === 'route' && <RouteStep topic={lungs} title="산소가 되어 적혈구까지 가 보세요" intro="노란 방울이 지금 위치입니다. 다음에 갈 곳을 그림에서 누르세요. 세기관지에 닿으면 그림이 폐포로 바뀝니다."
        trail={ROUTE.slice(0, at + 1).map(id => <li key={id}>{structureOf(lungs, id).ko}</li>)} done={at === ROUTE.length - 1} said={said} go={go} restart={restart} started={at > 0} />}
      {step === 'terms' && <TermStep topic={lungs} id={term} pick={name} />}
      {asking && <LabelStep quiz={quiz} find={find} />}
      {step === 'explain' && <ExplainStep topic={lungs} ask="숨을 들이쉬고 내쉴 때 가로막과 폐포압은 어떻게 바뀌고, 폐포에 닿은 산소는 어떻게 피로 들어가나요?" points={explainPoints} model={explainModel} />}
      {step === 'check' && <CheckStep questions={questions} show={q => { setView(q.view as View); clock.seek(q.time) }} />}
    </div>
  </main>
}
