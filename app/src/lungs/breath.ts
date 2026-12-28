// 한 호흡을 시간의 순수 함수로 나타낸다. 단위는 초. 근거: resources/lungs.json의 출처(OpenStax 22.3).
import { ramp, wrapTo, type Phase } from '../lib/clock'
import { lungs } from '../lib/topics'

export const BREATH = 4, TIDAL = 500
const spans = [['inspiration', 0, 1.5], ['end-inspiration', 1.5, 1.8], ['expiration', 1.8, 3.4], ['end-expiration', 3.4, BREATH]] as const
export const PHASES: Phase[] = spans.map(([id, start, end]) => { const m = lungs.motion.find(m => m.id === id)!; return { id, start, end, ko: m.ko, desc: m.desc } })
export const wrap = (t: number) => wrapTo(t, BREATH)
export const phaseAt = (time: number) => { const t = wrap(time); return PHASES.find(p => t >= p.start && t < p.end) ?? PHASES[0] }

/** 폐가 커진 정도 0~1. 날숨은 처음에 빠르고 끝으로 갈수록 느리다 */
function fillAt(t: number) {
  if (t < 1.8) return ramp(t, 0, 1.5)
  if (t >= 3.4) return 0
  return 1 - ramp(1 - (1 - (t - 1.8) / 1.6) ** 1.5, 0, 1)
}
/** fill: 폐가 커진 정도, volume: 들어온 공기(mL), flow: 공기의 방향과 빠르기(들숨 +), alveolar: 대기압과 비교한 폐포압의 방향 */
export function breath(time: number) {
  const t = wrap(time), d = 1e-4, id = phaseAt(t).id, fill = fillAt(t)
  const flow = id === 'inspiration' || id === 'expiration' ? (fillAt(Math.min(BREATH, t + d)) - fillAt(Math.max(0, t - d))) / (2 * d) : 0
  return { fill, volume: fill * TIDAL, flow, alveolar: flow ? -flow : 0 }
}
export type Breath = ReturnType<typeof breath>
export const pressureWord = (b: Breath) => Math.abs(b.alveolar) < 0.02 ? '대기압과 같음' : b.alveolar < 0 ? '대기압보다 낮음' : '대기압보다 높음'
