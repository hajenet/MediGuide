// 혈압 재기. 커프 압력과 동맥 압력을 견주어 피가 흐르는지, 소리가 나는지 정한다. 순수 함수.
import type { Phase } from '../lib/clock'

export const SYS = 120, DIA = 80, PEAK = 160, FALL = 3, PUMP = 4, BP_PERIOD = 36, BEAT = 0.8
export const cuffAt = (t: number) => t < PUMP ? PEAK * t / PUMP : Math.max(PEAK - FALL * (t - PUMP), 0)
/** 심장이 뛸 때마다 두 값 사이를 오가는 동맥 압력 */
export const arteryAt = (t: number) => { const u = (t % BEAT) / BEAT; return DIA + (SYS - DIA) * (u < 0.2 ? Math.sin(u / 0.2 * Math.PI / 2) : Math.exp(-(u - 0.2) * 4.2) * (1 - (u - 0.2) / 0.8)) }
/** 커프 아래 동맥이 열린 정도 0~1 */
export const openAt = (t: number) => Math.min(1, Math.max(0, (arteryAt(t) - cuffAt(t)) / 18))
export const soundAt = (t: number) => { const c = cuffAt(t); return t >= PUMP && c <= SYS && c >= DIA && t % BEAT < 0.3 }
const when = (c: number) => PUMP + (PEAK - c) / FALL
export const BP_PHASES: Phase[] = [
  { id: 'pump', ko: '커프 부풀리기', desc: '노동맥 맥박이 사라진 압력보다 30mmHg 더 올립니다. 커프가 동맥을 눌러 피가 멈춥니다.', start: 0, end: PUMP },
  { id: 'silent', ko: '아직 조용함', desc: '1초에 2~3mmHg씩 천천히 내립니다. 커프 압력이 수축기압보다 높아 피가 지나가지 못합니다.', start: PUMP, end: when(SYS) },
  { id: 'sound', ko: '소리가 들림', desc: '첫 소리가 들린 압력이 수축기압입니다. 심장이 뛸 때만 동맥이 열려 피가 소용돌이치며 소리가 납니다.', start: when(SYS), end: when(DIA) },
  { id: 'gone', ko: '소리가 사라짐', desc: '마지막 소리가 들린 압력이 이완기압입니다. 이제 동맥이 늘 열려 있어 피가 조용히 흐릅니다.', start: when(DIA), end: BP_PERIOD },
]
export const bpPhase = (t: number) => BP_PHASES.find(p => t < p.end) ?? BP_PHASES[3]
