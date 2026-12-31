import { H, W, type Dial } from '../lesson/Controls'
import { PERIOD, PHASES, depthOf, ivAt, phaseAt, VEIN } from './iv'
import { BP_PERIOD, BP_PHASES, bpPhase, cuffAt, soundAt, PEAK } from './pressure'
import { SHOT_PERIOD, shotAt, type Shot } from './shots'
import type { Phase } from '../lib/clock'

const line = (period: number, f: (t: number) => number, n = 300) => 'M' + Array.from({ length: n + 1 }, (_, i) => `${(i / n * W).toFixed(1)} ${(12 + f(Math.min(period - 1e-6, i / n * period)) * (H - 26)).toFixed(1)}`).join('L')
const speeds = [[1, '1배'], [0.5, '1/2'], [2, '2배']] as const
/** 선이 내려갈수록 바늘이 깊다 */
export const ivDial: Dial = { name: '찌르는 순서 조절기', from: 0, period: PERIOD, step: 0.05, phases: PHASES, phaseAt, trace: line(PERIOD, t => { const s = ivAt(t); return s.out > 0 ? 0.7 * (1 - s.out) : depthOf(s.angle, s.len) / VEIN.bottom * 1.3 }), shown: t => t, speeds }
/** 선은 커프 압력이고, 소리가 나는 동안 톱니가 생긴다 */
export const bpDial: Dial = { name: '혈압 재기 조절기', from: 0, period: BP_PERIOD, step: 0.05, phases: BP_PHASES, phaseAt: bpPhase, trace: line(BP_PERIOD, t => 1 - cuffAt(t) / PEAK - (soundAt(t) ? 0.14 : 0), 720), shown: t => t, speeds }
const SHOT: Phase[] = [{ id: 'in', ko: '찌르기', desc: '', start: 0, end: 2.2 }, { id: 'push', ko: '약 넣기', desc: '', start: 2.2, end: 4.2 }, { id: 'out', ko: '빼기', desc: '', start: 4.2, end: SHOT_PERIOD }]
export const shotDial = (s: Shot): Dial => ({ name: '주사 순간 조절기', from: 0, period: SHOT_PERIOD, step: 0.02, phases: SHOT, phaseAt: t => SHOT.find(p => t < p.end) ?? SHOT[2], trace: line(SHOT_PERIOD, t => shotAt(s, t).len * Math.sin(s.angle * Math.PI / 180) / 400), shown: t => t, speeds: [[1, '1배'], [0.5, '1/2']] })
