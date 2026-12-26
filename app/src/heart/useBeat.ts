import { useEffect, useState } from 'react'
import { wrap } from './cycle'

export const SPEEDS = [[1, '1배'], [0.5, '1/2'], [0.25, '1/4'], [0.125, '1/8']] as const
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export function useBeat(startSpeed = 0.25) {
  const [time, setTime] = useState(0.27), [playing, setPlaying] = useState(() => !still()), [speed, setSpeed] = useState(startSpeed)
  useEffect(() => {
    if (!playing) return
    let last = performance.now(), id = requestAnimationFrame(function tick(now) {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now
      setTime(t => wrap(t + dt * speed)); id = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(id)
  }, [playing, speed])
  return { time, playing, setPlaying, speed, setSpeed, seek: (t: number) => { setPlaying(false); setTime(wrap(t)) } }
}
export type Clock = ReturnType<typeof useBeat>
