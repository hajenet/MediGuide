import { useClock } from '../lib/clock'
import { BEAT } from './cycle'

export const useBeat = (startSpeed = 0.25) => useClock(BEAT, 0.27, startSpeed)
