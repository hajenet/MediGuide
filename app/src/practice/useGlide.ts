import { useEffect, useRef, useState } from 'react'

/** 목표값까지 부드럽게 옮겨 간다. 움직임 줄이기를 켠 사람에게는 바로 바뀐다 */
export function useGlide(target: number, seconds = 0.7) {
  const [value, setValue] = useState(target), now = useRef(target)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { now.current = target; setValue(target); return }
    const from = now.current, began = performance.now()
    let id = requestAnimationFrame(function tick(at) {
      const u = Math.min(1, Math.max(0, at - began) / 1000 / seconds), v = from + (target - from) * u * u * (3 - 2 * u)
      now.current = v; setValue(v); if (u < 1) id = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(id)
  }, [target, seconds])
  return value
}
