import { atlas } from '../body/data'
import { skills } from '../practice/skills'
import { topics, type Topic } from '../lib/topics'

const List = ({ title, items }: { title: string; items: string[] }) => <section><h2>{title}</h2><ul className="plain">{items.map(x => <li key={x}>{x}</li>)}</ul></section>
export function TopicPage({ t }: { t: Topic }) {
  return <main className="page">
    <h1 className="h2">{t.ko}</h1><p>{t.line}</p>
    <p className="notice" style={{ marginTop: 'var(--s4)' }}>{t.stage === 'ready' || t.id === 'arm-iv' ? <a href={t.id === 'arm-iv' ? '#/iv/arm' : `#/${t.id}/see`}>움직이는 그림으로 배우기</a> : '움직이는 그림은 제작 중입니다. 먼저 정리한 자료를 볼 수 있습니다.'} 남은 검수: {t.review.needs}</p>
    <section><h2>구조</h2><dl className="defs">{t.structures.map(s => <div key={s.id}><dt>{s.ko}<span lang="en">{s.en}</span></dt><dd>{s.desc} <span className="soft">{s.parts}</span></dd></div>)}</dl></section>
    <section><h2>움직임</h2><dl className="defs">{t.motion.map(m => <div key={m.id}><dt>{m.ko}</dt><dd>{m.desc}</dd></div>)}</dl></section>
    <List title="자주 하는 오해" items={t.mistakes} />
    <section><h2>출처</h2><ul className="plain">{t.sources.map(s => <li key={s.url}><a href={s.url}>{s.title}</a></li>)}</ul></section>
  </main>
}

export function Sources() {
  return <main className="page"><h1 className="h2">출처와 검수 상태</h1>
    <p>모든 의학 내용은 공개 교재로 확인한 초안이며, 아직 전문가 검수를 받지 않았습니다. 진단이나 처치의 근거로 쓰지 마세요.</p>
    {[atlas, ...topics, ...skills].map(t => <section key={t.id}><h2>{t.ko}</h2><ul className="plain">
      {t.sources.map(s => <li key={s.url}><a href={s.url}>{s.title}</a></li>)}<li>단순화한 점: {t.visual.simplified.join('. ')}.</li><li>남은 검수: {t.review.needs}</li></ul></section>)}
  </main>
}
