// 되풀이되는 움직임(박동, 호흡)의 시계. 멈춤, 속도, 시간 이동을 맡는다. 단위는 초.
import { useEffect, useState } from 'react'

export const wrapTo = (t: number, period: number) => ((t % period) + period) % period
export const ramp = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
export type Speed = readonly [number, string]
export const SPEEDS: readonly Speed[] = [[1, '1배'], [0.5, '1/2'], [0.25, '1/4'], [0.125, '1/8']]
export type Phase = { id: string; ko: string; desc: string; start: number; end: number }

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export function useClock(period: number, start: number, startSpeed: number) {
  const [time, setTime] = useState(start), [playing, setPlaying] = useState(() => !still()), [speed, setSpeed] = useState(startSpeed)
  useEffect(() => {
    if (!playing) return
    let last = performance.now(), id = requestAnimationFrame(function tick(now) {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now
      setTime(t => wrapTo(t + dt * speed, period)); id = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(id)
  }, [playing, speed, period])
  return { time, playing, setPlaying, speed, setSpeed, seek: (t: number) => { setPlaying(false); setTime(wrapTo(t, period)) } }
}
export type Clock = ReturnType<typeof useClock>
