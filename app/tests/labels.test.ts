import { describe, expect, it } from 'vitest'
import { ORDER, find } from '../src/body/data'
import { TAGS as HEART } from '../src/heart/spots'
import { answer, choose, hint, left, numberOf, start, tagText } from '../src/lesson/labels'
import { heart, lungs } from '../src/lib/topics'
import { TAGS as LUNGS } from '../src/lungs/route'

const begin = (mode: 'name' | 'find' = 'name') => start(mode, ORDER, ORDER, () => 0.3)
describe('이름표 문제', () => {
  it('T-01 구조마다 번호가 하나씩 붙고 이름은 보이지 않는다', () => {
    const q = begin(); expect(ORDER.map(id => tagText(q, id, find))).toEqual(ORDER.map((_, i) => String(i + 1)))
    expect([...q.tray].sort()).toEqual([...ORDER].sort())
    expect([...HEART].sort()).toEqual(heart.structures.map(s => s.id).sort()); expect([...LUNGS].sort()).toEqual(lungs.structures.map(s => s.id).sort())
  })
  it('T-02 맞는 이름이면 이름표가 채워지고 다음으로 간다', () => {
    const q = answer(begin(), 'brain', find)
    expect(q.ok).toBe(true); expect(tagText(q, 'brain', find)).toBe('뇌'); expect(q.now).toBe(ORDER[1]); expect(q.missed).toEqual([])
  })
  it('T-03 틀리면 빈 채로 남고 정답을 가린 힌트가 나온다', () => {
    const q = answer(begin(), 'liver', find)
    expect(q.ok).toBe(false); expect(q.now).toBe('brain'); expect(q.done).toEqual([]); expect(q.missed).toEqual(['brain']); expect(answer(q, 'heart', find).missed).toEqual(['brain'])
    for (const s of [...heart.structures, ...lungs.structures]) if (s.ko.length > 1) expect(hint(s)).not.toContain(s.ko)
  })
  it('T-04 다른 번호부터 풀 수 있고, 채운 것은 고를 수 없다', () => {
    let q = choose(begin(), 'kidney'); expect(q.now).toBe('kidney')
    q = answer(q, 'kidney', find); expect(q.now).toBe('ureter'); expect(choose(q, 'kidney').now).toBe('ureter')
    q = answer(q, 'ureter', find); expect(q.now).toBe('brain'); expect(answer(q, 'kidney', find)).toBe(q)
  })
  it('T-05 자리 찾기에서 틀리면 누른 곳의 이름을 알려 준다', () => {
    const q = begin('find'), now = q.now!, other = ORDER.find(id => id !== now)!
    expect(answer(q, other, find).text).toContain(`누른 곳은 ${find(other).ko}입니다`); expect(answer(q, now, find).done).toEqual([now]); expect(choose(q, other)).toBe(q)
  })
  it('T-06 틀렸던 것만 다시 푼다', () => {
    for (const mode of ['name', 'find'] as const) {
      let q = begin(mode); const first = q.now!
      q = answer(q, ORDER.find(id => id !== first)!, find)
      while (q.now) q = answer(q, q.now, find)
      expect(left(q)).toEqual([]); expect(q.missed).toEqual([first])
      const again = start(mode, ORDER, q.missed); expect(left(again)).toEqual([first]); expect(numberOf(again, first)).toBe(numberOf(q, first)); expect(answer(again, first, find).now).toBeUndefined()
    }
  })
})
