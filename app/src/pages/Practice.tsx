// 간호 실습: 정맥주사(팔, 발, 순서, 해보기, 확인), 주사 각도, 혈압 재기
import { useState, type ReactNode } from 'react'
import { Controls } from '../lesson/Controls'
import { Zoom } from '../lesson/Zoom'
import { CheckStep, StepNav } from '../lesson/Steps'
import type { Phase } from '../lib/clock'
import { useClock, type Clock } from '../lib/clock'
import { BpScene } from '../practice/BpScene'
import { bpDial, ivDial, shotDial } from '../practice/dials'
import { PERIOD, PHASES, REACH, ivAt, judge, phaseAt, stateOf } from '../practice/iv'
import { IvScene } from '../practice/IvScene'
import { NEVER, TIPS, questions } from '../practice/lesson'
import { LimbScene } from '../practice/LimbScene'
import { LIMBS, VERDICT, sitesOf, type View } from '../practice/limbs'
import { BP_PERIOD, BP_PHASES, bpPhase, cuffAt, openAt, soundAt } from '../practice/pressure'
import { SHOTS, SHOT_PERIOD } from '../practice/shots'
import { ShotScene } from '../practice/ShotScene'
import { useGlide } from '../practice/useGlide'

export const IV_STEPS = [['arm', '팔'], ['foot', '발'], ['steps', '순서'], ['try', '해보기'], ['check', '확인']] as const
export type IvStep = typeof IV_STEPS[number][0]
export const Draft = () => <p className="small soft">학습용 초안이며 간호 술기 전문가의 검수를 받기 전입니다. 실제로 할 때는 지도자의 감독과 학교, 병원의 지침을 따르세요. <a href="#/sources">출처</a></p>
const Phases = ({ list, now, clock }: { list: Phase[]; now: Phase; clock: Clock }) => <ol className="phases">{list.map(p => <li key={p.id}><button aria-current={p.id === now.id ? 'true' : undefined} onClick={() => clock.seek((p.start + p.end) / 2)}><b>{p.ko}</b>{p.desc}</button></li>)}</ol>

function FindStep({ foot, view, setView, picked, pick }: { foot: boolean; view: View; setView: (v: View) => void; picked?: string; pick: (id: string) => void }) {
  const s = sitesOf(view).find(x => x.id === picked)
  return <div className="stack">
    <h1 className="h2">{foot ? '팔에서 못 찾으면 발을 봅니다' : '어느 정맥을 고를까요?'}</h1>
    <p>{foot ? '성인의 발은 마지막 선택입니다. 혈전성 정맥염, 조직 손상, 궤양의 위험이 팔보다 큽니다. 담당 의사와 상의한 뒤 고릅니다.' : '지혈대를 묶고, 동그라미를 눌러 그 자리가 알맞은지 확인하세요.'}</p>
    {!foot && <div className="picks" role="group" aria-label="볼 곳">{(['arm', 'hand'] as const).map(v => <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>{v === 'arm' ? '아래팔' : '손등'}</button>)}</div>}
    <div className={s?.verdict === 'avoid' ? 'say bad' : 'say'} role="status">{s ? <><b>{s.ko}: {VERDICT[s.verdict]}</b><br />{s.why}</> : '그림의 동그라미를 누르세요.'}</div>
    <div className="picks" role="group" aria-label="자리 목록">{sitesOf(view).map(x => <button key={x.id} aria-pressed={x.id === picked} onClick={() => pick(x.id)}>{x.ko}</button>)}</div>
    {foot ? <><h2 className="h3">발에 넣었다면</h2><ul className="plain"><li>팔에 자리를 찾는 대로 되도록 빨리 옮깁니다.</li><li>붓기, 통증, 붉어짐이 있는지 자주 봅니다.</li><li>발목이 꺾이지 않게 하고, 걸을 때 당겨지지 않는지 확인합니다.</li></ul></>
      : <><h2 className="h3">정맥이 잘 안 보일 때</h2><ol className="plain">{TIPS.map(t => <li key={t}>{t}</li>)}</ol><h2 className="h3">이런 곳은 고르지 않습니다</h2><ul className="plain">{NEVER.map(t => <li key={t}>{t}</li>)}</ul></>}
    <p><a className="fill" href={foot ? '#/iv/steps' : '#/iv/foot'}>{foot ? '찌르는 순서 보기' : '팔에서 못 찾았다면: 발'}</a></p>
    <Draft />
  </div>
}

