// 정맥에 바늘과 카테터가 들어가는 기하와 순서. 옆 단면, 오른쪽이 몸쪽(심장 쪽)이다. 화면과 떨어진 순수 함수.
import { ramp } from '../lib/clock'
import type { Phase } from '../lib/clock'
import type { Pt } from '../lib/shape'

export const ENTRY: Pt = { x: 330, y: 360 }
/** 피부에서 정맥 위쪽 벽과 아래쪽 벽까지의 깊이 */
export const VEIN = { top: 64, bottom: 140 }
/** 바늘 길이, 카테터 끝이 바늘 끝보다 뒤에 있는 거리 */
export const NEEDLE = 440, LAG = 30, REACH = 420
export const depthOf = (angle: number, len: number) => Math.max(0, len) * Math.sin(angle * Math.PI / 180)
export type Where = 'outside' | 'above' | 'in' | 'through'
export const where = (angle: number, len: number): Where => { const d = depthOf(angle, len); return len <= 0 ? 'outside' : d < VEIN.top ? 'above' : d <= VEIN.bottom ? 'in' : 'through' }

export type Hands = { angle: number; len: number; taut: boolean }
export type Said = { ok: boolean; state: Where | 'rolled' | 'tip-only' | 'ready'; text: string }
/** 지금 손의 위치에서 벌어진 일 */
export function judge({ angle, len, taut }: Hands): Said {
  const w = where(angle, len)
  if (w === 'outside') return { ok: true, state: w, text: '피부를 당기고, 각도를 정한 뒤 바늘을 천천히 넣으세요.' }
  if (w !== 'above' && !taut) return { ok: false, state: 'rolled', text: '정맥이 옆으로 미끄러졌습니다. 바늘을 빼고, 찌를 곳 아래쪽 피부를 당겨 정맥을 고정한 뒤 다시 하세요.' }
  if (w === 'through') return { ok: false, state: w, text: '뒤쪽 벽까지 뚫었습니다. 피가 새어 혈종이 생깁니다. 지혈대를 풀고 빼서 누른 뒤, 더 몸쪽이나 반대쪽 팔에서 다시 찾습니다.' }
  if (w === 'above') return angle < 10 && len > 200 ? { ok: false, state: w, text: '너무 누워 있어 피부 아래로만 갑니다. 10~30도로 세우세요.' } : { ok: true, state: w, text: '아직 정맥 위입니다. 피가 비칠 때까지 천천히 넣으세요.' }
  if (where(angle, len - LAG) !== 'in') return { ok: true, state: 'tip-only', text: '피가 비칩니다. 하지만 바늘 끝만 들어갔고 카테터 끝은 아직 벽에 있습니다. 각도를 낮추고 조금 더 넣으세요.' }
  return { ok: true, state: 'ready', text: '카테터 끝까지 정맥 안에 들어왔습니다. 바늘은 그대로 두고 카테터만 밀어 넣으세요.' }
}

export const PERIOD = 17
export const PHASES: Phase[] = [
  { id: 'clean', ko: '소독하고 말리기', desc: '가운데에서 바깥으로 원을 그리며 30초 이상 닦고 완전히 말립니다. 소독한 곳은 다시 만지지 않습니다.', start: 0, end: 2 },
  { id: 'taut', ko: '피부 당기기', desc: '찌를 곳보다 손끝 쪽 피부를 엄지로 당겨 정맥이 구르지 않게 합니다. 바늘 사면은 위로 향합니다.', start: 2, end: 3.5 },
  { id: 'insert', ko: '찌르기', desc: '10~30도로 얕게 들어갑니다. 교재에 따라 10~15도로 가르치기도 합니다.', start: 3.5, end: 6.5 },
  { id: 'flash', ko: '피 비침 확인', desc: '확인 공간에 피가 비치면 멈춥니다. 바늘 끝이 정맥에 들어갔다는 뜻입니다.', start: 6.5, end: 8 },
  { id: 'lower', ko: '각도 낮추기', desc: '바늘을 피부 쪽으로 눕히고 1~2mm 더 넣습니다. 그래야 카테터 끝도 정맥 안에 들어갑니다.', start: 8, end: 10 },
  { id: 'advance', ko: '카테터 밀기', desc: '바늘은 고정하고 카테터만 밀어 넣습니다. 걸리는 느낌이 들면 멈춥니다.', start: 10, end: 12.5 },
  { id: 'withdraw', ko: '지혈대 풀고 바늘 빼기', desc: '지혈대를 먼저 풀고, 카테터 끝의 몸쪽을 누른 채 바늘을 뺍니다. 뺀 바늘은 다시 넣지 않고 바로 버립니다.', start: 12.5, end: 15 },
  { id: 'secure', ko: '연결하고 고정하기', desc: '수액 줄을 잇고 붓지 않는지 봅니다. 투명 드레싱을 붙이고 날짜와 시간을 적습니다.', start: 15, end: PERIOD },
]
export const phaseAt = (t: number) => PHASES.find(p => t < p.end) ?? PHASES[PHASES.length - 1]
export type State = { angle: number; len: number; slide: number; out: number; flash: number; taut: boolean; tied: boolean; swab: number; secure: number; rolled: boolean; leak: boolean; near: number }
export const SLIDE = 125
export function ivAt(t: number): State {
  const lower = ramp(t, 8, 9.6)
  return { angle: 20 - 5 * lower, len: 215 * ramp(t, 3.5, 6.5) + 70 * lower, slide: ramp(t, 10, 12.3), out: ramp(t, 13.3, 14.9), flash: ramp(t, 6.1, 7.2), taut: t >= 2 && t < 12.5, tied: t < 13, swab: t < 1.5 ? t / 1.5 : 0, secure: ramp(t, 15, 16), rolled: false, leak: false, near: ramp(t, 1.7, 2.8) }
}
export const stateOf = (h: Hands, slide = 0): State => {
  const s = judge(h).state
  return { ...h, slide, out: 0, flash: s === 'tip-only' || s === 'ready' ? 1 : s === 'through' ? 0.45 : 0, tied: true, swab: 0, secure: 0, rolled: s === 'rolled', leak: s === 'through', near: 1 }
}
/** 카테터가 지나는 길. 바늘을 따라 내려가다가 정맥 가운데에서 정맥을 따라 눕는다 */
export function pathAt(angle: number, d: number, straight = 0): Pt {
  // straight까지는 바늘이 들어 있어 휘지 않는다. 뒤쪽 벽에 닿기 전에 눕는다
  const a = angle * Math.PI / 180, bend = Math.max(84 / Math.sin(a), straight), low = bend * Math.sin(a), run = Math.max(1, Math.min(60, (VEIN.bottom - 9 - low) * 2 / Math.sin(a)))
  if (d <= bend) return { x: ENTRY.x + d * Math.cos(a), y: ENTRY.y + d * Math.sin(a) }
  const u = Math.min(1, (d - bend) / run), k = d - bend
  return { x: ENTRY.x + bend * Math.cos(a) + k * (Math.cos(a) + (1 - Math.cos(a)) * u), y: ENTRY.y + low + Math.sin(a) * run * (u - u * u / 2) }
}
