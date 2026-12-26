import { HeartScene } from '../heart/HeartScene'
import { useBeat } from '../heart/useBeat'
import { load } from '../lib/store'
import { topics, type Topic } from '../lib/topics'
import { STEPS } from './Heart'

export function Home() {
  const clock = useBeat(0.5), last = STEPS.find(([id]) => id === load<string>('heart:step', ''))
  return <main>
    <section className="hero">
      <div className="words"><h1>움직이는 몸을 보고 내 말로 설명하기</h1><p>심장이 뛰고 피가 흐르는 순간을 멈추고 되감으며 배웁니다.</p>
        <a className="fill" href={`#/heart/${last ? last[0] : 'see'}`}>{last ? `심장 이어서 배우기: ${last[1]}` : '심장부터 배우기'}</a><button className="quiet" onClick={() => clock.setPlaying(!clock.playing)}>{clock.playing ? '그림 멈추기' : '그림 움직이기'}</button></div>
      <div className="art"><HeartScene time={clock.time} /></div>
    </section>
    <section className="page" aria-labelledby="list"><h2 id="list">배울 주제</h2>
      <ul className="topics">{topics.map(t => <li key={t.id}><a href={t.stage === 'ready' ? '#/heart/see' : `#/topic/${t.id}`}><b>{t.ko}</b><span className="about">{t.line}</span><span className={t.stage === 'ready' ? 'ready' : 'soft'}>{t.stage === 'ready' ? '배울 수 있음' : '그림 제작 중'}</span></a></li>)}</ul>
    </section>
  </main>
}

const List = ({ title, items }: { title: string; items: string[] }) => <section><h2>{title}</h2><ul className="plain">{items.map(x => <li key={x}>{x}</li>)}</ul></section>
export function TopicPage({ t }: { t: Topic }) {
  return <main className="page">
    <h1 className="h2">{t.ko}</h1><p>{t.line}</p>
    <p className="notice" style={{ marginTop: 'var(--s4)' }}>움직이는 그림은 제작 중입니다. 먼저 정리한 자료를 볼 수 있습니다. 남은 검수: {t.review.needs}</p>
    <section><h2>구조</h2><dl className="defs">{t.structures.map(s => <div key={s.id}><dt>{s.ko}<span lang="en">{s.en}</span></dt><dd>{s.desc} <span className="soft">{s.parts}</span></dd></div>)}</dl></section>
    <section><h2>움직임</h2><dl className="defs">{t.motion.map(m => <div key={m.id}><dt>{m.ko}</dt><dd>{m.desc}</dd></div>)}</dl></section>
    <List title="자주 하는 오해" items={t.mistakes} />
    <section><h2>출처</h2><ul className="plain">{t.sources.map(s => <li key={s.url}><a href={s.url}>{s.title}</a></li>)}</ul></section>
  </main>
}

export function Sources() {
  return <main className="page"><h1 className="h2">출처와 검수 상태</h1>
    <p>모든 의학 내용은 공개 교재로 확인한 초안이며, 아직 전문가 검수를 받지 않았습니다. 진단이나 처치의 근거로 쓰지 마세요.</p>
    {topics.map(t => <section key={t.id}><h2>{t.ko}</h2><ul className="plain">
      {t.sources.map(s => <li key={s.url}><a href={s.url}>{s.title}</a></li>)}<li>단순화한 점: {t.visual.simplified.join('. ')}.</li><li>남은 검수: {t.review.needs}</li></ul></section>)}
  </main>
}
