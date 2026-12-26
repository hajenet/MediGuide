import { describe, expect, it } from 'vitest'
import { topics } from '../src/lib/topics'
import { questions } from '../src/heart/lesson'
import { BEAT } from '../src/heart/cycle'

describe('리소스', () => {
  it('D-01 주제 10개, 순서와 id가 겹치지 않는다', () => {
    expect(topics).toHaveLength(10)
    expect(new Set(topics.map(t => t.id)).size).toBe(10)
    expect(topics.map(t => t.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })
  it('D-02 필요한 내용과 출처가 모두 있다', () => {
    for (const t of topics) {
      expect(t.structures.length, t.id).toBeGreaterThanOrEqual(5)
      for (const s of t.structures) for (const k of ['id', 'ko', 'en', 'parts', 'desc'] as const) expect(s[k], `${t.id}/${s.id}/${k}`).toBeTruthy()
      expect(new Set(t.structures.map(s => s.id)).size).toBe(t.structures.length)
      expect(t.motion.length).toBeGreaterThan(0)
      expect(t.visual.must.length).toBeGreaterThan(0)
      expect(t.visual.simplified.length).toBeGreaterThan(0)
      expect(t.sources.length).toBeGreaterThan(0)
      for (const s of t.sources) expect(s.url).toMatch(/^https:\/\//)
      expect(t.review.status).toBeTruthy()
    }
  })
  it('D-03 정맥주사는 전문가 검수 전 공개 금지', () => {
    expect(topics.find(t => t.id === 'arm-iv')!.review.needs).toContain('검수 전 공개 금지')
  })
  it('Q-02 문제마다 정답, 해설, 시각이 있다', () => {
    expect(questions.length).toBeGreaterThanOrEqual(5)
    for (const q of questions) {
      expect(q.options[q.answer]).toBeTruthy()
      expect(q.why).toBeTruthy()
      expect(q.time).toBeGreaterThanOrEqual(0)
      expect(q.time).toBeLessThan(BEAT)
    }
  })
})
