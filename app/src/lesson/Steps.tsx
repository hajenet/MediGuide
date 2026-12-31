// 주제가 달라도 같은 학습 단계 화면. 내용만 바꿔 끼운다
import { useState, type ReactNode } from 'react'
import { atlas } from '../body/data'
import { skillName } from '../practice/skills'
import { load, save } from '../lib/store'
import { structureOf, topics, type Structure, type Topic } from '../lib/topics'
import { STEPS, type Question, type Said } from './types'

export function StepNav({ topic, step, steps = STEPS }: { topic: string; step: string; steps?: readonly (readonly [string, string])[] }) {
  const name = topics.find(t => t.id === topic)?.ko ?? skillName(topic) ?? atlas.ko, other = step === 'label' ? ['#/quiz', '다른 이름표 문제'] : skillName(topic) ? ['#/practice', '다른 실습'] : ['#/learn', '다른 장기 배우기']
  return <><p className="where"><b>{name}</b><a href={other[0]}>{other[1]}</a></p>{steps.length > 0 && <nav className="steps" aria-label="학습 단계">{steps.map(([id, name]) => <a key={id} href={`#/${topic}/${id}`} aria-current={id === step ? 'step' : undefined}>{name}</a>)}</nav>}</>
}

export function RouteStep({ topic, title, intro, note, trail, done, said, go, restart, started }: { topic: Topic; title: string; intro: string; note?: string; trail: ReactNode; done: boolean; said: Said; go: (id: string) => void; restart: () => void; started: boolean }) {
  return <div className="stack">
    <h1 className="h2">{title}</h1>
    <p>{intro}</p>
    <p className={said.ok ? 'say' : 'say bad'} role="status">{said.text}</p>
    <h2 className="h3">지나온 길</h2>
    <ol className="trail">{trail}</ol>
    {note && <p className="small soft">{note}</p>}
    {done ? <a className="fill" href={`#/${topic.id}/terms`}>용어 익히기</a> : <details><summary>목록에서 고르기</summary><div className="picks">{topic.structures.map(s => <button key={s.id} onClick={() => go(s.id)}>{s.ko}</button>)}</div></details>}
    {started && <p><button onClick={restart}>처음부터 다시</button></p>}
  </div>
}

const speak = (text: string) => { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u) }
export function TermCard({ s, children }: { s: Structure; children?: ReactNode }) {
  return <article className="term stack" aria-live="polite">
    <div><h2 className="h3">{s.ko}</h2><p className="en" lang="en">{s.en}</p></div>
    <p>{s.parts}</p><p>{s.desc}</p>
    {'speechSynthesis' in window && <button onClick={() => speak(s.en)}>영어 발음 듣기</button>}{children && <p>{children}</p>}
  </article>
}
export function TermStep({ topic, id, pick }: { topic: Topic; id: string; pick: (id: string) => void }) {
  const s = structureOf(topic, id)
  return <div className="stack">
    <h1 className="h2">이름과 뜻을 함께 익히세요</h1>
    <p>그림이나 목록에서 구조를 누르세요.</p>
    <TermCard s={s} />
    <div className="picks" role="group" aria-label="구조 목록">{topic.structures.map(x => <button key={x.id} aria-pressed={x.id === id} onClick={() => pick(x.id)}>{x.ko}</button>)}</div>
  </div>
}

export function ExplainStep({ topic, ask, points, model }: { topic: Topic; ask: string; points: string[]; model: string }) {
  const key = `${topic.id}:explain`, [text, setText] = useState(() => load(key, '')), [kept, setKept] = useState(true)
  return <div className="stack">
    <h1 className="h2">친구에게 말하듯 설명해 보세요</h1>
    <p id="ask">{ask} 그림을 움직이며 써도 좋습니다.</p>
    <textarea aria-label="내 설명" aria-describedby="ask" value={text} onChange={e => { setText(e.target.value); setKept(save(key, e.target.value)) }} />
    <p className="small soft">{kept ? '쓰는 대로 이 기기에만 저장됩니다.' : '이 브라우저에서는 저장할 수 없습니다. 창을 닫으면 글이 사라집니다.'}</p>
    <details className="stack"><summary>다 썼으면 핵심 항목과 비교하기</summary>
      <p>내 설명에 들어 있는 항목을 표시하세요.</p>
      <div className="tick">{points.map(p => <label key={p}><input type="checkbox" />{p}</label>)}</div>
      <h2 className="h3">이렇게 설명할 수도 있습니다</h2><p>{model}</p>
    </details>
  </div>
}

export function CheckStep({ questions, show }: { questions: Question[]; show: (q: Question) => void }) {
  const [picked, setPicked] = useState<Record<string, number>>({})
  return <div>
    <div className="stack"><h1 className="h2">그림을 떠올리며 확인하세요</h1><p>헷갈리면 그림에서 그 순간을 다시 볼 수 있습니다. 점수는 매기지 않습니다.</p></div>
    {questions.map(q => {
      const p = picked[q.id], done = p !== undefined
      return <section className="question" key={q.id} aria-labelledby={q.id}>
        <h2 className="h3" id={q.id}>{q.text}</h2>
        <div className="opts">{q.options.map((o, i) => <button key={o} aria-pressed={p === i} className={done && i === q.answer ? 'right' : p === i ? 'miss' : undefined} onClick={() => setPicked({ ...picked, [q.id]: i })}>{o}{done && i === q.answer ? ' (맞는 답)' : p === i ? ' (고른 답)' : ''}</button>)}</div>
        <div role="status">{done && <p>{p === q.answer ? '맞습니다. ' : '다시 생각해 보세요. '}{q.why}</p>}</div>
        {done && <p><button onClick={() => show(q)}>그림에서 보기</button></p>}
      </section>
    })}
  </div>
}