type Try = { angle: number; len: number; taut: boolean; slide: boolean }
const FRESH: Try = { angle: 40, len: 0, taut: false, slide: false }
function TryStep({ h, set }: { h: Try; set: (h: Try) => void }) {
  const said = judge(h), [note, setNote] = useState('')
  const change = (p: Partial<Try>) => { setNote(''); set({ ...h, slide: false, ...p }) }
  const text = h.slide ? '성공했습니다. 이제 지혈대를 풀고, 카테터 끝의 몸쪽을 누른 채 바늘을 뺍니다. 뺀 바늘은 다시 넣지 않습니다.' : note || said.text
  return <div className="stack">
    <h1 className="h2">각도와 깊이를 직접 맞춰 보세요</h1>
    <p className={(said.ok && !note) || h.slide ? 'say' : 'say bad'} role="status">{text}</p>
    <div className="slide"><label htmlFor="angle">각도 <b>{h.angle}도</b></label><input id="angle" type="range" min="5" max="60" step="1" value={h.angle} disabled={h.slide} onChange={e => change({ angle: +e.target.value })} /></div>
    <div className="slide"><label htmlFor="depth">바늘 넣기 <b>{Math.round(h.len / REACH * 100)}%</b></label><input id="depth" type="range" min="0" max={REACH} step="2" value={h.len} disabled={h.slide} onChange={e => change({ len: +e.target.value })} /></div>
    <div className="picks"><button aria-pressed={h.taut} disabled={h.slide} onClick={() => change({ taut: !h.taut })}>피부 당기기</button>
      <button disabled={h.slide} onClick={() => said.state === 'ready' ? set({ ...h, slide: true }) : setNote(said.state === 'tip-only' ? '걸립니다. 카테터 끝이 아직 정맥 밖입니다. 각도를 낮추고 조금 더 넣은 뒤 미세요.' : '카테터 끝이 정맥 안에 있지 않습니다. 억지로 밀지 마세요.')}>카테터 밀기</button>
      <button onClick={() => { setNote(''); set(FRESH) }}>처음부터 다시</button></div>
    <p className="small soft">오른쪽 위 동그라미는 정맥을 가로로 자른 모습입니다. 정맥이 옆으로 구르는지 여기서 보입니다.</p>
    {h.slide && <p><a className="fill" href="#/iv/check">확인 문제 풀기</a></p>}
    <Draft />
  </div>
}

export function Iv({ step }: { step: IvStep }) {
  const clock = useClock(PERIOD, 0.2, 1), [labels, setLabels] = useState(false), [tied, setTied] = useState(false), [armView, setArmView] = useState<View>('arm'), [picked, setPicked] = useState<string>(), [h, setH] = useState<Try>(FRESH), [shown, setShown] = useState<View | 'steps'>('steps')
  const tie = useGlide(tied ? 1 : 0), slide = useGlide(h.slide ? 1 : 0, 1.2)
  const stage: View | 'steps' | 'try' = step === 'arm' ? armView : step === 'foot' ? 'foot' : step === 'check' ? shown : step
  const limb = stage !== 'steps' && stage !== 'try', now = phaseAt(clock.time)
  return <main className="lesson">
    <section className="stage" aria-label="정맥주사 그림">
      <Zoom>{limb ? <LimbScene view={stage} tie={tie} labels={labels} picked={picked} onPick={step === 'check' ? undefined : setPicked} /> : stage === 'try' ? <IvScene s={stateOf(h, slide)} labels={labels} /> : <IvScene s={ivAt(clock.time)} time={clock.time} labels={labels} />}</Zoom>
      {stage === 'steps' ? <Controls dial={ivDial} clock={clock} labels={labels} setLabels={setLabels} />
        : <div className="controls compact"><div className="row"><p className="now">{limb ? LIMBS[stage].ko : `${h.angle}도${slide > 0 ? `, 카테터 ${Math.round(slide * 100)}%` : ''}`}</p>{limb && <button aria-pressed={tied} onClick={() => setTied(!tied)}>지혈대 묶기</button>}<button aria-pressed={labels} onClick={() => setLabels(!labels)}>이름표</button></div></div>}
    </section>
    <div className="panel">
      <StepNav topic="iv" step={step} steps={IV_STEPS} />
      {(step === 'arm' || step === 'foot') && <FindStep key={step} foot={step === 'foot'} view={step === 'foot' ? 'foot' : armView} setView={setArmView} picked={picked} pick={setPicked} />}
      {step === 'steps' && <div className="stack"><h1 className="h2">바늘과 카테터는 이렇게 들어갑니다</h1><p>노란 선이 내려갈수록 바늘이 깊습니다. 끌어서 원하는 순간을 보세요.</p><Phases list={PHASES} now={now} clock={clock} /><p><a className="fill" href="#/iv/try">직접 해보기</a></p><Draft /></div>}
      {step === 'try' && <TryStep h={h} set={setH} />}
      {step === 'check' && <><CheckStep questions={questions} show={q => { setShown(q.view as View | 'steps'); if (q.view === 'steps') clock.seek(q.time); else setTied(true) }} /><Draft /></>}
    </div>
  </main>
}

