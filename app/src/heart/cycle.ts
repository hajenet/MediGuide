// 한 박동을 시간의 순수 함수로 나타낸다. 단위는 초. 근거: resources/heart.json의 출처(OpenStax 19.3).
import { heart } from '../lib/topics'

export const BEAT = 0.8
const spans = [['atrial-systole', 0, 0.10], ['isovolumetric-contraction', 0.10, 0.15], ['ejection', 0.15, 0.37], ['isovolumetric-relaxation', 0.37, 0.44], ['filling', 0.44, BEAT]] as const
export const PHASES = spans.map(([id, start, end]) => ({ id, start, end, ...pick(id) }))
function pick(id: string) { const m = heart.motion.find(m => m.id === id)!; return { ko: m.ko, desc: m.desc } }

export const wrap = (t: number) => ((t % BEAT) + BEAT) % BEAT
export const ramp = (x: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
export const phaseAt = (time: number) => { const t = wrap(time); return PHASES.find(p => t >= p.start && t < p.end) ?? PHASES[0] }

const EDV = 130, SV = 70, KICK = 0.25
function volumeAt(t: number) {
  if (t < 0.10) return EDV - SV * KICK * (1 - ramp(t, 0, 0.10))
  if (t < 0.15) return EDV
  if (t < 0.37) return EDV - SV * ramp(t, 0.15, 0.37)
  if (t < 0.44) return EDV - SV
  const u = (t - 0.44) / (BEAT - 0.44)
  return EDV - SV + SV * (1 - KICK) * (1 - (1 - u) ** 3)
}

/** av/sl: 방실판막·반달판막이 열린 정도, squeeze: 심실이 줄어든 정도, atrium: 심방 크기, tension: 심실 근육의 긴장 */
export function beat(time: number) {
  const t = wrap(time), volume = volumeAt(t)
  const av = t < 0.10 ? 1 - ramp(t, 0.075, 0.099) : t < 0.44 ? 0 : ramp(t, 0.44, 0.48)
  const sl = t <= 0.15 || t >= 0.37 ? 0 : Math.min(ramp(t, 0.15, 0.175), 1 - ramp(t, 0.345, 0.37))
  const contract = ramp(t, 0, 0.08) - ramp(t, 0.11, 0.2), stored = ramp(t, 0.14, 0.43) - ramp(t, 0.45, 0.62)
  return { volume, av, sl, squeeze: (EDV - volume) / SV, atrium: 1 - 0.15 * contract + 0.07 * stored, tension: ramp(t, 0.09, 0.15) - ramp(t, 0.36, 0.45) }
}
export type Beat = ReturnType<typeof beat>

const waves = [[0, 0.018, 0.14], [0.078, 0.007, -0.10], [0.1, 0.0085, 1], [0.121, 0.008, -0.24], [0.35, 0.034, 0.27]] as const
export function ecg(time: number) {
  const t = wrap(time)
  let y = 0
  for (const [c, w, h] of waves) for (const k of [-BEAT, 0, BEAT]) y += h * Math.exp(-(((t - c + k) / w) ** 2) / 2)
  return y
}
