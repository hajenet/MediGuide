import { useState } from 'react'
import { beat, phaseAt, PHASES } from '../heart/cycle'
import { explainModel, explainPoints, questions } from '../heart/lesson'
import { ROUTE } from '../heart/route'
import type { Clock } from '../heart/useBeat'
import { load, save } from '../lib/store'
import { heart, structure } from '../lib/topics'

export function SeeStep({ clock }: { clock: Clock }) {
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

export function RouteStep({ at, said, go, restart }: { at: number; said: { ok: boolean; text: string }; go: (id: string) => void; restart: () => void }) {
  const done = at === ROUTE.length - 1
  return <div className="stack">
    <h1 className="h2">피 한 방울이 되어 심장을 지나 보세요</h1>
    <p>노란 방울이 지금 위치입니다. 다음에 갈 곳을 그림에서 누르세요.</p>
    <p className={said.ok ? 'say' : 'say bad'} role="status">{said.text}</p>
    <h2 className="h3">지나온 길</h2>
    <ol className="trail">{ROUTE.slice(0, at + 1).map(s => <li key={s.id} className={s.oxygen ? 'high' : 'low'}>{structure(s.id).ko}</li>)}</ol>
    <p className="small soft">파란 글자는 산소가 적은 피, 빨간 글자는 산소가 많은 피가 지나는 곳입니다.</p>
    {done ? <a className="fill" href="#/heart/terms">용어 익히기</a> : <details><summary>목록에서 고르기</summary><div className="picks">{heart.structures.map(s => <button key={s.id} onClick={() => go(s.id)}>{s.ko}</button>)}</div></details>}
    {at > 0 && <p><button onClick={restart}>처음부터 다시</button></p>}
  </div>
}

const speak = (text: string) => { const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u) }
export function TermStep({ id, pick }: { id: string; pick: (id: string) => void }) {
  const s = structure(id)
  return <div className="stack">
    <h1 className="h2">이름과 뜻을 함께 익히세요</h1>
    <p>그림이나 목록에서 구조를 누르세요.</p>
    <article className="term stack" aria-live="polite">
      <div><h2 className="h3">{s.ko}</h2><p className="en" lang="en">{s.en}</p></div>
      <p>{s.parts}</p><p>{s.desc}</p>
      {'speechSynthesis' in window && <button onClick={() => speak(s.en)}>영어 발음 듣기</button>}
    </article>
    <div className="picks" role="group" aria-label="구조 목록">{heart.structures.map(x => <button key={x.id} aria-pressed={x.id === id} onClick={() => pick(x.id)}>{x.ko}</button>)}</div>
  </div>
}

export function ExplainStep() {
  const [text, setText] = useState(() => load('heart:explain', '')), [kept, setKept] = useState(true)
  return <div className="stack">
    <h1 className="h2">친구에게 말하듯 설명해 보세요</h1>
    <p id="ask">위대정맥으로 들어온 피가 대동맥으로 나갈 때까지 어디를 지나고, 판막은 언제 여닫히나요? 그림을 움직이며 써도 좋습니다.</p>
    <textarea aria-label="내 설명" aria-describedby="ask" value={text} onChange={e => { setText(e.target.value); setKept(save('heart:explain', e.target.value)) }} />
    <p className="small soft">{kept ? '쓰는 대로 이 기기에만 저장됩니다.' : '이 브라우저에서는 저장할 수 없습니다. 창을 닫으면 글이 사라집니다.'}</p>
    <details className="stack"><summary>다 썼으면 핵심 항목과 비교하기</summary>
      <p>내 설명에 들어 있는 항목을 표시하세요.</p>
      <div className="tick">{explainPoints.map(p => <label key={p}><input type="checkbox" />{p}</label>)}</div>
      <h2 className="h3">이렇게 설명할 수도 있습니다</h2><p>{explainModel}</p>
    </details>
  </div>
}

export function CheckStep({ seek }: { seek: (t: number) => void }) {
  const [picked, setPicked] = useState<Record<string, number>>({})
  return <div>
    <div className="stack"><h1 className="h2">그림을 떠올리며 확인하세요</h1><p>헷갈리면 그림에서 그 순간을 다시 볼 수 있습니다. 점수는 매기지 않습니다.</p></div>
    {questions.map(q => {
      const p = picked[q.id], done = p !== undefined
      return <section className="question" key={q.id} aria-labelledby={q.id}>
        <h2 className="h3" id={q.id}>{q.text}</h2>
        <div className="opts">{q.options.map((o, i) => <button key={o} aria-pressed={p === i} className={done && i === q.answer ? 'right' : p === i ? 'miss' : undefined} onClick={() => setPicked({ ...picked, [q.id]: i })}>{o}{done && i === q.answer ? ' (맞는 답)' : p === i ? ' (고른 답)' : ''}</button>)}</div>
        <div role="status">{done && <p>{p === q.answer ? '맞습니다. ' : '다시 생각해 보세요. '}{q.why}</p>}</div>
        {done && <p><button onClick={() => seek(q.time)}>그림에서 보기</button></p>}
      </section>
    })}
  </div>
}
