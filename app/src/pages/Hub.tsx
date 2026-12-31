// 고르는 화면: 홈, 장기 배우기, 이름표 문제. 그림은 멈춰 두고, 들어가면 움직인다
import type { ReactNode } from 'react'
import { BodyScene } from '../body/BodyScene'
import { ORDER, atlas } from '../body/data'
import { HeartScene } from '../heart/HeartScene'
import { TAGS as HEART } from '../heart/spots'
import { STEPS } from '../lesson/types'
import { load } from '../lib/store'
import { heart, lungs, topics } from '../lib/topics'
import { ChestScene } from '../lungs/ChestScene'
import { TAGS as LUNGS } from '../lungs/route'
import { BpScene } from '../practice/BpScene'
import { ivAt } from '../practice/iv'
import { IvScene } from '../practice/IvScene'
import { SHOTS } from '../practice/shots'
import { ShotScene } from '../practice/ShotScene'
import { skills } from '../practice/skills'
import { Draft } from './Practice'

const numbers = (order: readonly string[]) => ({ labels: true, tag: (id: string) => String(order.indexOf(id) + 1) })
type Place = { href: string; name: string; about: string; art: ReactNode }
const BODY: Place = { href: '#/body/see', name: '인체해부도', about: '장기 22개의 자리와 이름을 봅니다.', art: <BodyScene time={0.75} layer="front" /> }
const QUIZ: Place = { href: '#/quiz', name: '이름표 문제', about: '번호만 있는 그림에 이름을 붙입니다.', art: <BodyScene time={0.75} layer="front" {...numbers(ORDER)} /> }
const LEARN: Place[] = [{ href: '#/heart/see', name: heart.ko, about: heart.line, art: <HeartScene time={0.27} /> }, { href: '#/lungs/see', name: lungs.ko, about: lungs.line, art: <ChestScene time={1.2} /> }]
const PRACTICE: Place[] = [
  { href: '#/iv/arm', name: '정맥주사', about: '팔에서 정맥을 찾고, 안 되면 발에서 찾고, 직접 찔러 봅니다.', art: <IvScene s={ivAt(9.8)} inset={false} /> },
  { href: '#/bp/see', name: skills[1].ko, about: skills[1].line, art: <BpScene time={18.1} /> },
  { href: '#/shot/see', name: skills[0].ko, about: skills[0].line, art: <ShotScene shot={SHOTS[1]} time={3.4} /> },
]
const QUIZZES: Place[] = [
  { ...QUIZ, href: '#/body/label', name: '몸 전체', about: `이름표 ${ORDER.length}개` },
  { href: '#/heart/label', name: heart.ko, about: `이름표 ${HEART.length}개`, art: <HeartScene time={0.27} {...numbers(HEART)} /> },
  { href: '#/lungs/label', name: lungs.ko, about: `이름표 ${LUNGS.length}개`, art: <ChestScene time={1.2} {...numbers(LUNGS)} /> },
]
const Tiles = ({ places }: { places: Place[] }) => <ul className="tiles">{places.map(p => <li key={p.href}><a href={p.href}><span className="art" aria-hidden="true">{p.art}</span><b>{p.name}</b><span className="about">{p.about}</span></a></li>)}</ul>

/** 마지막에 배운 주제와 단계. 첫 판이 남긴 심장 기록도 읽는다 */
function lastLesson() {
  const [id, at] = load<[string, string]>('last', ['heart', load('heart:step', '')]), topic = topics.find(t => t.id === id && t.stage === 'ready'), step = STEPS.find(([s]) => s === at)
  return topic && step && { topic, step }
}
export function Home() {
  const last = lastLesson()
  return <main className="page hub"><h1 className="h2">무엇을 배울까요?</h1>
    <Tiles places={[BODY, QUIZ, ...LEARN, ...PRACTICE.slice(0, 2)]} />
    <p className="next">{last && <a className="fill" href={`#/${last.topic.id}/${last.step[0]}`}>{last.topic.ko} 이어서 배우기: {last.step[1]}</a>}<a href="#/learn">간, 뇌, 뼈 등 다른 장기 보기</a></p>
  </main>
}
export function Learn() {
  return <main className="page hub"><h1 className="h2">장기 배우기</h1>
    <Tiles places={LEARN} />
    <section aria-labelledby="soon"><h2 id="soon">움직이는 그림 제작 중</h2><p>정리한 자료를 먼저 볼 수 있습니다.</p>
      <ul className="topics">{topics.filter(t => t.stage !== 'ready' && t.id !== 'arm-iv').map(t => <li key={t.id}><a href={`#/topic/${t.id}`}><b>{t.ko}</b><span className="about">{t.line}</span><span className="ready">자료 보기</span></a></li>)}</ul>
    </section>
  </main>
}
export function Practices() {
  return <main className="page hub"><h1 className="h2">간호 실습</h1><p>실습에서 자주 하는 술기를 몸속 단면과 함께 봅니다.</p><Tiles places={PRACTICE} />
    <section aria-labelledby="more"><h2 id="more">다음에 만들 실습</h2><p>유치도뇨, 위관영양, 흡인, 산소요법, 심폐소생술.</p></section>
    <section><Draft /></section></main>
}
export function Quizzes() {
  return <main className="page hub"><h1 className="h2">이름표 문제</h1><p>번호만 있는 그림에 이름을 붙입니다. 어떤 그림으로 풀까요?</p><Tiles places={QUIZZES} /><p className="next"><a href={BODY.href}>{atlas.ko}에서 이름 먼저 익히기</a></p></main>
}
