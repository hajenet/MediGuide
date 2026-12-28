// 심전도 선이 심장의 시간 조절기다
import { H, W, type Dial } from '../lesson/Controls'
import { BEAT, PHASES, ecg, phaseAt, wrap } from './cycle'

const FROM = -0.06
export const heartDial: Dial = {
  name: '심전도 시간 조절기', from: FROM, period: BEAT, step: 0.005, phases: PHASES, phaseAt,
  trace: 'M' + Array.from({ length: 401 }, (_, i) => `${(i / 400 * W).toFixed(1)} ${(H - 22 - ecg(FROM + i / 400 * BEAT) * 52).toFixed(1)}`).join('L'),
  shown: t => { const w = wrap(t); return w > BEAT + FROM ? w - BEAT : w },
}
