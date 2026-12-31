import '@fontsource/gothic-a1/400.css'
import '@fontsource/gothic-a1/600.css'
import '@fontsource/gothic-a1/800.css'
import './tokens.css'
import './style.css'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { topics } from './lib/topics'
import { STEPS } from './lesson/types'
import { Body, BODY_STEPS } from './pages/Body'
import { Heart } from './pages/Heart'
import { Lungs } from './pages/Lungs'
import { Home, Learn, Practices, Quizzes } from './pages/Hub'
import { Menu } from './pages/Menu'
import { Bp, IV_STEPS, Iv, Shot } from './pages/Practice'
import { Sources, TopicPage } from './pages/Others'

const read = () => location.hash.replace(/^#\/?/, '').split('/')
function App() {
  const [[page, arg], setPath] = useState(read)
  useEffect(() => {
    const on = () => setPath(old => { const next = read(); if (next[0] !== old[0] || next[1] !== old[1]) scrollTo(0, 0); return next })
    addEventListener('hashchange', on); return () => removeEventListener('hashchange', on)
  }, [])
  const step = STEPS.find(([id]) => id === (arg || 'see')), bodyStep = BODY_STEPS.find(([id]) => id === (arg || 'see')), ivStep = IV_STEPS.find(([id]) => id === (arg || 'arm')), topic = topics.find(t => t.id === arg)
  const body = !page ? <Home /> : page === 'heart' && step ? <Heart step={step[0]} /> : page === 'lungs' && step ? <Lungs step={step[0]} /> : page === 'body' && bodyStep ? <Body step={bodyStep[0]} /> : page === 'topic' && topic ? <TopicPage t={topic} /> : page === 'iv' && ivStep ? <Iv step={ivStep[0]} /> : page === 'shot' ? <Shot /> : page === 'bp' ? <Bp /> : page === 'practice' ? <Practices /> : page === 'learn' ? <Learn /> : page === 'quiz' ? <Quizzes /> : page === 'sources' ? <Sources />
    : <main className="page stack"><h1 className="h2">없는 화면입니다</h1><p>주소가 바뀌었거나 잘못 입력되었습니다.</p><a className="fill" href="#/">홈으로 가기</a></main>
  return <><header className="bar"><a className="name" href="#/">MediGuide</a><Menu page={page} arg={arg} /><a href="#/sources">출처와 검수 상태</a></header>{body}</>
}
createRoot(document.getElementById('root')!).render(<App />)
