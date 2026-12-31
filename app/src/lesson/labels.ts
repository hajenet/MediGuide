// 이름표 문제의 규칙. 화면과 떨어진 순수 함수다.
//   name: 번호가 있는 빈 이름표에 이름을 붙인다.  find: 이름을 보고 자리를 찾는다.
import { josa } from '../lib/josa'
import type { Structure } from '../lib/topics'

export type Mode = 'name' | 'find'
export type Quiz = { mode: Mode; order: readonly string[]; round: string[]; tray: string[]; done: string[]; missed: string[]; now?: string; ok: boolean; text: string }
type Find = (id: string) => Structure

export function shuffle<T>(xs: readonly T[], rnd: () => number = Math.random) {
  const out = [...xs]
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] }
  return out
}
const ASK: Record<Mode, string> = { name: '노란 이름표에 맞는 이름을 고르세요.', find: '이름에 맞는 자리를 그림에서 누르세요.' }
/** round를 주면 그 이름만 푼다. 나머지는 이미 채워진 것으로 보인다 */
export function start(mode: Mode, order: readonly string[], round: readonly string[] = order, rnd?: () => number): Quiz {
  const mine = order.filter(id => round.includes(id)), mixed = shuffle(mine, rnd)
  return { mode, order, round: mode === 'name' ? mine : mixed, tray: mixed, done: order.filter(id => !round.includes(id)), missed: [], now: mode === 'name' ? mine[0] : mixed[0], ok: true, text: ASK[mode] }
}
export const numberOf = (q: Quiz, id: string) => q.order.indexOf(id) + 1
export const left = (q: Quiz) => q.round.filter(id => !q.done.includes(id))
/** 힌트에서 정답 이름을 가린다. 한 글자 이름은 다른 낱말 속에서도 지워지므로 낱말 전체일 때만 가린다 */
export const hint = (s: Structure) => s.ko.length > 1 ? s.desc.replaceAll(s.ko, '○○') : s.desc.replace(new RegExp(`(^|\\s)${s.ko}(?=[은는이가을를의과와에]?(\\s|$))`, 'g'), '$1○')

/** 이름 붙이기에서 풀 이름표를 바꾼다 */
export const choose = (q: Quiz, id: string): Quiz => q.mode === 'name' && left(q).includes(id) ? { ...q, now: id, ok: true, text: `${numberOf(q, id)}번 이름표입니다. ${ASK.name}` } : q

export function answer(q: Quiz, guess: string, find: Find): Quiz {
  if (!q.now || q.done.includes(guess)) return q
  const right = find(q.now), mine = find(guess)
  if (guess !== q.now) {
    const text = q.mode === 'name' ? `${josa(mine.ko, '이', '가')} 아닙니다. 힌트: ${hint(right)}` : `누른 곳은 ${mine.ko}입니다. ${josa(right.ko, '을', '를')} 다시 찾아보세요. 힌트: ${hint(right)}`
    return { ...q, missed: q.missed.includes(q.now) ? q.missed : [...q.missed, q.now], ok: false, text }
  }
  const done = [...q.done, guess], rest = q.round.filter(id => !done.includes(id)), after = q.round.slice(q.round.indexOf(guess) + 1).find(id => !done.includes(id))
  return { ...q, done, now: after ?? rest[0], ok: true, text: `맞습니다. ${numberOf(q, guess)}번은 ${right.ko}(${right.en})입니다.` }
}
/** 그림의 이름표에 적을 글: 채웠으면 이름, 아니면 번호 */
export const tagText = (q: Quiz, id: string, find: Find) => q.done.includes(id) ? find(id).ko : String(numberOf(q, id))
