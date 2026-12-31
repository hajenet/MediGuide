// 무대의 그림을 두 손가락이나 버튼으로 확대하고, 끌어서 옮긴다
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { MAX, WHOLE, pan, zoomAt } from '../lib/zoom'

const STEP = 1.6, DRAG = 8
export function Zoom({ children }: { children: ReactNode }) {
  const [view, setView] = useState(WHOLE), box = useRef<HTMLDivElement>(null), fingers = useRef(new Map<number, { x: number; y: number }>()), moved = useRef(0)
  const size = () => ({ w: box.current!.clientWidth, h: box.current!.clientHeight })
  const by = (r: number) => { const s = size(); setView(v => zoomAt(v, v.k * r, s.w / 2, s.h / 2, s)) }
  useEffect(() => {
    const el = box.current!
    // 두 손가락은 화면 스크롤이 아니라 확대에 쓴다
    const two = (e: TouchEvent) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }
    const wheel = (e: WheelEvent) => { if (!e.ctrlKey) return; e.preventDefault(); const r = el.getBoundingClientRect(); setView(v => zoomAt(v, v.k * Math.exp(-e.deltaY / 200), e.clientX - r.left, e.clientY - r.top, { w: el.clientWidth, h: el.clientHeight })) }
    el.addEventListener('touchstart', two, { passive: false }); el.addEventListener('touchmove', two, { passive: false }); el.addEventListener('wheel', wheel, { passive: false })
    return () => { el.removeEventListener('touchstart', two); el.removeEventListener('touchmove', two); el.removeEventListener('wheel', wheel) }
  }, [])
  const down = (e: PointerEvent) => { if (!fingers.current.size) moved.current = 0; fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY }) }
  const move = (e: PointerEvent) => {
    const all = fingers.current, was = all.get(e.pointerId); if (!was) return
    const now = { x: e.clientX, y: e.clientY }, other = [...all].find(([id]) => id !== e.pointerId)?.[1]; all.set(e.pointerId, now)
    moved.current += Math.hypot(now.x - was.x, now.y - was.y)
    const s = size(), r = box.current!.getBoundingClientRect()
    if (other) { const a = Math.hypot(was.x - other.x, was.y - other.y), b = Math.hypot(now.x - other.x, now.y - other.y); if (a > 10) setView(v => pan(zoomAt(v, v.k * b / a, (now.x + other.x) / 2 - r.left, (now.y + other.y) / 2 - r.top, s), (now.x - was.x) / 2, (now.y - was.y) / 2, s)) }
    else if (moved.current > DRAG) setView(v => v.k > 1 ? pan(v, now.x - was.x, now.y - was.y, s) : v)
  }
  const up = (e: PointerEvent) => { fingers.current.delete(e.pointerId) }
  // 끌고 난 뒤의 눌림은 장기를 고른 것으로 치지 않는다
  const click = (e: MouseEvent) => { if (e.detail && moved.current > DRAG) e.stopPropagation(); moved.current = 0 }
  const keys = (e: KeyboardEvent) => { const d = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[e.key]; if (d && view.k > 1) { e.preventDefault(); setView(v => pan(v, d[0], d[1], size())) } }
  return <div className={view.k > 1 ? 'art zoomed' : 'art'} ref={box} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
    <div className="view" onClickCapture={click} style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}>{children}</div>
    <div className="zoom" role="group" aria-label="그림 크기" onKeyDown={keys} onPointerDown={e => e.stopPropagation()}>
      {view.k > 1 && <button className="whole" onClick={() => setView(WHOLE)}>전체</button>}
      <button aria-label="확대" disabled={view.k >= MAX} onClick={() => by(STEP)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></button>
      <button aria-label="축소" disabled={view.k <= 1} onClick={() => by(1 / STEP)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg></button>
    </div>
  </div>
}
