// 이름표 문제의 설명 쪽 화면. 그림 쪽은 각 장면이 useLabelQuiz의 scene 값을 그대로 받는다
import { useState } from 'react'
import type { Structure } from '../lib/topics'
import { answer, choose, left, numberOf, start, tagText, type Mode } from './labels'

export function useLabelQuiz(order: readonly string[], find: (id: string) => Structure) {
  const [q, setQ] = useState(() => start('name', order))
  const tap = (id: string) => setQ(old => old.mode === 'name' ? choose(old, id) : answer(old, id, find))
  return {
    q, tap, say: (id: string) => setQ(old => answer(old, id, find)), begin: (mode: Mode, round?: string[]) => setQ(start(mode, order, round)),
    /** 자리 찾기에서는 정답 자리를 노랗게 알려 주면 안 된다 */
    scene: { labels: true, tag: (id: string) => tagText(q, id, find), current: q.mode === 'name' ? q.now : undefined, onPick: tap },
  }
}
export type LabelQuiz = ReturnType<typeof useLabelQuiz>

const MODES: [Mode, string][] = [['name', '이름 붙이기'], ['find', '자리 찾기']]
export function LabelStep({ quiz, find }: { quiz: LabelQuiz; find: (id: string) => Structure }) {
  const { q, tap, say, begin } = quiz, rest = left(q), total = q.round.length
  return <div className="stack">
    <h1 className="h2">{q.mode === 'name' ? '빈 이름표에 이름을 붙이세요' : '이름에 맞는 자리를 찾으세요'}</h1>
    {q.now && <p className="ask">{q.mode === 'name' ? `${numberOf(q, q.now)}번은 무엇일까요?` : `${find(q.now).ko}, 어디에 있을까요?`} <span className="small soft">{total - rest.length} / {total}</span></p>}
    <p className={q.ok ? 'say' : 'say bad'} role="status">{q.text}</p>
    {q.now ? <>
      {q.mode === 'name' && <div className="picks" role="group" aria-label="이름 고르기">{q.tray.filter(id => rest.includes(id)).map(id => <button key={id} onClick={() => say(id)}>{find(id).ko}</button>)}</div>}
      <details open={q.mode === 'find'}><summary>번호로 고르기</summary><div className="picks" role="group" aria-label="번호 고르기">{q.order.filter(id => rest.includes(id)).map(id => <button key={id} aria-pressed={q.mode === 'name' ? id === q.now : undefined} onClick={() => tap(id)}>{numberOf(q, id)}번</button>)}</div></details>
    </> : <div className="stack">
      <h2 className="h3">이름표를 모두 채웠습니다</h2>
      {q.missed.length ? <><p>다시 볼 이름: {q.missed.map(id => find(id).ko).join(', ')}</p><p><button className="fill" onClick={() => begin(q.mode, q.missed)}>틀린 {q.missed.length}개만 다시</button></p></> : <p>한 번도 틀리지 않았습니다.</p>}
      <p><button onClick={() => begin(q.mode)}>처음부터 다시</button></p>
    </div>}
    <h2 className="h3">문제 방식</h2>
    <div className="picks" role="group" aria-label="문제 방식">{MODES.map(([id, name]) => <button key={id} aria-pressed={q.mode === id} onClick={() => begin(id)}>{name}</button>)}</div>
  </div>
}
