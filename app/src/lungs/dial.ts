// 폐에 들어온 공기의 양을 그린 선이 호흡의 시간 조절기다
import { H, W, type Dial } from '../lesson/Controls'
import { BREATH, PHASES, breath, phaseAt, wrap } from './breath'

export const breathDial: Dial = {
  name: '호흡 시간 조절기', from: 0, period: BREATH, step: 0.02, phases: PHASES, phaseAt: t => t >= BREATH ? PHASES[3] : phaseAt(t),
  trace: 'M' + Array.from({ length: 201 }, (_, i) => `${(i / 200 * W).toFixed(1)} ${(H - 14 - breath(Math.min(BREATH - 1e-6, i / 200 * BREATH)).fill * 56).toFixed(1)}`).join('L'),
  shown: wrap, speeds: [[1, '1배'], [0.5, '1/2'], [0.25, '1/4']],
}
