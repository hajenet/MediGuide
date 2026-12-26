// 피 한 방울이 지나는 길
import { structure } from '../lib/topics'

export type Stop = { id: string; kind: '방' | '판막' | '혈관'; oxygen: boolean }
const S = (id: string, kind: Stop['kind'], oxygen: boolean): Stop => ({ id, kind, oxygen })
export const ROUTE: Stop[] = [
  S('svc', '혈관', false), S('ra', '방', false), S('tricuspid', '판막', false), S('rv', '방', false), S('pulmonary-valve', '판막', false), S('pulmonary-trunk', '혈관', false),
  S('pulmonary-veins', '혈관', true), S('la', '방', true), S('mitral', '판막', true), S('lv', '방', true), S('aortic-valve', '판막', true), S('aorta', '혈관', true),
]
const josa = (w: string, a: string, b: string) => w + ((w.charCodeAt(w.length - 1) - 0xac00) % 28 ? a : b)
export function tryMove(at: number, id: string): { ok: boolean; at: number; message: string } {
  const now = structure(ROUTE[at].id).ko, next = ROUTE[at + 1], to = structure(id).ko, i = ROUTE.findIndex(s => s.id === id)
  if (!next) return { ok: false, at, message: '이미 대동맥에 도착했습니다.' }
  if (id === next.id) {
    if (id === 'pulmonary-veins') return { ok: true, at: at + 1, message: '폐의 모세혈관에서 산소를 받고 폐정맥으로 나왔습니다.' }
    if (id === 'aorta') return { ok: true, at: at + 1, message: '대동맥에 도착했습니다. 이제 온몸으로 갑니다.' }
    return { ok: true, at: at + 1, message: next.kind === '판막' ? `${to}을 지납니다. 지나고 나면 닫혀서 역류를 막습니다.` : `${josa(to, '으로', '로')} 들어왔습니다.` }
  }
  if (i === at) return { ok: false, at, message: `지금 ${to}에 있습니다. 다음에는 ${josa(next.kind, '을', '를')} 찾으세요.` }
  if (i >= 0 && i < at) return { ok: false, at, message: `${to}은 이미 지나왔습니다. 판막이 닫혀 되돌아갈 수 없습니다.` }
  return { ok: false, at, message: `${now}에서 ${to}까지는 바로 이어지지 않습니다. 다음에는 ${josa(next.kind, '을', '를')} 찾으세요.` }
}