function Single({ id, art, controls, title, children }: { id: string; art: ReactNode; controls: ReactNode; title: string; children: ReactNode }) {
  return <main className="lesson"><section className="stage" aria-label="실습 그림"><Zoom>{art}</Zoom>{controls}</section><div className="panel"><StepNav topic={id} step="see" steps={[]} /><div className="stack"><h1 className="h2">{title}</h1>{children}<Draft /></div></div></main>
}
export function Shot() {
  const clock = useClock(SHOT_PERIOD, 1.2, 1), [labels, setLabels] = useState(true), [id, setId] = useState('id'), s = SHOTS.find(x => x.id === id)!
  return <Single id="shot" title="각도가 다르면 닿는 층이 다릅니다" art={<ShotScene shot={s} time={clock.time} labels={labels} />} controls={<Controls dial={shotDial(s)} clock={clock} labels={labels} setLabels={setLabels} />}>
    <div className="picks" role="group" aria-label="주사 고르기">{SHOTS.map(x => <button key={x.id} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.ko}</button>)}</div>
    <p aria-live="polite">{s.why}</p>
    <dl className="defs">{[['영어', s.en], ['각도', s.range], ['한 번에 넣는 양', s.volume], ['바늘 굵기', s.needle], ['놓는 곳', s.sites]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
    <p className="small soft">정맥주사는 10~30도로 놓습니다. <a href="#/iv/steps">정맥주사 순서 보기</a></p>
  </Single>
}
export function Bp() {
  const clock = useClock(BP_PERIOD, 14, 1), [labels, setLabels] = useState(false), t = clock.time, open = openAt(t)
  return <Single id="bp" title="소리는 왜 생겼다가 사라질까요?" art={<BpScene time={t} labels={labels} />} controls={<Controls dial={bpDial} clock={clock} labels={labels} setLabels={setLabels} />}>
    <p>혈압이 120/80인 사람의 위팔입니다. 노란 선을 끌어 커프 압력을 바꿔 보세요.</p>
    <dl className="facts"><div><dt>커프 압력</dt><dd>{Math.round(cuffAt(t))}</dd></div><div><dt>동맥</dt><dd>{open === 0 ? '막힘' : open < 1 ? '조금 열림' : '열림'}</dd></div><div><dt>소리</dt><dd>{soundAt(t) ? '들림' : '없음'}</dd></div></dl>
    <Phases list={BP_PHASES} now={bpPhase(t)} clock={clock} />
    <h2 className="h3">재기 전에</h2><ul className="plain"><li>5분 이상 쉬게 한 뒤, 커프를 심장 높이의 위팔에 감습니다.</li><li>커프 폭은 위팔 둘레의 약 40%입니다. 작으면 혈압이 높게, 크면 낮게 나옵니다.</li><li>동정맥루가 있거나 유방절제를 받은 쪽, 수액을 맞는 팔은 피합니다.</li></ul>
  </Single>
}
